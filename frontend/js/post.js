// post.js — single post page with comments (post.html)

function getPostIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

async function loadPost() {
  const postContainer = document.getElementById('post-container');
  const commentsContainer = document.getElementById('comments-container');
  const id = getPostIdFromUrl();

  if (!id) {
    postContainer.innerHTML = '<div class="empty-state">No post specified.</div>';
    return;
  }

  try {
    const post = await apiRequest(`/posts/${id}`);
    postContainer.innerHTML = renderPostCard(post, { linkToPost: false });
    wireLikeButtons(postContainer);

    if (post.comments.length === 0) {
      commentsContainer.innerHTML = '<p style="color:var(--muted); font-size:14px;">No comments yet.</p>';
    } else {
      commentsContainer.innerHTML = post.comments.map(renderComment).join('');
    }
  } catch (err) {
    postContainer.innerHTML = `<div class="empty-state">${err.message}</div>`;
  }
}

function renderComment(comment) {
  const authorName = comment.author ? comment.author.name : 'Unknown user';
  return `
    <div class="comment">
      <div class="avatar">${initials(authorName)}</div>
      <div class="comment-body">
        <div class="comment-author">${escapeHtml(authorName)}</div>
        <div class="comment-text">${escapeHtml(comment.content)}</div>
        <div class="comment-meta">${timeAgo(comment.created_at)} ago</div>
      </div>
    </div>
  `;
}

function setupCommentForm() {
  const form = document.getElementById('comment-form');
  if (!form) return;

  const user = getUser();
  if (!user) {
    form.innerHTML = `<p style="color:var(--muted); font-size:14px;"><a href="login.html">Log in</a> to comment.</p>`;
    return;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = document.getElementById('comment-input');
    const errorEl = document.getElementById('comment-error');
    const content = input.value.trim();
    errorEl.textContent = '';
    if (!content) return;

    const id = getPostIdFromUrl();
    try {
      await apiRequest(`/posts/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content })
      });
      input.value = '';
      loadPost();
    } catch (err) {
      errorEl.textContent = err.message;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupCommentForm();
  loadPost();
});
