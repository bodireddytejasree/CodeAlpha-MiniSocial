# MiniSocial — Mini Social Media Platform

A basic social media app built for "Task 2" of the Full Stack Development Task List:
user profiles, posts & comments, and a like/follow system.

## Stack
- **Frontend:** Plain HTML, CSS, JavaScript (no framework, no build step)
- **Backend:** Express.js (Node.js)
- **Database:** A small JSON file store (`backend/data/db.json`), written in pure
  JavaScript — no native/compiled dependencies, so `npm install` works on any machine
- **Auth:** JWT tokens + bcrypt-hashed passwords

This uses the same stack as the e-commerce project (Task 1) so both run the same way.
They use different ports (3000 for e-commerce, 3001 here) so you can run both at once.

## Project structure
```
social-media-project/
├── backend/
│   ├── server.js          # Express app entry point (also serves the frontend)
│   ├── store.js            # JSON file "database" (load/save/nextId helpers)
│   ├── utils.js             # Shapes raw data into API responses (counts, flags)
│   ├── seed.js              # Adds 3 sample users with posts/comments/likes/follows
│   ├── middleware/auth.js   # JWT verification (required + optional variants)
│   └── routes/
│       ├── auth.js          # /api/auth/register, /api/auth/login
│       ├── users.js         # /api/users/:id (profile), /:id/posts, /:id/follow
│       └── posts.js         # /api/posts (feed, create), /:id (detail + comments), /:id/like
└── frontend/
    ├── index.html            # Home feed + post composer
    ├── profile.html          # User profile, follow button, their posts
    ├── post.html             # Single post with comments
    ├── login.html / register.html
    ├── css/style.css
    └── js/                   # api.js (shared helpers), feed.js, profile.js, post.js, auth.js
```

## How to run it

1. **Install Node.js** (v18+) if you don't already have it: https://nodejs.org

2. **Install dependencies:**
   ```bash
   cd social-media-project/backend
   npm install
   ```

3. **Seed sample data** (3 users with posts, comments, likes, and follows already set up):
   ```bash
   npm run seed
   ```
   Sample login: `ava@example.com` / `password123` (also `marco@example.com`, `priya@example.com`)

4. **Start the server:**
   ```bash
   npm start
   ```

5. **Open the site:** go to [http://localhost:3001](http://localhost:3001)

## How it works

- **User profiles:** `GET /api/users/:id` returns a user's name, username, bio, and computed
  follower/following/post counts. `profile.html` renders this plus that user's posts.
- **Posts & comments:** `POST /api/posts` creates a post (auth required). `GET /api/posts`
  returns the global feed, newest first. `post.html` shows a single post with its comment
  thread, and `POST /api/posts/:id/comments` adds a comment.
- **Like/follow system:** `POST /api/posts/:id/like` toggles a like on/off for the current
  user. `POST` / `DELETE` on `/api/users/:id/follow` follows/unfollows a user. Both are
  reflected instantly in counts shown across the feed and profile pages.
- **Auth:** registration requires a unique username and email; passwords are hashed with
  bcrypt. Login returns a JWT stored in the browser and sent as `Authorization: Bearer
  <token>` on requests that need it. Reading the feed or a profile doesn't require login,
  but posting, commenting, liking, and following do.
- **Database:** `backend/data/db.json`, created automatically on first run, with
  collections `users`, `posts`, `comments`, `likes`, `follows` (see `backend/store.js`).

## Things you could extend next
- A feed filtered to only people you follow (vs. the current global feed)
- Notifications for new followers/likes/comments
- Editing or deleting your own posts and comments
- Profile pictures (currently just colored initials)
- Pagination/infinite scroll on the feed

## Note on dependencies
This environment doesn't have internet access, so `npm install` hasn't been run here —
you'll need to run it yourself (step 2 above). All dependencies (`express`, `bcryptjs`,
`jsonwebtoken`, `cors`) are pure JavaScript with no native compilation step, so
`npm install` should work with no extra build tools required. All backend logic
(data storage, counts, follow/like toggling) has been tested directly in this
environment and works correctly — only the Express/JWT/bcrypt wiring itself needs
`npm install` to run, since those packages aren't available offline here.
