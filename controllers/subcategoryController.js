// controllers/subcategoryController.js
const Category = require("../models/Category");
const mongoose = require("mongoose");

exports.list = async (req, res) => {
  // List all subcategories with their parent category name using aggregation (no populate)
  const pipeline = [
    { $match: { parent: { $ne: null } } },
    {
      $lookup: {
        from: "categories",
        localField: "parent",
        foreignField: "_id",
        as: "parentCat",
      },
    },
    { $unwind: { path: "$parentCat", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        name: 1,
        parent: 1,
        parentName: "$parentCat.name",
        createdAt: 1,
      },
    },
    { $sort: { parentName: 1, name: 1 } },
  ];
  const subcategories = await Category.aggregate(pipeline);
  res.render("subcategories/list", { subcategories });
};

exports.createForm = async (req, res) => {
  // For creating a subcategory we need list of parent (root) categories
  const parents = await Category.find({ parent: null }).lean();
  res.render("subcategories/form", { subcategory: null, parents });
};

exports.create = async (req, res) => {
  const { name, parent } = req.body;
  if (!name || !parent) return res.status(400).send("Missing fields");

  await Category.create({
    name,
    parent: new mongoose.Types.ObjectId(parent),
  });

  res.redirect("/subcategories");
};

exports.editForm = async (req, res) => {
  const id = req.params.id;
  const subcategory = await Category.findById(id).lean();
  if (!subcategory) return res.status(404).send("Not found");
  const parents = await Category.find({ parent: null }).lean();
  res.render("subcategories/form", { subcategory, parents });
};

exports.update = async (req, res) => {
  const id = req.params.id;
  const { name, parent } = req.body;

  await Category.findByIdAndUpdate(id, {
    name,
    parent: parent ? new mongoose.Types.ObjectId(parent) : null,
  });

  res.redirect("/subcategories");
};

exports.delete = async (req, res) => {
  const id = req.params.id;
  // Optionally: Prevent deletion if products exist under this subcategory (not implemented here)
  await Category.findByIdAndDelete(id);
  res.redirect("/subcategories");
};
