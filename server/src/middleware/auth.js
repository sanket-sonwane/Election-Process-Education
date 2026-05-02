import jwt from "jsonwebtoken";

export function authMiddleware(req, res, next) {
  // Prefer httpOnly cookie (SEC-4); fall back to Bearer token for backward compatibility
  let token = req.cookies?.auth_token;

  if (!token) {
    const header = req.headers.authorization;
    if (header && header.startsWith("Bearer ")) {
      token = header.slice(7);
    }
  }

  if (!token) {
    return res.status(401).json({ error: "Authentication required" });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

const COOKIE_OPTS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: "/",
};

export function setAuthCookie(res, token) {
  res.cookie("auth_token", token, COOKIE_OPTS);
}

export function clearAuthCookie(res) {
  res.clearCookie("auth_token", { ...COOKIE_OPTS, maxAge: 0 });
}
