require("dotenv").config();
const connectDB = require("./config/db");
const Role = require("./models/Role");
const User = require("./models/User");
const { hashPassword } = require("./utils/password");

(async () => {
  try {
    await connectDB();

    const roles = ["Super Admin", "Admin", "User"];
    for (const r of roles) {
      const exists = await Role.findOne({ name: r });
      if (!exists) await Role.create({ name: r });
    }
    console.log("Roles ensured");

    const superEmail = process.env.SUPERADMIN_EMAIL;
    const superName = process.env.SUPERADMIN_NAME || "Super Admin";
    if (!superEmail) {
      console.log(
        "No SUPERADMIN_EMAIL set in .env, skipping super admin creation"
      );
      process.exit(0);
    }
    let role = await Role.findOne({ name: "Super Admin" });
    if (!role) role = await Role.create({ name: "Super Admin" });

    let superUser = await User.findOne({ email: superEmail });
    if (!superUser) {
      const pwd = "SuperSecure123!"; // default - you can change after login
      const hashed = await hashPassword(pwd);
      superUser = await User.create({
        name: superName,
        email: superEmail,
        password: hashed,
        role: role._id,
        active: true,
      });
      console.log(`Super Admin created: ${superEmail} / ${pwd}`);
    } else {
      console.log("Super Admin already exists");
    }

    console.log("Seed complete");
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
})();
