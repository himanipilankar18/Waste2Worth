import jwt from "jsonwebtoken";
import User from "../models/user.js";

export const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    
    // Handle admin token
    if (decoded.id === "admin" && decoded.role === "admin") {
      req.user = {
        _id: "admin",
        id: "admin",
        role: "admin",
        email: "admin@gmail.com",
        name: "Admin"
      };
      return next();
    }
    
    req.user = await User.findById(decoded.id).select("-password");
    if (!req.user) {
      return res.status(401).json({ message: "User not found" });
    }
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid token" });
  }
};

// Optional auth: attaches req.user if token exists; never errors
export const optionalAuth = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "secret");
    req.user = await User.findById(decoded.id).select("-password");
  } catch (_) {
    // ignore invalid token
  } finally {
    next();
  }
};