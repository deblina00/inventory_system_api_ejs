const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const { ensureAuth } = require("../middleware/auth");
const { permit } = require("../middleware/roles");

router.get("/", ensureAuth, productController.list);
router.get("/create", ensureAuth, productController.form);
router.post("/create", ensureAuth, productController.create);
router.get("/edit/:id", ensureAuth, productController.form);
router.post("/edit/:id", ensureAuth, productController.update);
router.post("/delete/:id", ensureAuth, productController.delete);

// helper route to fetch subcategories for a category (AJAX)
router.get(
  "/subcategories/:catId",
  ensureAuth,
  productController.getSubcategories
);

module.exports = router;
