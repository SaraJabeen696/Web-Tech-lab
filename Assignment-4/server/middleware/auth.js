const jwt = require("jsonwebtoken");
const User = require("../models/User");


module.exports = async function auth(req, res, next) {
    const cookie = (req.headers.cookie || "").split(";").map(value => value.trim())
        .find(value => value.startsWith("technest_token="));
    const token = cookie?.slice("technest_token=".length);
    if (!token) return res.status(401).json({ message: "Please log in first." });

    let payload;
    try {
        payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    } catch {
        return res.status(401).json({ message: "Invalid or expired login. Please log in again." });
    }
    const user = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ message: "Account not found." });
    req.user = user;
    next();
};
