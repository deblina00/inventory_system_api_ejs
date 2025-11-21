const Product = require("../models/Product");
const Category = require("../models/Category");

exports.home = async (req, res) => {
  // totals
  const totalsPipeline = [
    {
      $facet: {
        totalProducts: [{ $count: "count" }],
        totalCategories: [{ $match: { parent: null } }, { $count: "count" }],
        totalSubcategories: [
          { $match: { parent: { $ne: null } } },
          { $count: "count" },
        ],
      },
    },
  ];
  // run on appropriate collections: we'll run two aggregations: categories and products
  const totalCats = await Category.aggregate([
    {
      $facet: {
        totalCategories: [{ $match: { parent: null } }, { $count: "count" }],
        totalSubcategories: [
          { $match: { parent: { $ne: null } } },
          { $count: "count" },
        ],
      },
    },
  ]);

  const totalProducts = await Product.aggregate([{ $count: "count" }]);
  const totals = {
    products: (totalProducts[0] && totalProducts[0].count) || 0,
    categories:
      (totalCats[0] &&
        totalCats[0].totalCategories[0] &&
        totalCats[0].totalCategories[0].count) ||
      0,
    subcategories:
      (totalCats[0] &&
        totalCats[0].totalSubcategories[0] &&
        totalCats[0].totalSubcategories[0].count) ||
      0,
  };

  // products per category (root category)
  const perCategoryPipeline = [
    {
      $group: {
        _id: "$category",
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "category",
      },
    },
    { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
    { $project: { categoryName: "$category.name", count: 1 } },
  ];
  const perCategory = await Product.aggregate(perCategoryPipeline);

  // products per subcategory pipeline
  const perSubcategoryPipeline = [
    {
      $group: {
        _id: "$subcategory",
        count: { $sum: 1 },
      },
    },
    {
      $lookup: {
        from: "categories",
        localField: "_id",
        foreignField: "_id",
        as: "subcategory",
      },
    },
    { $unwind: { path: "$subcategory", preserveNullAndEmptyArrays: true } },
    {
      $lookup: {
        from: "categories",
        localField: "subcategory.parent",
        foreignField: "_id",
        as: "parentCat",
      },
    },
    { $unwind: { path: "$parentCat", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        subcategoryName: "$subcategory.name",
        parentCategoryName: "$parentCat.name",
        count: 1,
      },
    },
  ];
  const perSubcategory = await Product.aggregate(perSubcategoryPipeline);

  res.render("dashboard/dashboard", { totals, perCategory, perSubcategory });
};
