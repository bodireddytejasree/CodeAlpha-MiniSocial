// middleware/auth.js
// requireAuth: rejects the request if there's no valid token.
// optionalAuth: attaches req.user if a valid token is present, but lets
// the request through either way (used for the feed, so we can show
// "isLiked"/"isFollowing" for logged-in users without forcing a login).

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

function getUserFromHeader(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return null;
  }
}

function requireAuth(req, res, next) {
  const user = getUserFromHeader(req);
  if (!user) {
    return res.status(401).json({ error: 'Not logged in. Please log in first.' });
  }
  req.user = user;
  next();
}

function optionalAuth(req, res, next) {
  req.user = getUserFromHeader(req); // may be null
  next();
}

module.exports = { requireAuth, optionalAuth, JWT_SECRET };
