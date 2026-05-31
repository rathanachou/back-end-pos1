const express = require("express");
const bcrypt  = require("bcryptjs");
const jwt     = require("jsonwebtoken");
const { User } = require("../../models");
const { authenticate, authorizeRoles } = require("../middlewares/authMiddleware");

const router = express.Router();

// ─── Register (admin only) ────────────────────────────────
router.post("/register", authenticate, authorizeRoles("admin"), async (req, res) => {
  try {
    const { firstName, lastName, email, password, gender, role } = req.body;

    const missingFields = ["firstName", "lastName", "email", "password"].filter(
      (field) => !req.body[field]
    );
    if (missingFields.length > 0) {
      return res.status(400).json({
        message: `Missing required fields: ${missingFields.join(", ")}`,
      });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(409).json({ message: "Email already in use" });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      gender,
      role: role || "cashier",
    });

    const { password: _, ...userData } = user.toJSON();

    return res.status(201).json({
      message: "User registered successfully",
      data: userData,
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

// ─── Login (public) ───────────────────────────────────────
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = jwt.sign(
      {
        id:       user.id,
        email:    user.email,
        fullName: `${user.firstName} ${user.lastName}`,
        role:     user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN ?? "7d" }
    );

    return res.status(200).json({
      message: "User logged in successfully",
      data: { token },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;