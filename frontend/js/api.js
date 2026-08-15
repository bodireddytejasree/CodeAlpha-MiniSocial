// api.js — shared helpers used by every page

const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function getUser() {
  const raw = localStorage.getItem('user');
  return raw ? JSON.parse(raw) : null;
}

function setSession(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

async function apiRequest(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || 'Something went wrong. Please try again.');
  }
  return data;
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str || '';
  return div.innerHTML;
}

function initials(name) {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

function timeAgo(isoString) {
  const seconds = Math.floor((Date.now() - new Date(isoString).getTime()) / 1000);
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60]
  ];
  for (const [name, secs] of units) {
    const value = Math.floor(seconds / secs);
    if (value >= 1) return `${value}${name[0]}`;
  }
  return 'just now';
}

// Renders a single post card as an HTML string. `linkToPost` controls
// whether clicking the content area navigates to the post detail page.
function renderPostCard(post, { linkToPost = true } = {}) {
  const authorName = post.author ? post.author.name : 'Unknown user';
  const authorUsername = post.author ? post.author.username : 'unknown';
  const authorLink = post.author ? `profile.html?id=${post.author.id}` : '#';
  const contentHtml = escapeHtml(post.content);

  return `
    <div class="post-card" data-post-id="${post.id}">
      <div class="post-head">
        <a href="${authorLink}" class="avatar">${initials(authorName)}</a>
        <div class="names">
          <a href="${authorLink}" class="display-name">${escapeHtml(authorName)}</a>
          <span class="meta">@${escapeHtml(authorUsername)} · ${timeAgo(post.created_at)}</span>
        </div>
      </div>
      ${
        linkToPost
          ? `<a href="post.html?id=${post.id}"><div class="post-content">${contentHtml}</div></a>`
          : `<div class="post-content">${contentHtml}</div>`
      }
      <div class="post-actions">
        <button class="like-btn ${post.isLiked ? 'liked' : ''}" data-action="like" data-id="${post.id}">
          ${post.isLiked ? '♥' : '♡'} <span data-like-count>${post.likeCount}</span>
        </button>
        ${
          linkToPost
            ? `<a href="post.html?id=${post.id}" class="comment-link">💬 ${post.commentCount}</a>`
            : `<span class="comment-link">💬 ${post.commentCount}</span>`
        }
      </div>
    </div>
  `;
}

// Wires up like buttons inside a container. Requires login to like.
function wireLikeButtons(container) {
  container.querySelectorAll('[data-action="like"]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (!getUser()) {
        window.location.href = `login.html?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
        return;
      }
      const postId = btn.dataset.id;
      try {
        const result = await apiRequest(`/posts/${postId}/like`, { method: 'POST' });
        btn.classList.toggle('liked', result.liked);
        btn.innerHTML = `${result.liked ? '♥' : '♡'} <span data-like-count>${result.likeCount}</span>`;
      } catch (err) {
        alert(err.message);
      }
    });
  });
}

function renderHeaderAuth() {
  const slot = document.getElementById('auth-slot');
  if (!slot) return;
  const user = getUser();
  if (user) {
    slot.innerHTML = `
      <a href="profile.html?id=${user.id}">My Profile</a>
      <button id="logout-btn" class="secondary">Log out</button>
    `;
    document.getElementById('logout-btn').addEventListener('click', () => {
      clearSession();
      window.location.href = 'index.html';
    });
  } else {
    slot.innerHTML = `<a href="login.html">Log in</a><a href="register.html">Sign up</a>`;
  }
}

document.addEventListener('DOMContentLoaded', renderHeaderAuth);
