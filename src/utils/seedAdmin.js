import User from "../model/userModel.js";

const seedAdmin = async () => {
  try {
    // Check: Admin already exist karta hai?
    const adminExists = await User.findOne({ role: "admin" });
    if (adminExists) {
      console.log("✅ Admin already exists:", adminExists.email);
      return;
    }

    // .env credentials check karo
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const firstName = process.env.ADMIN_FIRST_NAME;
    const lastName = process.env.ADMIN_LAST_NAME;

    // Agar koi bhi missing ho toh error show karo aur server band karo
    if (!email || !password || !firstName || !lastName) {
      console.error("─────────────────────────────────────────────");
      console.error("❌  ADMIN SETUP FAILED — Missing .env values");
      console.error("─────────────────────────────────────────────");
      if (!email) console.error("   ⚠️  ADMIN_EMAIL is not set in .env");
      if (!password) console.error("   ⚠️  ADMIN_PASSWORD is not set in .env");
      if (!firstName) console.error("   ⚠️  ADMIN_FIRST_NAME is not set in .env");
      if (!lastName) console.error("   ⚠️  ADMIN_LAST_NAME is not set in .env");
      console.error("─────────────────────────────────────────────");
      console.error("👉  Please add these values in your .env file:");
      console.error("    ADMIN_EMAIL=admin@example.com");
      console.error("    ADMIN_PASSWORD=YourStrongPassword");
      console.error("    ADMIN_FIRST_NAME=Super");
      console.error("    ADMIN_LAST_NAME=Admin");
      console.error("─────────────────────────────────────────────");
      process.exit(1); // Server band karo
    }

    // Admin create karo
    await User.create({
      firstName,
      lastName,
      email,
      password,
      role: "admin",
      isVerified: true,
      dobDay: 1,
      dobMonth: 1,
      dobYear: 1990,
      gender: "male",
    });

    console.log("─────────────────────────────────────────────");
    console.log("🛡️   Admin created successfully!");
    console.log("📧  Email    :", email);
    console.log("👤  Name     :", firstName, lastName);
    console.log("⚠️   Please change the admin password after first login!");
    console.log("─────────────────────────────────────────────");

  } catch (err) {
    console.error("❌ Admin seeder error:", err.message);
    process.exit(1);
  }
};

export default seedAdmin;