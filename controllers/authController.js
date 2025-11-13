const User = require("../models/User");
const {genarateAccessToken, genarateRefreshToken, verifyToken} = require("../utils/authHandler"); 
const { registerValidation, loginValidation } = require("../validations/authValidation");
const {hashToken, compareToken} = require("../utils/hash");
const jwt = require("jsonwebtoken");

// Register
const register = async (req, res) => {
  try {
    const { error } = registerValidation.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { username, name, email, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return res.status(400).json({ message: "Email already exists" });

    const newUser = new User({ username, name, email, password });
    await newUser.save();

    res.status(201).json({success: true, message: "User registered successfully" });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// Login
const login = async (req, res) => {
  try {
    const { error } = loginValidation.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email or password" });

    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(400).json({ message: "Invalid email or password" });

    const accessToken = await genarateAccessToken(user, process.env.JWT_SECRET);
    const refreshToken = await genarateRefreshToken(user, process.env.JWT_SECRET);
    user.refreshToken = await hashToken(refreshToken);
    await user.save();

    res.cookie("Authorization","Bearer " + refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.json({
      success: true,
      message: "Login successful",
      accessToken,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role,
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error" + err.message });
  }
};

// Me
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

const refresh = async (req, res) => {
  try {
    const tokenFromCookie = req.cookies["Authorization"];
    if (!tokenFromCookie) {
      return res.status(401).json({ message: 'No refresh token' });
    }
    const userToken = tokenFromCookie.split(" ")[1];
    let decoded;
    try {
      decoded = verifyToken(userToken, process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ message: 'Invalid refresh token' });
    }

    const user = await User.findById(decoded.data.id);
    if (!user || !user.refreshToken) {
      return res.status(401).json({ message: 'Session not found' });
    }

    const matches = await compareToken(userToken, user.refreshToken);
    if (!matches) {
      user.refreshToken = null;
      await user.save();
      res.clearCookie('Authorization', {
        httpOnly: true,
        secure: true,
        sameSite: 'Lax',
      });
      return res.status(401).json({ message: 'Invalid session' });
    }

    // Rotate refresh token
    // const newRefreshToken = generateRefreshToken(user);
    // user.refreshTokenHash = await hashToken(newRefreshToken);
    // await user.save();

    // res.cookie(COOKIE_NAME, newRefreshToken, getCookieOptions());

    const accessToken = await genarateAccessToken(user, process.env.JWT_SECRET);

    res.json({
      accessToken,
      user: {
        id: user._id,
        username: user.username,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
}

const logout = async (req, res) => {
  const tokenFromCookie = req.cookies?.refreshToken;
  if (tokenFromCookie) {
      try {
        const decoded = verifyToken(tokenFromCookie, process.env.JWT_SECRET);
        const user = await User.findById(decoded.data.id);
        if (user) {
          user.refreshToken = null;
          await user.save();
        }
      } catch {
        // ignore invalid refresh on logout
      }
  }
  res.clearCookie('Authorization', {
    httpOnly: true,
    secure: true,
    sameSite: 'Lax',
  });
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully',
  });
};

module.exports = { register, login, getMe, logout, refresh };
