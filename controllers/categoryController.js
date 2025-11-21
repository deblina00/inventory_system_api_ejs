const Category = require("../models/Category");
const mongoose = require("mongoose");

exports.list = async (req, res) => {
  // fetch root categories with their subcategories using pipeline (no populate)
  const pipeline = [
    { $match: { parent: null } },
    {
      $lookup: {
        from: "categories",
        let: { catId: "$_id" },
        pipeline: [
          { $match: { $expr: { $eq: ["$parent", "$$catId"] } } },
          { $project: { _id: 1, name: 1 } },
        ],
        as: "subcategories",
      },
    },
    { $sort: { name: 1 } },
  ];
  const categories = await Category.aggregate(pipeline);
  res.render("categories/list", { categories });
};

exports.form = async (req, res) => {
  const id = req.params.id;
  let category = null;
  if (id) category = await Category.findById(id).lean();
  // parent categories for assigning parent (for subcategory creation)
  const parents = await Category.find({ parent: null }).lean();
  res.render("categories/form", { category, parents });
};

exports.create = async (req, res) => {
  const { name, parent } = req.body;
  let parentId = parent || null;
  if (parentId === "null" || parentId === "") parentId = null;
  await Category.create({ name, parent: parentId });
  res.redirect("/categories");
};

exports.update = async (req, res) => {
  const id = req.params.id;
  const { name, parent } = req.body;
  let parentId = parent || null;
  if (parentId === "null" || parentId === "") parentId = null;
  await Category.findByIdAndUpdate(id, { name, parent: parentId });
  res.redirect("/categories");
};

exports.delete = async (req, res) => {
  const id = req.params.id;
  // prevent deleting category with subcategories or products should be handled at app-level
  await Category.findByIdAndDelete(id);
  res.redirect("/categories");
};
