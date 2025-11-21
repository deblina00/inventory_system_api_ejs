module.exports.ensureAuth = function (req, res, next) {
  if (req.session && req.session.userId) {
    req.user = {
      _id: req.session.userId,
      email: req.session.email,
      roleId: req.session.roleId,
      roleName: req.session.roleName,
      name: req.session.name,
    };
    return next();
  }
  res.redirect("/auth/login");
};

module.exports.ensureGuest = function (req, res, next) {
  if (!req.session || !req.session.userId) return next();
  res.redirect("/");
};
