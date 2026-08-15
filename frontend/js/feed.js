// feed.js — home feed page (index.html)

async function loadFeed() {
  const container = document.getElementById('feed-container');
  container.innerHTML = '<p>Loading feed…</p>';

  try {
    const posts = await apiRequest('/posts');
    if (posts.length === 0) {
      container.innerHTML = '<div class="empty-state">No posts yet. Be the first to share something!</div>';
      return;
    }
    container.innerHTML = posts.map((p) => renderPostCard(p)).join('');
    wireLikeButtons(container);
  } catch (err) {
    container.innerHTML = `<div class="empty-state">${err.message}</div>`;
  }
}

function setupComposer() {
  const composer = document.getElementById('composer');
  if (!composer) return;

  const user = getUser();
  if (!user) {
    composer.innerHTML = `
      <p style="margin:0; color:var(--muted); font-size:14px;">
        <a href="login.html">Log in</a> to share a post.
      </p>
    `;
    return;
  }

  const textarea = document.getElementById('composer-input');
  const charCount = document.getElementById('char-count');
  const postBtn = document.getElementById('post-btn');
  const errorEl = document.getElementById('composer-error');

  textarea.addEventListener('input', () => {
    charCount.textContent = `${textarea.value.length}/500`;
  });

  postBtn.addEventListener('click', async () => {
    const content = textarea.value.trim();
    errorEl.textContent = '';
    if (!content) return;

    postBtn.disabled = true;
    try {
      await apiRequest('/posts', { method: 'POST', body: JSON.stringify({ content }) });
      textarea.value = '';
      charCount.textContent = '0/500';
      loadFeed();
    } catch (err) {
      errorEl.textContent = err.message;
    } finally {
      postBtn.disabled = false;
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  setupComposer();
  loadFeed();
});
