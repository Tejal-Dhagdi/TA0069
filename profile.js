/**
 * Profile page: auth check, load/save profile, manage skills.
 */
(function () {
  'use strict';

  var auth = window.StableSkillSwapAuth;
  if (!auth) return;

  function init() {
    var user = auth.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html?redirect=profile';
      return;
    }

    var fullUser = auth.getUserById(user.id);
    if (!fullUser) fullUser = user;
    var skills = fullUser.skills || [];
    var bio = fullUser.bio || '';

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

    // Profile form
    var profileForm = document.getElementById('profile-form');
    var profileName = document.getElementById('profile-name');
    var profileEmail = document.getElementById('profile-email');
    var profileBio = document.getElementById('profile-bio');
    var profileAvatar = document.getElementById('profile-avatar');

    if (profileName) profileName.value = fullUser.name || '';
    if (profileEmail) profileEmail.value = fullUser.email || '';
    if (profileBio) profileBio.value = bio;
    if (profileAvatar && fullUser.name) profileAvatar.textContent = (fullUser.name.charAt(0) || '?').toUpperCase();

    if (profileForm) {
      profileForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = profileName.value.trim();
        var bioVal = profileBio.value.trim();
        auth.updateProfile(user.id, { name: name, bio: bioVal });
        if (profileAvatar && name) profileAvatar.textContent = name.charAt(0).toUpperCase();
        alert('Profile saved.');
      });
    }

    // Skills list
    function renderSkills() {
      fullUser = auth.getUserById(user.id) || fullUser;
      skills = fullUser.skills || [];
      var list = document.getElementById('skills-list');
      if (!list) return;
      list.innerHTML = '';
      skills.forEach(function (skill, index) {
        var li = document.createElement('li');
        li.className = 'skill-tag';
        var videoLink = (skill.videoUrl || skill.video_url) ? ' <a href="' + escapeHtml(skill.videoUrl || skill.video_url) + '" target="_blank" rel="noopener" class="skill-video-link">Watch lecture</a>' : '';
        li.innerHTML = '<span class="skill-tag-title">' + escapeHtml(skill.title) + '</span> <span class="skill-tag-cat">' + escapeHtml(skill.category) + '</span>' +
          (skill.description ? ' <span class="skill-tag-desc">' + escapeHtml(skill.description) + '</span>' : '') +
          videoLink +
          ' <button type="button" class="skill-remove" data-index="' + index + '" aria-label="Remove skill">×</button>';
        list.appendChild(li);
      });
      list.querySelectorAll('.skill-remove').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.getAttribute('data-index'), 10);
          skills = skills.filter(function (_, i) { return i !== idx; });
          auth.updateProfile(user.id, { skills: skills });
          renderSkills();
        });
      });
    }

    function escapeHtml(s) {
      if (!s) return '';
      var div = document.createElement('div');
      div.textContent = s;
      return div.innerHTML;
    }

    renderSkills();

    // Add skill form
    var addSkillForm = document.getElementById('add-skill-form');
    var skillTitle = document.getElementById('skill-title');
    var skillCategory = document.getElementById('skill-category');
    var skillDescription = document.getElementById('skill-description');
    var skillVideoUrl = document.getElementById('skill-video-url');
    var skillVideoFile = document.getElementById('skill-video-file');
    var API_BASE = window.API_BASE || '';
    var API_TOKEN = window.API_TOKEN || (typeof sessionStorage !== 'undefined' && sessionStorage.getItem('stable_skill_swap_token'));

    if (addSkillForm) {
      addSkillForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var title = skillTitle.value.trim();
        var category = (skillCategory && skillCategory.value) || 'other';
        var description = (skillDescription && skillDescription.value.trim()) || '';
        var videoUrl = (skillVideoUrl && skillVideoUrl.value.trim()) || '';
        if (!title) return;

        function addSkillWithVideoUrl(url) {
          fullUser = auth.getUserById(user.id) || fullUser;
          skills = fullUser.skills || [];
          skills.push({
            id: 'sk_' + Date.now(),
            title: title,
            category: category,
            description: description,
            videoUrl: url || ''
          });
          auth.updateProfile(user.id, { skills: skills });
          skillTitle.value = '';
          skillDescription.value = '';
          if (skillVideoUrl) skillVideoUrl.value = '';
          if (skillVideoFile) skillVideoFile.value = '';
          renderSkills();
        }

        var file = skillVideoFile && skillVideoFile.files && skillVideoFile.files[0];
        if (file && API_BASE && API_TOKEN) {
          var formData = new FormData();
          formData.append('video', file);
          formData.append('token', API_TOKEN);
          fetch(API_BASE.replace(/\/$/, '') + '/api/upload/video', {
            method: 'POST',
            body: formData
          })
            .then(function (r) { return r.json(); })
            .then(function (data) {
              var url = data.url ? (data.url.indexOf('http') === 0 ? data.url : API_BASE.replace(/\/$/, '') + data.url) : '';
              addSkillWithVideoUrl(url || videoUrl);
            })
            .catch(function () {
              addSkillWithVideoUrl(videoUrl);
            });
        } else {
          addSkillWithVideoUrl(videoUrl);
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
