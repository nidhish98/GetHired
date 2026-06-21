/*
 * auth.controller.js
 * ------------------
 * Handles user registration and login.
 *
 * API:
 *   POST /api/auth/register  — creates a new user, returns JWT
 *   POST /api/auth/login     — verifies credentials, returns JWT
 *
 * Flow (register):
 *   1. Validate that name, email, and password are present.
 *   2. Check if a user with the given email already exists.
 *   3. Create a new User document (password is auto-hashed by the model).
 *   4. Sign a JWT containing the user id and email.
 *   5. Return the token and user data.
 *
 * Flow (login):
 *   1. Find the user by email.
 *   2. Compare the provided password with the stored hash.
 *   3. If valid, sign a JWT and return it.
 */

const jwt = require("jsonwebtoken");
const User = require("../models/User.model");

// ---------------------------------------------------------------------
// Helper — sign a JWT for a given user
// ---------------------------------------------------------------------
function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );
}

// ---------------------------------------------------------------------
// POST /api/auth/register
// ---------------------------------------------------------------------
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const user = await User.create({ name, email, password });
    const token = signToken(user);

    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// ---------------------------------------------------------------------
// POST /api/auth/login
// ---------------------------------------------------------------------
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = signToken(user);

    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
