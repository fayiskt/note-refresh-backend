const express = require("express");
const router = express.Router();
const authenticate = require("../middleware/authMiddleware");
const { register, login, getMe, logout, refresh } = require("../controllers/authController");
const loginLimiter = require("../middleware/rateLimiter");
// const { protect } = require("../middleware/authMiddleware");

// @route   POST /api/auth/register
router.post("/register", register);

// @route   POST /api/auth/login
router.post("/login", loginLimiter, login);

// @route   GET /api/auth/me
router.get("/me", authenticate, getMe);

router.get("/refresh", refresh);

router.get('/logout', logout)

module.exports = router;
