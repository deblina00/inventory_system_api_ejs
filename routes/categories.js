const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const { ensureAuth } = require("../middleware/auth");
const { permit } = require("../middleware/roles");

// Accessible to all roles per your note (Super Admin, Admin, User)
router.get("/", ensureAuth, categoryController.list);
router.get(
  "/create",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  categoryController.form
);
router.post(
  "/create",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  categoryController.create
);
router.get(
  "/edit/:id",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  categoryController.form
);
router.post(
  "/edit/:id",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  categoryController.update
);
router.post(
  "/delete/:id",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  categoryController.delete
);

module.exports = router;
