// script.js: Main JS for Gym Management Website
// Dummy data for users, workouts, meals
const DUMMY_USERS = [
  {
    name: "John Doe",
    email: "user@gym.com",
    password: "user123",
    age: 25,
    role: "user",
    plan: "Pro",
    expiry: "2026-06-30",
    workout: [
      { title: "Push Ups", sets: 3, reps: 15, duration: "5 min" },
      { title: "Squats", sets: 4, reps: 12, duration: "7 min" },
      { title: "Plank", sets: 2, reps: 1, duration: "2 min" }
    ],
    meal: [
      { type: "Breakfast", items: "Oats, Banana, Eggs", calories: 350 },
      { type: "Lunch", items: "Chicken, Rice, Veggies", calories: 600 },
      { type: "Dinner", items: "Salad, Fish, Yogurt", calories: 400 }
    ],
    status: "active"
  },
  {
    name: "Jane Smith",
    email: "admin@gym.com",
    password: "admin123",
    age: 30,
    role: "admin",
    plan: "Premium",
    expiry: "2026-04-10",
    workout: [
      { title: "Burpees", sets: 3, reps: 12, duration: "6 min" },
      { title: "Lunges", sets: 4, reps: 10, duration: "8 min" },
      { title: "Sit Ups", sets: 3, reps: 20, duration: "5 min" }
    ],
    meal: [
      { type: "Breakfast", items: "Smoothie, Toast", calories: 300 },
      { type: "Lunch", items: "Turkey, Quinoa, Veggies", calories: 550 },
      { type: "Dinner", items: "Soup, Chicken, Rice", calories: 420 }
    ],
    status: "expired"
  }
];

// --- Utility Functions ---
function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || DUMMY_USERS;
}
function setUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("currentUser"));
}
function setCurrentUser(user) {
  localStorage.setItem("currentUser", JSON.stringify(user));
}
function logout() {
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}
function protectRoute(roles = ["user", "admin"]) {
  const user = getCurrentUser();
  if (!user || !roles.includes(user.role)) {
    window.location.href = "index.html";
  }
}
function updateUserInStorage(updatedUser) {
  let users = getUsers();
  users = users.map(u => u.email === updatedUser.email ? updatedUser : u);
  setUsers(users);
  setCurrentUser(updatedUser);
}

// --- Sidebar Navigation ---
function renderSidebar() {
  const user = getCurrentUser();
  if (!user) return;
  const sidebar = document.getElementById("sidebar");
  if (!sidebar) return;
  let nav = `<div class="logo">GYM</div><nav><ul>`;
  if (user.role === "user") {
    nav += `
      <li><a href="dashboard.html"><i class="fa-solid fa-house"></i> <span>Dashboard</span></a></li>
      <li><a href="workout.html"><i class="fa-solid fa-dumbbell"></i> <span>Workout</span></a></li>
      <li><a href="meal.html"><i class="fa-solid fa-utensils"></i> <span>Meal</span></a></li>
      <li><a href="membership.html"><i class="fa-solid fa-id-card"></i> <span>Membership</span></a></li>
      <li><a href="account.html"><i class="fa-solid fa-user"></i> <span>Account</span></a></li>
    `;
  } else if (user.role === "admin") {
    nav += `
      <li><a href="admin.html"><i class="fa-solid fa-gauge"></i> <span>Admin Dashboard</span></a></li>
      <li><a href="admin-members.html"><i class="fa-solid fa-users"></i> <span>Members</span></a></li>
      <li><a href="admin-renewals.html"><i class="fa-solid fa-hourglass-half"></i> <span>Renewals</span></a></li>
      <li><a href="account.html"><i class="fa-solid fa-user"></i> <span>Account</span></a></li>
    `;
  }
  nav += `</ul></nav><button class="logout-btn" onclick="logout()"><i class="fa-solid fa-right-from-bracket"></i> <span>Logout</span></button>`;
  sidebar.innerHTML = nav;
  // Highlight active link
  const links = sidebar.querySelectorAll('a');
  links.forEach(link => {
    if (window.location.pathname.endsWith(link.getAttribute('href'))) {
      link.classList.add('active');
    }
  });
}

// --- Login Page ---
if (window.location.pathname.endsWith("index.html") || window.location.pathname === "/" || window.location.pathname === "") {
  document.addEventListener("DOMContentLoaded", () => {
    if (getCurrentUser()) {
      // Already logged in
      const user = getCurrentUser();
      if (user.role === "admin") window.location.href = "admin.html";
      else window.location.href = "dashboard.html";
      return;
    }
    // Save dummy users to localStorage if not present
    if (!localStorage.getItem("users")) setUsers(DUMMY_USERS);
    const form = document.getElementById("loginForm");
    form.addEventListener("submit", function(e) {
      e.preventDefault();
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      const users = getUsers();
      const user = users.find(u => u.email === email && u.password === password);
      const errorDiv = document.getElementById("loginError");
      if (!user) {
        errorDiv.textContent = "Invalid email or password.";
        return;
      }
      setCurrentUser(user);
      errorDiv.textContent = "";
      if (user.role === "admin") window.location.href = "admin.html";
      else window.location.href = "dashboard.html";
    });
  });
}

// --- Dashboard Page ---
if (window.location.pathname.endsWith("dashboard.html")) {
  protectRoute(["user"]);
  document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    const user = getCurrentUser();
    document.getElementById("welcomeMsg").textContent = `Welcome, ${user.name}!`;
  });
}

// --- Workout Page ---
if (window.location.pathname.endsWith("workout.html")) {
  protectRoute(["user"]);
  document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    const user = getCurrentUser();
    const workoutList = document.getElementById("workoutList");
    let completed = JSON.parse(localStorage.getItem("workoutCompleted") || '{}');
    if (!completed[user.email]) completed[user.email] = [];
    user.workout.forEach((ex, idx) => {
      const isDone = completed[user.email].includes(idx);
      const card = document.createElement("div");
      card.className = "exercise-card";
      card.innerHTML = `
        <div class="exercise-info">
          <div class="exercise-title">${ex.title}</div>
          <div class="exercise-details">${ex.sets} sets x ${ex.reps} reps &bull; ${ex.duration}</div>
        </div>
        <button class="complete-btn${isDone ? ' completed' : ''}" ${isDone ? 'disabled' : ''}>${isDone ? 'Completed' : 'Mark as Done'}</button>
      `;
      card.querySelector(".complete-btn").onclick = function() {
        if (!completed[user.email].includes(idx)) {
          completed[user.email].push(idx);
          localStorage.setItem("workoutCompleted", JSON.stringify(completed));
          this.textContent = "Completed";
          this.classList.add("completed");
          this.disabled = true;
        }
      };
      workoutList.appendChild(card);
    });
  });
}

// --- Meal Page ---
if (window.location.pathname.endsWith("meal.html")) {
  protectRoute(["user"]);
  document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    const user = getCurrentUser();
    const mealCards = document.getElementById("mealCards");
    user.meal.forEach(meal => {
      const card = document.createElement("div");
      card.className = "meal-card";
      card.innerHTML = `
        <h4>${meal.type}</h4>
        <div>${meal.items}</div>
        <div class="calories">${meal.calories} kcal</div>
      `;
      mealCards.appendChild(card);
    });
  });
}

// --- Membership Page ---
if (window.location.pathname.endsWith("membership.html")) {
  protectRoute(["user"]);
  document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    const user = getCurrentUser();
    const info = document.getElementById("membershipInfo");
    info.innerHTML = `
      <div class="plan">${user.plan} Plan</div>
      <div class="expiry">Expiry: ${user.expiry}</div>
      <div>Status: <span style="color:${user.status === 'active' ? 'var(--success)' : 'var(--danger)'}">${user.status}</span></div>
      <button class="renew-btn">Renew Membership</button>
    `;
    info.querySelector(".renew-btn").onclick = function() {
      user.expiry = "2026-12-31";
      user.status = "active";
      updateUserInStorage(user);
      info.innerHTML = `<div class="plan">${user.plan} Plan</div><div class="expiry">Expiry: ${user.expiry}</div><div>Status: <span style='color:var(--success)'>active</span></div><div class='success-msg'>Membership renewed!</div>`;
    };
  });
}

// --- Account Page ---
if (window.location.pathname.endsWith("account.html")) {
  protectRoute(["user", "admin"]);
  document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    const user = getCurrentUser();
    document.getElementById("accName").value = user.name;
    document.getElementById("accEmail").value = user.email;
    document.getElementById("accAge").value = user.age;
    document.getElementById("accEmail").disabled = true;
    const form = document.getElementById("accountForm");
    form.addEventListener("submit", function(e) {
      e.preventDefault();
      user.name = document.getElementById("accName").value.trim();
      user.age = parseInt(document.getElementById("accAge").value);
      updateUserInStorage(user);
      document.getElementById("accountMsg").textContent = "Profile updated!";
    });
  });
}

// --- Admin Dashboard ---
if (window.location.pathname.endsWith("admin.html")) {
  protectRoute(["admin"]);
  document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    const users = getUsers();
    document.getElementById("totalMembers").textContent = users.length;
    document.getElementById("activeMembers").textContent = users.filter(u => u.status === "active").length;
    document.getElementById("pendingRenewals").textContent = users.filter(u => u.status !== "active").length;
  });
}

// --- Admin Members Page ---
if (window.location.pathname.endsWith("admin-members.html")) {
  protectRoute(["admin"]);
  document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    const users = getUsers();
    const tbody = document.getElementById("membersTableBody");
    users.forEach((u, idx) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.plan}</td>
        <td>${u.status}</td>
        <td><button class="delete-btn">Delete</button></td>
      `;
      tr.querySelector(".delete-btn").onclick = function() {
        if (confirm("Delete this member?")) {
          let updated = getUsers().filter(user => user.email !== u.email);
          setUsers(updated);
          tr.remove();
        }
      };
      tbody.appendChild(tr);
    });
  });
}

// --- Admin Renewals Page ---
if (window.location.pathname.endsWith("admin-renewals.html")) {
  protectRoute(["admin"]);
  document.addEventListener("DOMContentLoaded", () => {
    renderSidebar();
    const users = getUsers();
    const tbody = document.getElementById("renewalsTableBody");
    users.filter(u => u.status !== "active").forEach(u => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.plan}</td>
        <td>${u.status}</td>
        <td><button class="approve-btn">Approve</button></td>
      `;
      tr.querySelector(".approve-btn").onclick = function() {
        u.status = "active";
        u.expiry = "2026-12-31";
        updateUserInStorage(u);
        tr.querySelector("td:nth-child(4)").textContent = "active";
        tr.querySelector(".approve-btn").disabled = true;
        tr.querySelector(".approve-btn").textContent = "Approved";
      };
      tbody.appendChild(tr);
    });
  });
}

// --- End of script.js ---
