// routes/auth.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const store = require('../store');
const { JWT_SECRET } = require('../middleware/auth');
const { publicUser } = require('../utils');

const router = express.Router();

function isValidUsername(username) {
  return /^[a-zA-Z0-9_]{3,20}$/.test(username);
}

// POST /api/auth/register
router.post('/register', (req, res) => {
  const { name, username, email, password, bio } = req.body;

  if (!name || !username || !email || !password) {
    return res.status(400).json({ error: 'Name, username, email, and password are all required.' });
  }
  if (!isValidUsername(username)) {
    return res.status(400).json({
      error: 'Username must be 3-20 characters and contain only letters, numbers, and underscores.'
    });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }

  const data = store.load();
  const normalizedEmail = email.toLowerCase();
  const normalizedUsername = username.toLowerCase();

  if (data.users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with that email already exists.' });
  }
  if (data.users.some((u) => u.username === normalizedUsername)) {
    return res.status(409).json({ error: 'That username is already taken.' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const id = store.nextId(data, 'users');
  const newUser = {
    id,
    name,
    username: normalizedUsername,
    email: normalizedEmail,
    password_hash: passwordHash,
    bio: bio || '',
    created_at: new Date().toISOString()
  };
  data.users.push(newUser);
  store.save(data);

  const user = publicUser(newUser);
  const token = jwt.sign({ id: user.id, name: user.name, username: user.username }, JWT_SECRET, {
    expiresIn: '7d'
  });

  res.status(201).json({ token, user });
});

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const data = store.load();
  const row = data.users.find((u) => u.email === email.toLowerCase());

  if (!row || !bcrypt.compareSync(password, row.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const user = publicUser(row);
  const token = jwt.sign({ id: user.id, name: user.name, username: user.username }, JWT_SECRET, {
    expiresIn: '7d'
  });

  res.json({ token, user });
});

module.exports = router;
