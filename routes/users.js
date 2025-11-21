const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { ensureAuth } = require("../middleware/auth");
const { permit } = require("../middleware/roles");

// Both Super Admin and Admin can access users
router.get(
  "/",
  ensureAuth,
  permit("Super Admin", "Admin"),
  userController.list
);
router.get(
  "/create",
  ensureAuth,
  permit("Super Admin"),
  userController.createForm
);
router.post(
  "/create",
  ensureAuth,
  permit("Super Admin"),
  userController.create
);
router.get(
  "/edit/:id",
  ensureAuth,
  permit("Super Admin"),
  userController.editForm
);
router.post(
  "/edit/:id",
  ensureAuth,
  permit("Super Admin"),
  userController.update
);
router.post(
  "/toggle/:id",
  ensureAuth,
  permit("Super Admin", "Admin"),
  userController.toggleActive
);
router.post(
  "/delete/:id",
  ensureAuth,
  permit("Super Admin"),
  userController.delete
);

module.exports = router;
