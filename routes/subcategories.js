// routes/subcategories.js
const express = require("express");
const router = express.Router();
const subcategoryController = require("../controllers/subcategoryController");
const { ensureAuth } = require("../middleware/auth");
const { permit } = require("../middleware/roles");

// Accessible to both roles per your earlier rules (Super Admin, Admin, User)
router.get(
  "/",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  subcategoryController.list
);

router.get(
  "/create",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  subcategoryController.createForm
);
router.post(
  "/create",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  subcategoryController.create
);

router.get(
  "/edit/:id",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  subcategoryController.editForm
);
router.post(
  "/edit/:id",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  subcategoryController.update
);

router.post(
  "/delete/:id",
  ensureAuth,
  permit("Super Admin", "Admin", "User"),
  subcategoryController.delete
);

module.exports = router;
