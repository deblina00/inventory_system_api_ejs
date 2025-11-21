const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const { ensureGuest } = require("../middleware/auth");

router.get("/login", ensureGuest, authController.getLogin);
router.post("/login", ensureGuest, authController.postLogin);
router.get("/logout", authController.logout);

module.exports = router;
