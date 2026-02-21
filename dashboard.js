/**
 * Dashboard: load current user, display info and Skill Coins, redirect if not logged in.
 */
(function () {
  'use strict';

  var auth = window.StableSkillSwapAuth;
  if (!auth) return;

  function init() {
    var user = auth.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html?redirect=dashboard';
      return;
    }

    // Welcome
    var welcomeEl = document.getElementById('dashboard-welcome');
    if (welcomeEl) welcomeEl.textContent = 'Welcome back, ' + (user.name || 'there') + '.';

    // User info
    var nameEl = document.getElementById('user-name');
    var emailEl = document.getElementById('user-email');
    var avatarEl = document.getElementById('user-avatar');
    if (nameEl) nameEl.textContent = user.name || '—';
    if (emailEl) emailEl.textContent = user.email || '—';
    if (avatarEl && user.name) {
      avatarEl.textContent = (user.name.charAt(0) || '?').toUpperCase();
    }

    // Skill Coins
    var coins = user.skillCoins != null ? user.skillCoins : 0;
    var creditsValueEl = document.getElementById('credits-value');
    var headerCoinsEl = document.getElementById('header-coins');
    if (creditsValueEl) creditsValueEl.textContent = coins;
    if (headerCoinsEl) {
      headerCoinsEl.textContent = coins + ' 🪙';
      headerCoinsEl.title = 'Skill Coins';
    }

    // Logout
    var logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function (e) {
        e.preventDefault();
        auth.logout();
        window.location.href = 'index.html';
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
