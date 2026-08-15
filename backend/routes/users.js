// routes/users.js
const express = require('express');
const store = require('../store');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { shapeUser, shapePost } = require('../utils');

const router = express.Router();

// GET /api/users/:id -> profile with follower/following/post counts
router.get('/:id', optionalAuth, (req, res) => {
  const data = store.load();
  const user = data.users.find((u) => u.id === parseInt(req.params.id, 10));

  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  res.json(shapeUser(data, user, req.user ? req.user.id : null));
});

// GET /api/users/:id/posts -> that user's posts, newest first
router.get('/:id/posts', optionalAuth, (req, res) => {
  const data = store.load();
  const userId = parseInt(req.params.id, 10);
  const user = data.users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found.' });
  }

  const posts = data.posts
    .filter((p) => p.user_id === userId)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .map((p) => shapePost(data, p, req.user ? req.user.id : null));

  res.json(posts);
});

// POST /api/users/:id/follow  (auth required) -> follow a user
router.post('/:id/follow', requireAuth, (req, res) => {
  const data = store.load();
  const targetId = parseInt(req.params.id, 10);
  const target = data.users.find((u) => u.id === targetId);

  if (!target) {
    return res.status(404).json({ error: 'User not found.' });
  }
  if (targetId === req.user.id) {
    return res.status(400).json({ error: "You can't follow yourself." });
  }

  const already = data.follows.some(
    (f) => f.follower_id === req.user.id && f.following_id === targetId
  );
  if (already) {
    return res.status(409).json({ error: 'Already following this user.' });
  }

  const id = store.nextId(data, 'follows');
  data.follows.push({ id, follower_id: req.user.id, following_id: targetId });
  store.save(data);

  res.status(201).json({ following: true });
});

// DELETE /api/users/:id/follow  (auth required) -> unfollow a user
router.delete('/:id/follow', requireAuth, (req, res) => {
  const data = store.load();
  const targetId = parseInt(req.params.id, 10);

  const before = data.follows.length;
  data.follows = data.follows.filter(
    (f) => !(f.follower_id === req.user.id && f.following_id === targetId)
  );

  if (data.follows.length === before) {
    return res.status(404).json({ error: 'You are not following this user.' });
  }

  store.save(data);
  res.json({ following: false });
});

module.exports = router;
