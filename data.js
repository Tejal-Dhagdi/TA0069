/**
 * Skills and swap requests data (client-side demo).
 */
(function (global) {
  'use strict';

  var STORAGE_REQUESTS = 'stable_skill_swap_requests';

  function getRequests() {
    try {
      var raw = localStorage.getItem(STORAGE_REQUESTS);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveRequests(requests) {
    try {
      localStorage.setItem(STORAGE_REQUESTS, JSON.stringify(requests));
    } catch (e) {}
  }

  function addRequest(fromUserId, fromUserName, toUserId, skillRequested, skillOffered, message) {
    var requests = getRequests();
    var id = 'req_' + Date.now();
    requests.push({
      id: id,
      fromUserId: fromUserId,
      fromUserName: fromUserName,
      toUserId: toUserId,
      skillRequested: skillRequested,
      skillOffered: skillOffered,
      message: message || '',
      status: 'pending',
      createdAt: Date.now()
    });
    saveRequests(requests);
    return id;
  }

  function getRequestsByUser(userId) {
    var requests = getRequests();
    return {
      sent: requests.filter(function (r) { return r.fromUserId === userId; }),
      received: requests.filter(function (r) { return r.toUserId === userId; })
    };
  }

  function updateRequestStatus(requestId, status) {
    var requests = getRequests();
    for (var i = 0; i < requests.length; i++) {
      if (requests[i].id === requestId) {
        requests[i].status = status;
        saveRequests(requests);
        return requests[i];
      }
    }
    return null;
  }

  global.StableSkillSwapData = {
    getRequests: getRequests,
    addRequest: addRequest,
    getRequestsByUser: getRequestsByUser,
    updateRequestStatus: updateRequestStatus
  };
})(typeof window !== 'undefined' ? window : this);
