// profile.js — user profile page (profile.html)

function getProfileIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id');
}

async function loadProfile() {
  const headerContainer = document.getElementById('profile-header');
  const postsContainer = document.getElementById('profile-posts');
  const id = getProfileIdFromUrl();

  if (!id) {
    headerContainer.innerHTML = '<div class="empty-state">No profile specified.</div>';
    return;
  }

  try {
    const [profile, posts] = await Promise.all([
      apiRequest(`/users/${id}`),
      apiRequest(`/users/${id}/posts`)
    ]);

    const currentUser = getUser();
    const isOwnProfile = currentUser && currentUser.id === profile.id;

    headerContainer.innerHTML = `
      <div class="profile-top">
        <div class="avatar">${initials(profile.name)}</div>
        <div>
          <div class="profile-name">${escapeHtml(profile.name)}</div>
          <div class="profile-username">@${escapeHtml(profile.username)}</div>
        </div>
      </div>
      ${profile.bio ? `<div class="profile-bio">${escapeHtml(profile.bio)}</div>` : ''}
      <div class="profile-stats">
        <span><strong>${profile.postCount}</strong> posts</span>
        <span><strong>${profile.followerCount}</strong> followers</span>
        <span><strong>${profile.followingCount}</strong> following</span>
      </div>
      <div class="profile-actions">
        ${
          isOwnProfile
            ? ''
            : `<button id="follow-btn" class="${profile.isFollowing ? 'secondary' : ''}">
                ${profile.isFollowing ? 'Following' : 'Follow'}
              </button>`
        }
      </div>
    `;

    if (!isOwnProfile) {
      const followBtn = document.getElementById('follow-btn');
      followBtn.addEventListener('click', async () => {
        if (!getUser()) {
          window.location.href = `login.html?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
          return;
        }
        followBtn.disabled = true;
        try {
          const nowFollowing = followBtn.textContent.trim() === 'Follow';
          if (nowFollowing) {
            await apiRequest(`/users/${id}/follow`, { method: 'POST' });
          } else {
            await apiRequest(`/users/${id}/follow`, { method: 'DELETE' });
          }
          loadProfile();
        } catch (err) {
          alert(err.message);
        } finally {
          followBtn.disabled = false;
        }
      });
    }

    if (posts.length === 0) {
      postsContainer.innerHTML = '<div class="empty-state">No posts yet.</div>';
    } else {
      postsContainer.innerHTML = posts.map((p) => renderPostCard(p)).join('');
      wireLikeButtons(postsContainer);
    }
  } catch (err) {
    headerContainer.innerHTML = `<div class="empty-state">${err.message}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', loadProfile);
