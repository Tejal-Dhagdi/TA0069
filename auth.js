/**
 * Client-side auth for Stable Skill Swap (demo only — no backend).
 * Users are stored in localStorage; session holds current user and skill coins.
 */
(function (global) {
  'use strict';

  var STORAGE_USERS = 'stable_skill_swap_users';
  var STORAGE_SESSION = 'stable_skill_swap_session';
  var DEFAULT_SKILL_COINS = 50; // starting balance for new users

  function getUsers() {
    try {
      var raw = localStorage.getItem(STORAGE_USERS);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem(STORAGE_USERS, JSON.stringify(users));
    } catch (e) {}
  }

  function getSession() {
    try {
      var raw = sessionStorage.getItem(STORAGE_SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setSession(user, skillCoins) {
    try {
      sessionStorage.setItem(STORAGE_SESSION, JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
        skillCoins: skillCoins != null ? skillCoins : (user.skillCoins != null ? user.skillCoins : DEFAULT_SKILL_COINS)
      }));
    } catch (e) {}
  }

  function clearSession() {
    try {
      sessionStorage.removeItem(STORAGE_SESSION);
    } catch (e) {}
  }

  function register(data) {
    var users = getUsers();
    var email = (data.email || '').toLowerCase().trim();
    if (!data.name || !email || !data.password) {
      return { success: false, message: 'Name, email and password are required.' };
    }
    if (users[email]) {
      return { success: false, message: 'An account with this email already exists.' };
    }
    var id = 'user_' + Date.now();
    var user = {
      id: id,
      name: data.name.trim(),
      email: email,
      password: data.password,
      skillCoins: DEFAULT_SKILL_COINS,
      skills: [],
      bio: ''
    };
    users[email] = user;
    saveUsers(users);
    setSession(user, user.skillCoins);
    return { success: true, user: user };
  }

  function login(email, password) {
    var users = getUsers();
    var key = (email || '').toLowerCase().trim();
    var user = users[key];
    if (!user || user.password !== password) {
      return { success: false, message: 'Invalid email or password.' };
    }
    setSession(user, user.skillCoins);
    return { success: true, user: user };
  }

  function logout() {
    clearSession();
  }

  function getCurrentUser() {
    return getSession();
  }

  function updateSkillCoins(amount) {
    var session = getSession();
    if (!session) return null;
    var users = getUsers();
    var u = users[session.email];
    var newBalance = (session.skillCoins || 0) + amount;
    if (newBalance < 0) return null;
    session.skillCoins = newBalance;
    if (u) {
      u.skillCoins = newBalance;
      saveUsers(users);
    }
    setSession(session, newBalance);
    return newBalance;
  }

  function getAllPublicProfiles() {
    var users = getUsers();
    return Object.keys(users).map(function (email) {
      var u = users[email];
      return {
        id: u.id,
        name: u.name,
        email: u.email,
        skills: u.skills || [],
        bio: u.bio || ''
      };
    });
  }

  function getUserById(id) {
    var users = getUsers();
    for (var email in users) {
      var u = users[email];
      if (u.id === id) {
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          skills: u.skills || [],
          bio: u.bio || ''
        };
      }
    }
    return null;
  }

  function updateProfile(userId, data) {
    var users = getUsers();
    for (var email in users) {
      if (users[email].id === userId) {
        var u = users[email];
        if (data.name != null) u.name = data.name;
        if (data.bio != null) u.bio = data.bio;
        if (data.skills != null) u.skills = data.skills;
        saveUsers(users);
        var session = getSession();
        if (session && session.id === userId) {
          session.name = u.name;
          session.bio = u.bio;
          setSession(session, session.skillCoins);
        }
        return u;
      }
    }
    return null;
  }

  global.StableSkillSwapAuth = {
    register: register,
    login: login,
    logout: logout,
    getCurrentUser: getCurrentUser,
    getSession: getSession,
    updateSkillCoins: updateSkillCoins,
    getAllPublicProfiles: getAllPublicProfiles,
    getUserById: getUserById,
    updateProfile: updateProfile
  };
})(typeof window !== 'undefined' ? window : this);
