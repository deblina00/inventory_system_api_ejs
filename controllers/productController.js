const Product = require("../models/Product");
const Category = require("../models/Category");
const mongoose = require("mongoose");

exports.list = async (req, res) => {
  const pipeline = [
    {
      $lookup: {
        from: "categories",
        localField: "category",
        foreignField: "_id",
        as: "cat",
      },
    },
    { $unwind: { path: "$cat", preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: "categories",
        localField: "subcategory",
        foreignField: "_id",
        as: "sub",
      },
    },
    { $unwind: { path: "$sub", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        name: 1,
        price: 1,
        active: 1,
        categoryName: "$cat.name",
        subcategoryName: "$sub.name",
        createdAt: 1,
      },
    },
    { $sort: { createdAt: -1 } },
  ];
  const products = await Product.aggregate(pipeline);
  res.render("products/list", { products });
};

exports.form = async (req, res) => {
  const id = req.params.id;
  const categories = await Category.find({ parent: null }).lean(); // root categories
  let subcategories = [];
  if (id) {
    var product = await Product.findById(id).lean();
    if (product) {
      subcategories = await Category.find({ parent: product.category }).lean();
    }
  }
  res.render("products/form", {
    product: product || null,
    categories,
    subcategories,
  });
};

exports.getSubcategories = async (req, res) => {
  const catId = req.params.catId;
  const subs = await Category.find({ parent: catId }).lean();
  res.json(subs);
};

exports.create = async (req, res) => {
  const { name, category, subcategory, price, description } = req.body;
  await Product.create({
    name,
    category,
    subcategory,
    price: parseFloat(price),
    description,
    createdBy: req.session.userId,
  });
  res.redirect("/products");
};

exports.update = async (req, res) => {
  const id = req.params.id;
  const { name, category, subcategory, price, description } = req.body;
  await Product.findByIdAndUpdate(id, {
    name,
    category,
    subcategory,
    price: parseFloat(price),
    description,
  });
  res.redirect("/products");
};

exports.delete = async (req, res) => {
  const id = req.params.id;
  await Product.findByIdAndDelete(id);
  res.redirect("/products");
};
