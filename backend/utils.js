// utils.js
// Helpers that take raw store data and shape it into what the frontend
// needs — adding computed fields like counts and "did the current user
// already like/follow this" flags.

function publicUser(user) {
  if (!user) return null;
  const { password_hash, ...rest } = user;
  return rest;
}

function shapeUser(data, user, viewerId) {
  const followerCount = data.follows.filter((f) => f.following_id === user.id).length;
  const followingCount = data.follows.filter((f) => f.follower_id === user.id).length;
  const postCount = data.posts.filter((p) => p.user_id === user.id).length;
  const isFollowing = viewerId
    ? data.follows.some((f) => f.follower_id === viewerId && f.following_id === user.id)
    : false;

  return {
    ...publicUser(user),
    followerCount,
    followingCount,
    postCount,
    isFollowing
  };
}

function shapePost(data, post, viewerId) {
  const author = data.users.find((u) => u.id === post.user_id);
  const likeCount = data.likes.filter((l) => l.post_id === post.id).length;
  const commentCount = data.comments.filter((c) => c.post_id === post.id).length;
  const isLiked = viewerId
    ? data.likes.some((l) => l.post_id === post.id && l.user_id === viewerId)
    : false;

  return {
    id: post.id,
    content: post.content,
    created_at: post.created_at,
    author: author ? { id: author.id, name: author.name, username: author.username } : null,
    likeCount,
    commentCount,
    isLiked
  };
}

function shapeComment(data, comment) {
  const author = data.users.find((u) => u.id === comment.user_id);
  return {
    id: comment.id,
    content: comment.content,
    created_at: comment.created_at,
    author: author ? { id: author.id, name: author.name, username: author.username } : null
  };
}

module.exports = { publicUser, shapeUser, shapePost, shapeComment };
