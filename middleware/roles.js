const Role = require("../models/Role");

function permit(...allowedRoles) {
  return async (req, res, next) => {
    if (!req.session || !req.session.roleName)
      return res.status(403).send("Forbidden");
    const userRole = req.session.roleName;
    if (allowedRoles.includes(userRole)) return next();
    return res.status(403).send("Forbidden");
  };
}

module.exports = { permit };
