(function(){

"use strict";


// =============================
// AUTH
// =============================

var auth = StableSkillSwapAuth;

var user = auth.getCurrentUser();

if(!user){

window.location="login.html";

return;

}


// =====================================================
// NORMAL REQUEST SYSTEM
// =====================================================

var KEY = "stable_skill_swap_requests";

function getRequests(){

var data = localStorage.getItem(KEY);

return data ? JSON.parse(data) : [];

}

function saveRequests(data){

localStorage.setItem(KEY, JSON.stringify(data));

}


// DISPLAY NORMAL REQUESTS

function displayRequests(){

var sentList = document.getElementById("requests-sent");

var receivedList = document.getElementById("requests-received");

var sentEmpty = document.getElementById("sent-empty");

var receivedEmpty = document.getElementById("received-empty");


if(!sentList || !receivedList) return;


sentList.innerHTML = "";

receivedList.innerHTML = "";


var requests = getRequests();

var sentCount = 0;

var receivedCount = 0;


requests.forEach(function(r){


// SENT


if(r.from == user.id){

sentCount++;

var li = document.createElement("li");

li.innerHTML =

"<strong>"+r.skill+"</strong><br>"+

"Offered: "+r.offer+"<br>"+

"Status: "+r.status;

sentList.appendChild(li);

}


// RECEIVED


if(r.to == user.id){

receivedCount++;

var li = document.createElement("li");


var buttons="";


if(r.status=="pending"){

buttons=

"<br>"+

"<button onclick='accept("+r.id+")'>Accept</button>"+

"<button onclick='reject("+r.id+")'>Reject</button>";

}


li.innerHTML=

"<strong>"+r.skill+"</strong><br>"+

"Offered: "+r.offer+"<br>"+

"Status: "+r.status+

buttons;


receivedList.appendChild(li);

}


});


if(sentEmpty)

sentEmpty.style.display = sentCount ? "none" : "block";


if(receivedEmpty)

receivedEmpty.style.display = receivedCount ? "none" : "block";

}


// SEND NORMAL REQUEST

var form = document.getElementById("request-form");

if(form){

form.addEventListener("submit",function(e){

e.preventDefault();


var params = new URLSearchParams(window.location.search);


var skill = document.getElementById("request-to").value;

var offer = document.getElementById("request-offer").value;

var message = document.getElementById("request-message").value;

var toUser = params.get("toUserId");


if(!skill){

alert("Select skill from browse");

return;

}


var requests = getRequests();


requests.push({

id: Date.now(),

from: user.id,

to: toUser,

skill: skill,

offer: offer,

message: message,

status: "pending"

});


saveRequests(requests);

displayRequests();

form.reset();

});

}


// ACCEPT NORMAL

window.accept = function(id){

var requests = getRequests();

requests.forEach(function(r){

if(r.id==id){

r.status="accepted";

auth.updateSkillCoins(10);

}

});

saveRequests(requests);

displayRequests();

};


// REJECT NORMAL

window.reject = function(id){

var requests = getRequests();

requests.forEach(function(r){

if(r.id==id){

r.status="rejected";

}

});

saveRequests(requests);

displayRequests();

};



// =====================================================
// EMAIL REQUEST SYSTEM
// =====================================================


var EMAIL_KEY = "stable_skill_swap_email_requests";


function getEmailRequests(){

var data = localStorage.getItem(EMAIL_KEY);

return data ? JSON.parse(data) : [];

}


function saveEmailRequests(data){

localStorage.setItem(

EMAIL_KEY,

JSON.stringify(data)

);

}


// SEND EMAIL REQUEST


var emailForm = document.getElementById("email-request-form");


if(emailForm){

emailForm.addEventListener("submit",function(e){

e.preventDefault();


var receiverEmail =

document.getElementById("receiver-email").value;


var skill =

document.getElementById("your-skill").value;


var msg =

document.getElementById("request-msg").value;


var requests = getEmailRequests();


requests.push({

id: Date.now(),

fromEmail: user.email,

toEmail: receiverEmail,

skill: skill,

message: msg,

status: "pending"

});


saveEmailRequests(requests);


alert("Email request sent");


displayEmailRequests();

emailForm.reset();

});

}


// DISPLAY EMAIL REQUESTS


function displayEmailRequests(){

var list = document.getElementById("email-requests-received");

var empty = document.getElementById("no-email-requests");


if(!list) return;


list.innerHTML="";


var count=0;


getEmailRequests().forEach(function(r){


if(r.toEmail === user.email){


count++;


var li = document.createElement("li");
li.className = "request-item";


var buttons="";


if(r.status=="pending"){

buttons=

"<br>"+

"<button class='btn btn-outline' onclick='acceptEmail("+r.id+")'>Accept</button> "+

"<button class='btn btn-ghost' onclick='rejectEmail("+r.id+")'>Reject</button>";

}


li.innerHTML=

"<strong>From:</strong> "+r.fromEmail+

"<br><strong>Skill:</strong> "+r.skill+

"<br>Status: "+r.status+

buttons;


list.appendChild(li);


}


});


if(empty)

empty.style.display = count ? "none" : "block";

}


// ACCEPT EMAIL


window.acceptEmail=function(id){

var requests = getEmailRequests();

requests.forEach(function(r){

if(r.id==id){

r.status="accepted";

auth.updateSkillCoins(10);

}

});

saveEmailRequests(requests);

displayEmailRequests();

};


// REJECT EMAIL


window.rejectEmail=function(id){

var requests = getEmailRequests();

requests.forEach(function(r){

if(r.id==id){

r.status="rejected";

}

});

saveEmailRequests(requests);

displayEmailRequests();

};


// LOAD BOTH

displayRequests();

displayEmailRequests();


})();