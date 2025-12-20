import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const protect = async (req, res, next) => {
  try {
    let token;

    // 1. Check for token in headers
    if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ message: "Not authorized, no token" });
    }

    // 2. Verify token
    // If this fails, it jumps straight to the catch block
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Attach user to request
    req.user = await User.findById(decoded.id).select("-password");

    if (!req.user) {
      return res.status(404).json({ message: "User not found" });
    }

    next();
  } catch (error) {
    console.error("Auth error details:", error.name, error.message);

    // 4. Specific handling for expired vs invalid tokens
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ 
        code: "TOKEN_EXPIRED",
        message: "Your session has expired. Please log in again." 
      });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ 
        code: "INVALID_TOKEN",
        message: "Invalid token. Authorization denied." 
      });
    }

    // Generic error fallback
    res.status(401).json({ message: "Not authorized" });
  }
};