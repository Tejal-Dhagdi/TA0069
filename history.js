/**
 * History page logic: Load user's past actions (videos and accepted/declined swaps).
 */
(function () {
    'use strict';

    var auth = window.StableSkillSwapAuth;
    var dataModule = window.StableSkillSwapData;
    if (!auth || !dataModule) return;

    async function init() {
        var rawUser = auth.getCurrentUser();
        if (!rawUser) {
            window.location.href = 'login.html?redirect=history';
            return;
        }

        var user = await auth.fetchCurrentUser();
        if (!user) {
            window.location.href = 'login.html?redirect=history';
            return;
        }

        // Header coins & logout
        var headerCoins = document.getElementById('header-coins');
        if (headerCoins) headerCoins.textContent = (user.skillCoins != null ? user.skillCoins : 0) + ' 🪙';

        var logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function (e) {
                e.preventDefault();
                auth.logout();
                window.location.href = 'index.html';
            });
        }

        function escapeHtml(s) {
            if (!s) return '';
            var div = document.createElement('div');
            div.textContent = s;
            return div.innerHTML;
        }
        function formatDate(d) {
            if (!d) return 'Unknown date';
            return new Date(d).toLocaleDateString(undefined, {
                year: 'numeric', month: 'short', day: 'numeric'
            });
        }

        // Load Swaps History
        async function loadSwaps() {
            var container = document.getElementById('history-swaps');
            if (!container) return;

            var reqs = await dataModule.getRequestsByUser();
            var all = [].concat(reqs.sent, reqs.received);

            // Filter for accepted or declined only
            var completed = all.filter(r => r.status === 'accepted' || r.status === 'declined');
            completed.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

            if (completed.length === 0) {
                container.innerHTML = '<p class="exchange-empty">No completed swaps found.</p>';
                return;
            }

            var ul = document.createElement('ul');
            ul.className = 'request-list';

            var profiles = await auth.getAllPublicProfiles();
            function getVideoForSkill(userId, skillTitle) {
                var profile = profiles.find(p => p.id === userId);
                if (profile && profile.skills) {
                    var skill = profile.skills.find(s => s.title.toLowerCase() === skillTitle.toLowerCase());
                    if (skill && skill.videoUrl) {
                        return skill.videoUrl;
                    }
                }
                return null;
            }

            completed.forEach(req => {
                var isSent = req.fromUserId === user.id;
                var otherName = isSent ? req.toUserName : req.fromUserName;
                if (!otherName) otherName = 'Someone';

                var desc = isSent
                    ? `You requested <strong>${escapeHtml(req.skillRequested)}</strong> from ${escapeHtml(otherName)}`
                    : `${escapeHtml(otherName)} requested your <strong>${escapeHtml(req.skillRequested)}</strong>`;

                var statusClass = req.status === 'accepted' ? 'accepted' : 'declined';

                var videoUrl = null;
                if (req.status === 'accepted') {
                    videoUrl = getVideoForSkill(isSent ? req.toUserId : req.fromUserId, isSent ? req.skillRequested : req.skillOffered);
                }
                var videoHtml = '';
                if (videoUrl) {
                    var vUrl = videoUrl;
                    if (window.API_BASE && vUrl.startsWith('/')) {
                        vUrl = window.API_BASE.replace(/\/$/, '') + vUrl;
                    }
                    videoHtml = `
                        <div class="video-player-container" style="margin-top: 1rem; width: 100%;">
                            <video controls preload="metadata" style="width: 100%; border-radius: 8px;">
                                <source src="${escapeHtml(vUrl)}" type="video/mp4">
                                Your browser does not support the video tag.
                            </video>
                        </div>
                    `;
                }

                var li = document.createElement('li');
                li.className = 'request-card';
                li.innerHTML = `
                  <div class="request-details">
                      <p class="request-desc">${desc}</p>
                      <p class="request-meta">Offered: ${escapeHtml(req.skillOffered)}</p>
                      <p class="request-meta" style="margin-top:0.25rem;opacity:0.6;">${formatDate(req.createdAt)}</p>
                      ${videoHtml}
                  </div>
                  <div class="request-status"><span class="status-badge status-${statusClass}">${req.status}</span></div>
              `;
                ul.appendChild(li);
            });
            container.innerHTML = '';
            container.appendChild(ul);
        }

        // Load Video History
        async function loadVideos() {
            var container = document.getElementById('history-videos');
            if (!container) return;

            try {
                const res = await auth.apiCall('/api/videos', 'GET');
                if (res.success) {
                    var myVideos = res.videos.filter(v => v.userId === user.id);
                    if (myVideos.length === 0) {
                        container.innerHTML = '<p class="exchange-empty">You haven\'t uploaded any videos yet.</p>';
                        return;
                    }

                    var grid = document.createElement('div');
                    grid.className = 'videos-grid'; // Reusing classes might work, but let's make it a simple list
                    grid.style.display = 'flex';
                    grid.style.flexDirection = 'column';
                    grid.style.gap = '1rem';

                    myVideos.forEach(v => {
                        var card = document.createElement('div');
                        card.style.background = 'var(--surface)';
                        card.style.padding = '1rem';
                        card.style.borderRadius = 'var(--radius-md)';
                        card.style.border = '1px solid var(--border)';

                        card.innerHTML = `
                          <h3 style="font-size:1.1rem;margin-bottom:0.5rem;font-weight:600;">${escapeHtml(v.title)}</h3>
                          <span style="font-size:0.8rem;background:var(--secondary);color:var(--primary);padding:0.25rem 0.5rem;border-radius:1rem;">${escapeHtml(v.category)}</span>
                          <p style="margin-top:0.5rem;font-size:0.9rem;opacity:0.8;">${escapeHtml(v.description)}</p>
                          <p style="margin-top:0.5rem;font-size:0.8rem;opacity:0.6;">Uploaded ${formatDate(v.createdAt)}</p>
                      `;
                        grid.appendChild(card);
                    });
                    container.innerHTML = '';
                    container.appendChild(grid);
                } else {
                    container.innerHTML = '<p class="form-error">Could not load videos.</p>';
                }
            } catch (e) {
                container.innerHTML = '<p class="form-error">Could not connect to server.</p>';
            }
        }

        loadSwaps();
        loadVideos();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();