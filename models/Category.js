const mongoose = require("mongoose");

const CategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    parent: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      default: null,
    }, // null => root category
  },
  { timestamps: true }
);

module.exports = mongoose.model("Category", CategorySchema);
