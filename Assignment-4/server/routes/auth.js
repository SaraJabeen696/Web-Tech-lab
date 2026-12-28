const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const auth = require("../middleware/auth");
const router = express.Router();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cookieOptions = {
    httpOnly: true, sameSite: "strict",
    secure: process.env.NODE_ENV === "production", path: "/"
};

function publicUser(user) {
    return { id: user._id, name: user.name, email: user.email };
}
function setLoginCookie(res, user) {
    const token = jwt.sign({ sub: String(user._id) }, process.env.JWT_SECRET,
        { algorithm: "HS256", expiresIn: "2h" });
    res.cookie("technest_token", token, { ...cookieOptions, maxAge: 2 * 60 * 60 * 1000 });
}

router.post("/register", async (req, res) => {
    const { name, email, password } = req.body || {};
    if (typeof name !== "string" || name.trim().length < 2 || name.length > 100 ||
        typeof email !== "string" || email.length > 254 || !emailPattern.test(email.trim()) ||
        typeof password !== "string" || password.length < 8 || Buffer.byteLength(password) > 72) {
        return res.status(400).json({ message: "Enter a valid name and email, and a password of at least 8 characters (max 72 bytes)." });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail }))
        return res.status(400).json({ message: "An account already exists with this email." });

    const passwordHash = await bcrypt.hash(password, 12);
    let user;
    try {
        user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash });
    } catch (error) {
        if (error.code === 11000) return res.status(400).json({ message: "Email already registered." });
        throw error;
    }
    res.status(201).json({ message: "Registration successful. Please log in.", user: publicUser(user) });
});

router.post("/login", async (req, res) => {
    const { email, password } = req.body || {};
    if (typeof email !== "string" || !emailPattern.test(email.trim()) ||
        email.length > 254 || typeof password !== "string" ||
        !password || Buffer.byteLength(password) > 72)
        return res.status(400).json({ message: "Provide a valid email and password." });

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash)))
        return res.status(401).json({ message: "Incorrect email or password." });

    setLoginCookie(res, user);
    res.status(200).json({ message: "Login successful.", user: publicUser(user) });
});

router.get("/me", auth, (req, res) => res.status(200).json({ user: publicUser(req.user) }));
router.post("/logout", (req, res) => {
    res.clearCookie("technest_token", cookieOptions);
    res.status(200).json({ message: "Logged out." });
});

module.exports = router;
