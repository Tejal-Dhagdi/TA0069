/**
 * Videos gallery logic.
 */
(function () {
    'use strict';

    var auth = window.StableSkillSwapAuth;
    if (!auth) return;

    function init() {
        var user = auth.getCurrentUser();
        if (!user) {
            window.location.href = 'login.html?redirect=videos';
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

        var API_BASE = window.API_BASE || '';
        var API_TOKEN = window.API_TOKEN || (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('stable_skill_swap_token'));

        function escapeHtml(s) {
            if (!s) return '';
            var div = document.createElement('div');
            div.textContent = s;
            return div.innerHTML;
        }

        function formatDate(dateStr) {
            if (!dateStr) return '';
            const d = new Date(dateStr);
            return d.toLocaleDateString();
        }

        function renderVideos(videos) {
            var grid = document.getElementById('videos-grid');
            var noVideos = document.getElementById('no-videos');

            if (!grid) return;

            if (!videos || videos.length === 0) {
                grid.innerHTML = '';
                noVideos.style.display = 'block';
                noVideos.textContent = 'No videos have been uploaded yet.';
                grid.appendChild(noVideos);
                return;
            }

            grid.innerHTML = '';
            videos.forEach(function (video) {
                var card = document.createElement('div');
                card.className = 'video-card';

                var videoUrl = video.videoUrl;
                if (API_BASE && videoUrl.startsWith('/')) {
                    videoUrl = API_BASE.replace(/\/$/, '') + videoUrl;
                }

                card.innerHTML = `
          <div class="video-player-container">
            <video controls preload="metadata">
              <source src="${escapeHtml(videoUrl)}" type="video/mp4">
              Your browser does not support the video tag.
            </video>
          </div>
          <div class="video-info">
            <h3 class="video-title">${escapeHtml(video.title)}</h3>
            <div class="video-meta">
              <span class="video-uploader">By ${escapeHtml(video.uploaderName)}</span>
              <span class="video-category">${escapeHtml(video.category)}</span>
            </div>
            ${video.description ? `<p class="video-desc">${escapeHtml(video.description)}</p>` : ''}
            <div style="margin-top: auto; padding-top: 1rem; font-size: 0.8rem; color: var(--text-muted);">
                Uploaded ${formatDate(video.createdAt)}
            </div>
          </div>
        `;

                grid.appendChild(card);
            });
        }

        // Fetch videos
        function fetchVideos() {
            var noVideos = document.getElementById('no-videos');
            if (noVideos) noVideos.style.display = 'block';

            fetch(API_BASE.replace(/\/$/, '') + '/api/videos', {
                headers: {
                    'Authorization': 'Bearer ' + API_TOKEN
                }
            })
                .then(function (res) {
                    if (!res.ok) throw new Error('Failed to fetch videos');
                    return res.json();
                })
                .then(function (data) {
                    if (data.success) {
                        renderVideos(data.videos);
                    } else {
                        if (noVideos) noVideos.textContent = 'Error loading videos: ' + data.message;
                    }
                })
                .catch(function (err) {
                    console.error(err);
                    if (noVideos) noVideos.textContent = 'Could not connect to server.';
                });
        }

        fetchVideos();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();