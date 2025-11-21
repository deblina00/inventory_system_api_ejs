require("dotenv").config();
const express = require("express");
const session = require("express-session");
const expressLayouts = require("express-ejs-layouts");
const connectDB = require("./config/db");
const path = require("path");
const flash = require("connect-flash");

// import route modules
const authRoutes = require("./routes/auth");
const dashboardRoutes = require("./routes/dashboard");
const userRoutes = require("./routes/users");
const categoryRoutes = require("./routes/categories");
const subcategoryRoutes = require('./routes/subcategories');
const productRoutes = require("./routes/products");

const app = express();
const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await connectDB();
  } catch (err) {
    console.error("DB connection failed", err);
    process.exit(1);
  }
})();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(expressLayouts); // <-- ADD THIS
app.set("layout", "layout"); // <-- Default layout file

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "secret",
    resave: false,
    saveUninitialized: false,
  })
);
app.use(flash());

// pass basic locals
app.use((req, res, next) => {
  res.locals.currentUser = req.session.userId
    ? { name: req.session.name, role: req.session.roleName }
    : null;
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  next();
});

// routes
app.use("/auth", authRoutes);
app.use("/", dashboardRoutes);
app.use("/users", userRoutes);
app.use("/categories", categoryRoutes);
app.use("/subcategories", subcategoryRoutes);
app.use("/products", productRoutes);

// simple homepage redirect
app.get("/", (req, res) => res.redirect("/"));

app.listen(PORT, () =>
  console.log(`Server started at http://localhost:${PORT}`)
);
