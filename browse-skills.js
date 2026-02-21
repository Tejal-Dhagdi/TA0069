/**
 * Browse skills: list all skills from other users, search/filter, request swap.
 */
(function () {
  'use strict';

  var auth = window.StableSkillSwapAuth;
  if (!auth) return;

  function init() {
    var user = auth.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html?redirect=browse-skills';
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

    var listEl = document.getElementById('skills-browse-list');
    var emptyEl = document.getElementById('browse-empty');
    var yourListEl = document.getElementById('skills-your-list');
    var yourEmptyEl = document.getElementById('your-skills-empty');
    var searchInput = document.getElementById('search-skills');
    var filterSelect = document.getElementById('filter-category');

    function escapeHtml(s) {
      if (!s) return '';
      var div = document.createElement('div');
      div.textContent = s;
      return div.innerHTML;
    }

    function renderYourSkills() {
      var fullUser = auth.getUserById(user.id);
      var mySkills = (fullUser && fullUser.skills) ? fullUser.skills : [];

      if (!yourListEl) return;

      yourListEl.innerHTML = '';

      if (yourEmptyEl) yourEmptyEl.hidden = mySkills.length > 0;

      if (mySkills.length === 0) return;

      mySkills.forEach(function (skill) {

        var card = document.createElement('div');

        card.className = 'skill-browse-card skill-browse-card-yours';

        var videoUrl = skill.videoUrl || skill.video_url || '';

        var videoHtml = videoUrl
          ? '<p class="skill-browse-video"><a href="' + escapeHtml(videoUrl) + '" target="_blank">Watch lecture</a></p>'
          : '';

        card.innerHTML =
          '<div class="skill-browse-header">' +
          '<span class="skill-browse-category">' + escapeHtml(skill.category || 'other') + '</span>' +
          '<h3 class="skill-browse-title">' + escapeHtml(skill.title) + '</h3>' +
          '</div>' +
          (skill.description ? '<p>' + escapeHtml(skill.description) + '</p>' : '') +
          videoHtml +
          '<p>Your skill</p>' +
          '<a href="profile.html" class="btn btn-outline btn-sm">Edit in profile</a>';

        yourListEl.appendChild(card);
      });
    }


    // ============================
    // ADD STATIC USERS HERE
    // ============================

    function buildSkillItems() {

      var profiles = auth.getAllPublicProfiles();

      var items = [];

      profiles.forEach(function (profile) {

        if (profile.id === user.id) return;

        (profile.skills || []).forEach(function (skill) {

          items.push({

            userId: profile.id,

            userName: profile.name,

            userEmail: profile.email,

            skillId: skill.id || skill.title,

            title: skill.title,

            category: skill.category || 'other',

            description: skill.description || '',

            videoUrl: skill.videoUrl || ''

          });

        });

      });


      // =====================
      // STATIC USERS
      // =====================

      items.push(

        {

          userId: "static1",

          userName: "Rahul Sharma",

          title: "Web Development",

          category: "tech",

          description: "Learn HTML, CSS, JS",

          videoUrl: ""

        },

        {

          userId: "static2",

          userName: "Priya Patel",

          title: "Graphic Design",

          category: "design",

          description: "Photoshop and Canva",

          videoUrl: ""

        },

        {

          userId: "static3",

          userName: "John Smith",

          title: "English Speaking",

          category: "language",

          description: "Fluent English training",

          videoUrl: ""

        }

      );


      return items;

    }


    function filterItems(items, search, category) {

      var q = (search || '').toLowerCase().trim();

      var cat = (category || '').toLowerCase().trim();

      return items.filter(function (item) {

        var matchSearch =

          !q ||

          item.title.toLowerCase().indexOf(q) >= 0 ||

          item.description.toLowerCase().indexOf(q) >= 0 ||

          item.userName.toLowerCase().indexOf(q) >= 0;

        var matchCat = !cat || item.category === cat;

        return matchSearch && matchCat;

      });

    }


    function render(items) {

      if (!listEl) return;

      listEl.innerHTML = '';

      if (items.length === 0) {

        listEl.hidden = true;

        if (emptyEl) emptyEl.hidden = false;

        return;

      }

      listEl.hidden = false;

      if (emptyEl) emptyEl.hidden = true;


      items.forEach(function (item) {

        var card = document.createElement('div');

        card.className = 'skill-browse-card';

        var requestUrl =

          'exchange.html?toUserId=' + item.userId +

          '&skillRequested=' + item.title +

          '&userName=' + item.userName;

        card.innerHTML =

          '<h3>' + escapeHtml(item.title) + '</h3>' +

          '<p>' + escapeHtml(item.description) + '</p>' +

          '<p>Offered by <strong>' + escapeHtml(item.userName) + '</strong></p>' +

          '<a href="' + requestUrl + '" class="btn btn-primary btn-sm">Request swap</a>';

        listEl.appendChild(card);

      });

    }


    function run() {

      var all = buildSkillItems();

      var search = searchInput ? searchInput.value : '';

      var category = filterSelect ? filterSelect.value : '';

      var filtered = filterItems(all, search, category);

      render(filtered);

    }


    renderYourSkills();

    if (searchInput) searchInput.addEventListener('input', run);

    if (filterSelect) filterSelect.addEventListener('change', run);

    run();

  }


  if (document.readyState === 'loading') {

    document.addEventListener('DOMContentLoaded', init);

  } else {

    init();

  }

})();