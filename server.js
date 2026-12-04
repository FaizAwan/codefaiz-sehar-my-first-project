// Terbiyah Academy - Node.js + Express server
// Serves the static website and provides a secure admin login API.

require("dotenv").config();

const express = require("express");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_ID = process.env.ADMIN_ID || "";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "";
const SESSION_HOURS = Number(process.env.SESSION_HOURS) || 8;

if (!ADMIN_ID || !ADMIN_PASSWORD) {
  console.warn("[warning] ADMIN_ID or ADMIN_PASSWORD is not set in .env. Admin login will be disabled.");
}

// In-memory session store: token -> expiry timestamp.
// Sessions reset when the server restarts. For production, use a database or Redis.
const sessions = new Map();

// Simple rate limiter for login attempts (per IP, 10 attempts per 15 minutes).
const attempts = new Map();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000;

function isRateLimited(ip) {
  const now = Date.now();
  const record = attempts.get(ip) || { count: 0, start: now };
  if (now - record.start > WINDOW_MS) {
    record.count = 0;
    record.start = now;
  }
  record.count += 1;
  attempts.set(ip, record);
  return record.count > MAX_ATTEMPTS;
}

// Compare two strings in constant time to avoid timing attacks.
function safeEqual(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) {
    // Still run a comparison so timing does not reveal the length difference.
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

// Remove expired sessions periodically.
setInterval(() => {
  const now = Date.now();
  for (const [token, expiry] of sessions) {
    if (expiry < now) sessions.delete(token);
  }
}, 60 * 60 * 1000).unref();

// Middleware
app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname)));

// Helper to read a Bearer token from the Authorization header.
function getToken(req) {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
}

function isValidSession(token) {
  if (!token || !sessions.has(token)) return false;
  if (sessions.get(token) < Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

// POST /api/login - check admin credentials and issue a session token.
app.post("/api/login", (req, res) => {
  if (!ADMIN_ID || !ADMIN_PASSWORD) {
    return res.status(503).json({ error: "Admin login is not configured on the server." });
  }

  if (isRateLimited(req.ip)) {
    return res.status(429).json({ error: "Too many login attempts. Try again in 15 minutes." });
  }

  const id = String((req.body && req.body.id) || "").trim();
  const password = String((req.body && req.body.password) || "");

  const idOk = safeEqual(id, ADMIN_ID);
  const passOk = safeEqual(password, ADMIN_PASSWORD);

  if (!idOk || !passOk) {
    return res.status(401).json({ error: "Invalid Admin ID or password." });
  }

  const token = crypto.randomBytes(32).toString("hex");
  const expiry = Date.now() + SESSION_HOURS * 60 * 60 * 1000;
  sessions.set(token, expiry);

  res.json({ token, expiresAt: expiry });
});

// GET /api/session - check whether a token is still valid.
app.get("/api/session", (req, res) => {
  const token = getToken(req);
  if (isValidSession(token)) {
    return res.json({ valid: true });
  }
  res.status(401).json({ valid: false });
});

// POST /api/logout - revoke the current token.
app.post("/api/logout", (req, res) => {
  const token = getToken(req);
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

// Fallback for unknown API routes.
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Terbiyah Academy running at http://localhost:${PORT}`);
});