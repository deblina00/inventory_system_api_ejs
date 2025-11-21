const User = require("../models/User");
const Role = require("../models/Role");
const { generatePassword, hashPassword } = require("../utils/password");
const { sendUserCreationEmail } = require("../utils/mailer");
const mongoose = require("mongoose");

exports.list = async (req, res) => {
  // Aggregate users with role names (no populate)
  const pipeline = [
    {
      $lookup: {
        from: "roles",
        localField: "role",
        foreignField: "_id",
        as: "role_info",
      },
    },
    { $unwind: { path: "$role_info", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        name: 1,
        email: 1,
        active: 1,
        createdAt: 1,
        roleName: "$role_info.name",
      },
    },
    { $sort: { createdAt: -1 } },
  ];
  const users = await User.aggregate(pipeline);
  res.render("users/list", { users });
};

exports.createForm = async (req, res) => {
  const roles = await Role.find({}).lean();
  res.render("users/form", { roles, user: null });
};

exports.create = async (req, res) => {
  const { name, email, roleId } = req.body;
  if (!name || !email || !roleId) return res.status(400).send("Missing fields");

  const existing = await User.findOne({ email });
  if (existing) return res.status(400).send("User already exists");

  const plainPwd = generatePassword();
  const hashed = await hashPassword(plainPwd);

  const user = await User.create({
    name,
    email,
    password: hashed,
    role: mongoose.Types.ObjectId(roleId),
    active: true,
  });

  // send email
  try {
    await sendUserCreationEmail(email, plainPwd);
  } catch (err) {
    console.error("Email send failed", err);
    // proceed anyway — inform admin
  }

  res.redirect("/users");
};

exports.toggleActive = async (req, res) => {
  const userId = req.params.id;
  const user = await User.findById(userId);
  if (!user) return res.status(404).send("Not found");
  user.active = !user.active;
  await user.save();
  res.redirect("/users");
};

exports.delete = async (req, res) => {
  const userId = req.params.id;
  await User.findByIdAndDelete(userId);
  res.redirect("/users");
};

exports.editForm = async (req, res) => {
  const user = await User.findById(req.params.id).lean();
  const roles = await Role.find({}).lean();
  res.render("users/form", { roles, user });
};

exports.update = async (req, res) => {
  const id = req.params.id;
  const { name, email, roleId } = req.body;
  await User.findByIdAndUpdate(id, { name, email, role: roleId });
  res.redirect("/users");
};
