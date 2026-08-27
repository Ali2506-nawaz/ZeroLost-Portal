// backend/utils/bootstrap.js
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const bootstrapSuperAdmin = async () => {
  try {
    // 1. Check if SUPER_ADMIN_EMAIL environment variable exists
    const superAdminEmail = process.env.SUPER_ADMIN_EMAIL;

    if (!superAdminEmail) {
      const anyAdmin = await User.findOne({ role: "admin" });
      if (!anyAdmin) {
        console.warn(
          "⚠️  WARNING: No admin user exists! Set SUPER_ADMIN_EMAIL in .env to create one.",
        );
      } else {
        console.log(`✅ Admin already exists: ${anyAdmin.email}`);
      }
      return;
    }

    const email = superAdminEmail.trim().toLowerCase();

    let user = await User.findOne({ email });

    if (user) {
      if (user.role !== "admin") {
        user.role = "admin";
        await user.save();
        console.log(`✅ User ${email} has been promoted to SUPER ADMIN.`);
      } else {
        console.log(`✅ Super Admin already exists: ${email}`);
      }
    } else {
      // User does NOT exist -> Create a new super admin
      // Generate a strong random temporary password (16 characters)
      const tempPassword = crypto.randomBytes(8).toString("hex") + "Aa1!";
      const hashedPassword = await bcrypt.hash(tempPassword, 10);

      // Create username from email (remove domain and special chars)
      const baseUsername = email.split("@")[0].replace(/[^a-z0-9_.]/g, "");
      const username =
        baseUsername.length > 3
          ? baseUsername
          : "superadmin_" + Math.random().toString(36).substr(2, 4);

      user = new User({
        name: "Super Admin", // Default name, client baad mein profile mein change kar sakta hai
        username: username,
        email: email,
        contact: "00030060000", // Placeholder, client update kar lega
        cnic: "0000200008000", // Placeholder
        password: hashedPassword,
        role: "admin",
        isEmailVerified: true, // Directly verified
      });

      await user.save();

      // 🔥 CRITICAL: print a temporary password on the console
      console.log("========================================");
      console.log("✅ SUPER ADMIN CREATED SUCCESSFULLY!");
      console.log(`📧 Email: ${email}`);
      console.log(`🔑 Temporary Password: ${tempPassword}`);
      console.log("⚠️  Please login and change your password immediately.");
      console.log("========================================");
    }
  } catch (error) {
    console.error("❌ Bootstrap Super Admin Error:", error);
  }
};

module.exports = bootstrapSuperAdmin;
