// routes/posts.js
const express = require('express');
const store = require('../store');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { shapePost, shapeComment } = require('../utils');

const router = express.Router();

// GET /api/posts -> global feed, newest first
router.get('/', optionalAuth, (req, res) => {
  const data = store.load();
  const posts = data.posts
    .slice()
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .map((p) => shapePost(data, p, req.user ? req.user.id : null));

  res.json(posts);
});

// POST /api/posts  (auth required) -> create a new post
router.post('/', requireAuth, (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: "Post can't be empty." });
  }
  if (content.length > 500) {
    return res.status(400).json({ error: 'Post must be 500 characters or fewer.' });
  }

  const data = store.load();
  const id = store.nextId(data, 'posts');
  const post = {
    id,
    user_id: req.user.id,
    content: content.trim(),
    created_at: new Date().toISOString()
  };
  data.posts.push(post);
  store.save(data);

  res.status(201).json(shapePost(data, post, req.user.id));
});

// GET /api/posts/:id -> single post + its comments
router.get('/:id', optionalAuth, (req, res) => {
  const data = store.load();
  const post = data.posts.find((p) => p.id === parseInt(req.params.id, 10));

  if (!post) {
    return res.status(404).json({ error: 'Post not found.' });
  }

  const comments = data.comments
    .filter((c) => c.post_id === post.id)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .map((c) => shapeComment(data, c));

  res.json({ ...shapePost(data, post, req.user ? req.user.id : null), comments });
});

// POST /api/posts/:id/comments  (auth required) -> add a comment
router.post('/:id/comments', requireAuth, (req, res) => {
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: "Comment can't be empty." });
  }

  const data = store.load();
  const post = data.posts.find((p) => p.id === parseInt(req.params.id, 10));
  if (!post) {
    return res.status(404).json({ error: 'Post not found.' });
  }

  const id = store.nextId(data, 'comments');
  const comment = {
    id,
    post_id: post.id,
    user_id: req.user.id,
    content: content.trim(),
    created_at: new Date().toISOString()
  };
  data.comments.push(comment);
  store.save(data);

  res.status(201).json(shapeComment(data, comment));
});

// POST /api/posts/:id/like  (auth required) -> toggle like on/off
router.post('/:id/like', requireAuth, (req, res) => {
  const data = store.load();
  const post = data.posts.find((p) => p.id === parseInt(req.params.id, 10));
  if (!post) {
    return res.status(404).json({ error: 'Post not found.' });
  }

  const existingIndex = data.likes.findIndex(
    (l) => l.post_id === post.id && l.user_id === req.user.id
  );

  if (existingIndex >= 0) {
    data.likes.splice(existingIndex, 1);
  } else {
    const id = store.nextId(data, 'likes');
    data.likes.push({ id, post_id: post.id, user_id: req.user.id });
  }

  store.save(data);

  const likeCount = data.likes.filter((l) => l.post_id === post.id).length;
  res.json({ liked: existingIndex < 0, likeCount });
});

module.exports = router;
