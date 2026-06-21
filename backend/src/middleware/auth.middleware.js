/*
 * auth.middleware.js
 * ------------------
 * Express middleware that verifies the JWT from the Authorization header.
 *
 * Flow:
 *   1. Extract token from "Bearer <token>" header.
 *   2. Verify with jsonwebtoken using the secret from env.
 *   3. Attach decoded user payload (id, email) to req.user.
 *   4. If anything fails, respond with 401.
 */

const jwt = require("jsonwebtoken");

function authenticate(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No token provided" });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: decoded.id, email: decoded.email };
    next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

module.exports = authenticate;
