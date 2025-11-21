const User = require("../models/User");
const Role = require("../models/Role");
const { comparePassword } = require("../utils/password");

exports.getLogin = (req, res) => {
  res.render("auth/login", { error: null });
};

exports.postLogin = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email });
  if (!user) return res.render("auth/login", { error: "Invalid credentials" });
  if (!user.active)
    return res.render("auth/login", { error: "Account is deactivated" });

  const ok = await comparePassword(password, user.password);
  if (!ok) return res.render("auth/login", { error: "Invalid credentials" });

  // fetch role name
  const role = await Role.findById(user.role);
  req.session.userId = user._id;
  req.session.email = user.email;
  req.session.roleId = user.role;
  req.session.roleName = role ? role.name : "User";
  req.session.name = user.name;

  res.redirect("/");
};

exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/auth/login");
  });
};
