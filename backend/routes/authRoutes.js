const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// POST /api/auth/register
// role: "public" (default) or "authority" (requires a valid AUTHORITY_INVITE_CODE)
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role, department, authorityCode } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Email already registered" });
    }

    let finalRole = "public";
    if (role === "authority") {
      if (authorityCode !== process.env.AUTHORITY_INVITE_CODE) {
        return res.status(403).json({ message: "Invalid authority invite code" });
      }
      finalRole = "authority";
    }

    const user = await User.create({
      name, email, password,
      role: finalRole,
      department: finalRole === "authority" ? department : "",
    });

    res.status(201).json({
      _id: user._id, name: user.name, email: user.email,
      role: user.role, department: user.department, points: user.points,
      token: generateToken(user._id),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id, name: user.name, email: user.email,
        role: user.role, department: user.department, points: user.points,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: "Invalid email or password" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
