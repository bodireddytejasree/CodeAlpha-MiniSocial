// seed.js
// Run with: npm run seed
// Populates a few sample users, posts, comments, likes, and follows so the
// feed isn't empty on first run. Only runs if the users table is empty.
// All sample accounts use the password: password123

const bcrypt = require('bcryptjs');
const store = require('./store');

const data = store.load();

if (data.users.length > 0) {
  console.log(`Users already exist (${data.users.length}) — skipping seed.`);
  process.exit(0);
}

const passwordHash = bcrypt.hashSync('password123', 10);

const users = [
  { name: 'Ava Chen', username: 'ava', email: 'ava@example.com', bio: 'Building things, one commit at a time.' },
  { name: 'Marco Diaz', username: 'marco', email: 'marco@example.com', bio: 'Coffee, hiking, and side projects.' },
  { name: 'Priya Nair', username: 'priya', email: 'priya@example.com', bio: 'Design nerd. Cat parent.' }
];

const createdUsers = users.map((u) => {
  const id = store.nextId(data, 'users');
  const user = { id, ...u, password_hash: passwordHash, created_at: new Date().toISOString() };
  data.users.push(user);
  return user;
});

const [ava, marco, priya] = createdUsers;

function addPost(user, content, minutesAgo) {
  const id = store.nextId(data, 'posts');
  const post = {
    id,
    user_id: user.id,
    content,
    created_at: new Date(Date.now() - minutesAgo * 60000).toISOString()
  };
  data.posts.push(post);
  return post;
}

function addComment(post, user, content, minutesAgo) {
  const id = store.nextId(data, 'comments');
  data.comments.push({
    id,
    post_id: post.id,
    user_id: user.id,
    content,
    created_at: new Date(Date.now() - minutesAgo * 60000).toISOString()
  });
}

function addLike(post, user) {
  const id = store.nextId(data, 'likes');
  data.likes.push({ id, post_id: post.id, user_id: user.id });
}

function addFollow(follower, following) {
  const id = store.nextId(data, 'follows');
  data.follows.push({ id, follower_id: follower.id, following_id: following.id });
}

const post1 = addPost(ava, 'Just shipped a new feature — feeling good about this one!', 180);
const post2 = addPost(marco, 'Anyone have good trail recommendations near the city?', 120);
const post3 = addPost(priya, 'Redesigned my portfolio site this weekend. Simpler is better.', 60);
const post4 = addPost(ava, "Coffee shop coding session ☕ — what's everyone working on?", 20);

addComment(post1, marco, 'Nice! What did you build?', 170);
addComment(post1, priya, 'Congrats 🎉', 150);
addComment(post2, ava, 'The ridge trail out east is great this time of year.', 100);
addComment(post3, marco, 'Love the new look!', 50);

addLike(post1, marco);
addLike(post1, priya);
addLike(post2, ava);
addLike(post3, ava);
addLike(post3, marco);
addLike(post4, priya);

addFollow(ava, marco);
addFollow(ava, priya);
addFollow(marco, ava);
addFollow(priya, ava);
addFollow(priya, marco);

store.save(data);
console.log(`Seeded ${createdUsers.length} users, 4 posts, comments, likes, and follows.`);
console.log('All sample accounts use the password: password123');
console.log('Sample emails: ava@example.com, marco@example.com, priya@example.com');
