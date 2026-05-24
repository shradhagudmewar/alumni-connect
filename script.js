// Backend API URL
// When opening via http://localhost:5000 (backend serves the frontend),
// this relative URL will correctly point to the same server.
const API_URL = '/api';

let currentUserRole = 'student';

// Show message
function showMessage(message, type = 'success') {
  const existing = document.querySelector('.custom-toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'custom-toast';
  toast.style.cssText = `
    position: fixed; top: 90px; right: 20px; padding: 1rem 1.5rem;
    background: ${type === 'success' ? '#10b981' : '#ef4444'};
    color: white; border-radius: 8px; box-shadow: 0 10px 25px rgba(0,0,0,0.3);
    z-index: 999999; font-size: 0.95rem; font-weight: 500; animation: slideIn 0.3s ease;
  `;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

if (!document.getElementById('toast-animations')) {
  const style = document.createElement('style');
  style.id = 'toast-animations';
  style.textContent = `
    @keyframes slideIn { from { transform: translateX(400px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @keyframes slideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(400px); opacity: 0; } }
  `;
  document.head.appendChild(style);
}

// Check auth
function checkAuth() {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('alumniConnectUser');
  
  if (token && userStr) {
    try {
      const user = JSON.parse(userStr);
      updateNavForLoggedInUser(user);
      return true;
    } catch (e) {
      localStorage.removeItem('token');
      localStorage.removeItem('alumniConnectUser');
    }
  }
  return false;
}

function getDashboardLink(role) {
  if (role === 'admin') return 'admin-dashboard.html';
  if (role === 'alumni') return 'alumni-dashboard.html';
  return 'student-dashboard.html';
}

function updateNavForLoggedInUser(user) {
  const navActions = document.querySelector('.nav-actions');
  if (navActions) {
    const dashboardUrl = getDashboardLink(user.role);
    navActions.innerHTML = `
      <a href="${dashboardUrl}" class="btn btn-ghost" style="font-size: 0.88rem;">My Dashboard</a>
      <div style="display: flex; align-items: center; gap: 0.5rem; padding: 0.55rem 1.1rem; background: #eff6ff; border-radius: 999px;">
        <span style="font-size: 0.88rem; font-weight: 500; color: #1f2937;">${user.fullName}</span>
        <span style="font-size: 0.75rem; color: #6b7280;">(${user.role})</span>
      </div>
      <button class="btn btn-ghost" onclick="handleLogout()">Logout</button>
    `;
  }
}

function handleLogout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('token');
    localStorage.removeItem('alumniConnectUser');
    showMessage('Logged out successfully!');
    setTimeout(() => location.reload(), 1200);
  }
}

// Auth modal
function setupAuthModal() {
  const modal = document.getElementById("auth-modal");
  if (!modal) return;

  const backdrop = modal.querySelector(".auth-backdrop");
  const closeBtn = modal.querySelector(".auth-close");
  const tabs = modal.querySelectorAll("[data-auth-tab]");
  const authButtons = document.querySelectorAll(".auth-btn");
  const roleButtons = modal.querySelectorAll(".auth-role");
  const switchSignInBtn = modal.querySelector(".auth-switch-signin");

  window.openModal = (mode) => {
    modal.classList.add("auth-open");
    switchMode(mode);
  };

  window.closeModal = () => {
    modal.classList.remove("auth-open");
  };


  function switchMode(mode) {
    tabs.forEach((tab) => {
      tab.classList.toggle("auth-tab-active", tab.dataset.authTab === mode);
    });
    
    const signinPanel = modal.querySelector('[data-auth-panel="signin"]');
    const signupPanel = modal.querySelector('[data-auth-panel="signup"]');
    
    if (mode === 'signin') {
      if (signinPanel) signinPanel.classList.remove('hidden');
      if (signupPanel) signupPanel.classList.add('hidden');
    } else {
      if (signinPanel) signinPanel.classList.add('hidden');
      if (signupPanel) signupPanel.classList.remove('hidden');
    }
  }

  authButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      openModal(btn.dataset.auth || "signin");
    });
  });

  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      e.preventDefault();
      switchMode(tab.dataset.authTab);
    });
  });

  roleButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      roleButtons.forEach((b) => b.classList.remove("auth-role-active"));
      btn.classList.add("auth-role-active");
      currentUserRole = btn.dataset.role || "student";

      const yearLabel = modal.querySelector("#yearLabel");
      const studentYearSelect = modal.querySelector("#studentYearSelect");
      const alumniYearSelect = modal.querySelector("#alumniYearSelect");

      if (yearLabel && studentYearSelect && alumniYearSelect) {
        if (currentUserRole === "alumni") {
          yearLabel.childNodes[0].nodeValue = "Graduation Year ";
          studentYearSelect.style.display = "none";
          alumniYearSelect.style.display = "block";
        } else {
          yearLabel.childNodes[0].nodeValue = "Year ";
          studentYearSelect.style.display = "block";
          alumniYearSelect.style.display = "none";
        }
      }
    });
  });

  if (switchSignInBtn) {
    switchSignInBtn.addEventListener("click", (e) => {
      e.preventDefault();
      switchMode("signin");
    });
  }

  if (backdrop) backdrop.addEventListener("click", closeModal);
  if (closeBtn) closeBtn.addEventListener("click", closeModal);

  const signinPanel = modal.querySelector('[data-auth-panel="signin"]');
  if (signinPanel) {
    const signinButton = signinPanel.querySelector('button.btn-primary');
    if (signinButton) {
      signinButton.addEventListener('click', (e) => {
        e.preventDefault();
        handleSignIn(signinPanel);
      });
    }
  }

  const signupPanel = modal.querySelector('[data-auth-panel="signup"]');
  if (signupPanel) {
    const signupButton = signupPanel.querySelector('button.btn-primary');
    if (signupButton) {
      signupButton.addEventListener('click', (e) => {
        e.preventDefault();
        handleSignUp(signupPanel, closeModal);
      });
    }
  }
}

// Sign In
async function handleSignIn(panel) {
  const inputs = panel.querySelectorAll('input');
  const email = inputs[0]?.value.trim();
  const password = inputs[1]?.value;

  if (!email || !password) {
    showMessage('Please fill in all fields', 'error');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    const data = await response.json();

    if (data.success) {
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('alumniConnectUser', JSON.stringify(data.data.user));
      showMessage(`Welcome back, ${data.data.user.fullName}!`);
      setTimeout(() => location.reload(), 1500);
    } else {
      showMessage(data.message || 'Invalid credentials', 'error');
    }
  } catch (error) {
    showMessage('Network error. Check if backend is running.', 'error');
  }
}

// Sign Up
async function handleSignUp(panel, closeModal) {
  const inputs = panel.querySelectorAll('input');
  const selects = panel.querySelectorAll('select');
  
  const fullName = inputs[0]?.value.trim();
  const email = inputs[1]?.value.trim();
  const phone = inputs[2]?.value.trim();
  const department = selects[0]?.value;
  const password = inputs[3]?.value;
  const confirmPassword = inputs[4]?.value;

  let year = '';
  if (currentUserRole === 'student') {
    year = document.getElementById('studentYearSelect')?.value || '';
  } else if (currentUserRole === 'alumni') {
    year = document.getElementById('alumniYearSelect')?.value || '';
  }

  if (!fullName || !email || !phone || !department || !password) {
    showMessage('Please fill all fields', 'error');
    return;
  }

  if (password.length < 6) {
    showMessage('Password must be at least 6 characters', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showMessage('Passwords do not match', 'error');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName,
        email,
        password,
        phone,
        department,
        year: year || 'Not specified',
        role: currentUserRole,
        graduationYear: currentUserRole === 'alumni' ? year : undefined
      })
    });

    const data = await response.json();

    if (data.success) {
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('alumniConnectUser', JSON.stringify(data.data.user));
      showMessage(`Welcome, ${fullName}!`);
      setTimeout(() => {
        closeModal();
        location.reload();
      }, 1500);
    } else {
      showMessage(data.message || 'Registration failed', 'error');
    }
  } catch (error) {
    showMessage('Network error. Check if backend is running.', 'error');
  }
}

// Fetch mentors
async function fetchMentorsFromBackend(filters = {}) {
  try {
    let url = `${API_URL}/users?role=alumni`;
    
    if (filters.department) url += `&department=${encodeURIComponent(filters.department)}`;
    if (filters.batch) url += `&batch=${filters.batch}`;
    if (filters.company) url += `&company=${encodeURIComponent(filters.company)}`;

    const response = await fetch(url);
    const data = await response.json();

    return data.success ? data.data : [];
  } catch (error) {
    console.error('Error fetching mentors:', error);
    return [];
  }
}

function initials(fullName) {
  return fullName.split(" ").map((n) => n[0]).join("").toUpperCase();
}

function renderMentors(list) {
  const container = document.getElementById("mentor-list");
  const noResults = document.getElementById("no-results");

  if (!container) return;

  container.innerHTML = "";

  if (!list.length) {
    if (noResults) noResults.classList.remove("hidden");
    return;
  }

  if (noResults) noResults.classList.add("hidden");

  list.forEach((mentor) => {
    const card = document.createElement("article");
    card.className = "mentor-card";

    const tags = mentor.skills || ['MITAOE Alumni'];
    const company = mentor.currentCompany || 'Not specified';
    const designation = mentor.designation || '';
    const location = mentor.location || 'India';
    const graduationYear = mentor.graduationYear || mentor.year || 'N/A';
    const bio = mentor.bio || `${designation} at ${company}`;

    card.innerHTML = `
      <div class="mentor-header">
        <div class="mentor-avatar">${initials(mentor.fullName)}</div>
        <div>
          <div class="mentor-name">${mentor.fullName}</div>
          <div class="mentor-meta">${mentor.department} • Batch ${graduationYear}</div>
          <div class="mentor-meta">${company} • ${location}</div>
        </div>
      </div>
      <p class="mentor-tagline">${bio}</p>
      <div class="mentor-tags">
        ${tags.slice(0, 3).map((t) => `<span class="tag">${t}</span>`).join("")}
      </div>
      <div class="mentor-footer">
        <span>Available for mentorship</span>
        <button class="btn btn-primary" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;" onclick="openMentorshipModal('${mentor._id || mentor.id}', '${mentor.fullName.replace(/'/g, "\\'")}', '${company.replace(/'/g, "\\'")}')">Request Mentorship</button>
      </div>

    `;

    container.appendChild(card);
  });
}

async function applyFilters() {
  const filters = {
    department: document.getElementById("interest")?.value || '',
    batch: document.getElementById("batch")?.value || '',
    company: document.getElementById("company")?.value.trim() || ''
  };

  const mentors = await fetchMentorsFromBackend(filters);
  renderMentors(mentors);
}

// Mentorship Modal Logic
function openMentorshipModal(alumniId, name, company) {
  const token = localStorage.getItem('token');
  if (!token) {
    showMessage('Please sign in to send mentorship requests', 'error');
    if (window.openModal) window.openModal('signin');
    return;
  }

  const modal = document.getElementById('mentorship-modal');
  if (!modal) return;

  const idInput = document.getElementById('mentorship-alumni-id');
  const nameEl = document.getElementById('mentorship-name');
  const metaEl = document.getElementById('mentorship-meta');
  const avatarEl = document.getElementById('mentorship-avatar');

  if (idInput) idInput.value = alumniId;
  if (nameEl) nameEl.innerText = name;
  if (metaEl) metaEl.innerText = company;
  if (avatarEl) avatarEl.innerText = (name || '?')[0].toUpperCase();

  modal.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

function closeMentorshipModal() {
  const modal = document.getElementById('mentorship-modal');
  if (modal) modal.style.display = 'none';
  document.body.style.overflow = '';
}

// Setup mentorship form listener
function setupMentorshipForm() {
    const form = document.getElementById('mentorship-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const alumniId = document.getElementById('mentorship-alumni-id')?.value;
        const topic = document.getElementById('mentorship-topic')?.value;
        const message = document.getElementById('mentorship-message')?.value.trim();
        const token = localStorage.getItem('token');

        if (!alumniId || !token) {
            showMessage('Session expired or invalid. Please sign in again.', 'error');
            return;
        }

        try {
            const res = await fetch(`${API_URL}/mentorship/request`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ alumniId, topic, message })
            });

            const data = await res.json();

            if (data.success) {
                showMessage('Mentorship request sent successfully!');
                closeMentorshipModal();
                form.reset();
            } else {
                showMessage(data.message || 'Failed to send request', 'error');
            }
        } catch (err) {
            console.error('Mentorship request catch:', err);
            showMessage('Network error. Please try again.', 'error');
        }
    });
}


// Contact form handler (Contact page)
async function setupContactForm() {
  const contactForm = document.getElementById('contact-main-form');
  if (!contactForm) return;

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = contactForm.querySelector('input[type="text"]')?.value.trim();
    const email = contactForm.querySelector('input[type="email"]')?.value.trim();
    const phone = contactForm.querySelector('input[type="tel"]')?.value.trim();
    const department = document.getElementById('contact-department')?.value || '';
    const status = document.getElementById('contact-status')?.value || '';
    const message = document.getElementById('contact-message')?.value.trim();

    if (!name || !email || !message) {
      showMessage('Please fill in name, email and message', 'error');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          phone,
          department,
          status,
          message,
        }),
      });

      const data = await res.json();

      if (data.success) {
        showMessage('Message sent successfully!');
        contactForm.reset();
      } else {
        showMessage(data.message || 'Could not send message', 'error');
      }
    } catch (err) {
      console.error('Contact form error:', err);
      showMessage('Network error while sending message', 'error');
    }
  });
}

// Gallery modal (enlarge alumni photos)
function setupGalleryModal() {
  const modal = document.getElementById('gallery-modal');
  if (!modal) return;

  const imageEl = document.getElementById('gallery-modal-image');
  const titleEl = document.getElementById('gallery-modal-title');
  const subtitleEl = document.getElementById('gallery-modal-subtitle');
  const closeBtn = modal.querySelector('.gallery-modal-close');
  const backdrop = modal.querySelector('.gallery-modal-backdrop');

  function openForCard(card) {
    const img = card.querySelector('img');
    const title = card.querySelector('.gallery-caption strong');
    const subtitle = card.querySelector('.gallery-caption span');

    if (img && imageEl) {
      imageEl.src = img.src;
      imageEl.alt = img.alt || '';
    }
    if (titleEl && title) titleEl.textContent = title.textContent;
    if (subtitleEl && subtitle) subtitleEl.textContent = subtitle.textContent;

    modal.classList.add('open');
  }

  function closeModal() {
    modal.classList.remove('open');
  }

  const grid = document.getElementById('galleryGrid');
  (grid || document).addEventListener('click', (e) => {
    const card = e.target.closest('[data-gallery-item]');
    if (card) openForCard(card);
  });

  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });
}

// Simple admin dashboard loader
async function loadAdminDashboard() {
  const usersBody = document.getElementById('admin-users-body');
  const messagesBody = document.getElementById('admin-messages-body');

  if (!usersBody && !messagesBody) return; // not on admin page

  try {
    // Load users
    if (usersBody) {
      const resUsers = await fetch(`${API_URL}/users`);
      const dataUsers = await resUsers.json();
      const users = dataUsers.success ? dataUsers.data : [];

      usersBody.innerHTML = '';
      users.forEach((u) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${u.fullName}</td>
          <td>${u.email}</td>
          <td>${u.role}</td>
          <td>${u.department || ''}</td>
          <td>${u.graduationYear || u.year || ''}</td>
          <td>${u.currentCompany || ''}</td>
        `;
        usersBody.appendChild(tr);
      });
    }

    // Load messages
    if (messagesBody) {
      const resMsgs = await fetch(`${API_URL}/messages`);
      const dataMsgs = await resMsgs.json();
      const msgs = dataMsgs.success ? dataMsgs.data : [];

      messagesBody.innerHTML = '';
      msgs.forEach((m) => {
        const tr = document.createElement('tr');
        const created = m.createdAt
          ? new Date(m.createdAt).toLocaleString()
          : '';
        tr.innerHTML = `
          <td>${m.name}</td>
          <td>${m.email}</td>
          <td>${m.phone || ''}</td>
          <td>${m.department || ''}</td>
          <td>${m.status || ''}</td>
          <td>${m.message}</td>
          <td>${created}</td>
        `;
        messagesBody.appendChild(tr);
      });
    }
  } catch (err) {
    console.error('Admin dashboard load error:', err);
    showMessage('Failed to load admin data', 'error');
  }
}

// Initialize on page load
document.addEventListener("DOMContentLoaded", async () => {
  console.log('🚀 Alumni Connect Frontend Started');
  console.log('📡 Backend:', API_URL);
  
  checkAuth();

  const yearSpan = document.getElementById("year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  const form = document.getElementById("mentor-search-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      applyFilters();
    });
  }

  if (document.getElementById("mentor-list")) {
    const mentors = await fetchMentorsFromBackend();
    renderMentors(mentors);
  }

  // Hero buttons → dashboards
  const studentSpaceBtn = document.getElementById("btn-student-space");
  if (studentSpaceBtn) {
    studentSpaceBtn.addEventListener("click", () => {
      window.location.href = "student-dashboard.html";
    });
  }
  const alumniSpaceBtn = document.getElementById("btn-alumni-space");
  if (alumniSpaceBtn) {
    alumniSpaceBtn.addEventListener("click", () => {
      window.location.href = "alumni-dashboard.html";
    });
  }

  await setupContactForm();
  setupGalleryModal();
  await loadAdminDashboard();

  // Homepage Messages section: send message + switch conversation
  const chatBox = document.getElementById("chatBox");
  const msgInput = document.getElementById("msgInput");
  const sendMsgBtn = document.getElementById("sendMsgBtn");
  const chatHeader = document.getElementById("chatHeader");
  if (chatBox && msgInput) {
    function sendMsg() {
      const text = msgInput.value.trim();
      if (!text) return;
      chatBox.insertAdjacentHTML(
        "beforeend",
        `<div class="msg student">${text.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</div>`
      );
      msgInput.value = "";
      chatBox.scrollTop = chatBox.scrollHeight;
    }
    if (sendMsgBtn) sendMsgBtn.addEventListener("click", sendMsg);
    msgInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sendMsg();
      }
    });
    document.querySelectorAll(".conversations .user").forEach((el) => {
      el.addEventListener("click", () => {
        document.querySelectorAll(".conversations .user").forEach((u) => u.classList.remove("active"));
        el.classList.add("active");
        const name = el.getAttribute("data-chat-user") || el.textContent.split(" (")[0];
        if (chatHeader) chatHeader.textContent = name;
        chatBox.innerHTML =
          name === "Neha Kulkarni"
            ? '<div class="msg alumni">Hi! I need help with placements.</div><div class="msg student">Sure, which companies are you targeting?</div>'
            : '<div class="msg student">Hello sir, can you guide me?</div><div class="msg alumni">Sure, tell me your interests.</div>';
        chatBox.scrollTop = chatBox.scrollHeight;
      });
    });
  }

  setupAuthModal();

  // Events Page Initialization
  if (document.getElementById("eventsGrid")) {
    const userStr = localStorage.getItem('alumniConnectUser');
    const user = userStr ? JSON.parse(userStr) : null;
    if (user && user.role === 'admin') {
      const adminSection = document.getElementById("adminSection");
      if (adminSection) adminSection.style.display = "block";
    }
    renderEvents();
  }
});

/* --- EVENTS LOGIC --- */
let events = [];


async function renderEvents(filter = "All") {
  const grid = document.getElementById("eventsGrid");
  const noEventsEl = document.getElementById("noEvents");
  if (!grid) return;

  try {
    const response = await fetch(`${API_URL}/events${filter !== 'All' ? `?category=${filter}` : ''}`);
    const data = await response.json();
    
    if (!data.success) {
      console.error('Error fetching events:', data.message);
      return;
    }
    
    events = data.data;

    grid.innerHTML = "";
    if (events.length === 0) {
      if (noEventsEl) noEventsEl.classList.remove("hidden");
    } else {
      if (noEventsEl) noEventsEl.classList.add("hidden");
    }

    events.forEach((e, i) => {
      grid.innerHTML += `
        <div class="event-card" onclick="openEvent(${i})">
          <div class="event-card-header">
             <div class="event-card-icon">${e.icon || '📢'}</div>
             <div class="event-card-content">
               <div class="event-category-badge">${e.category}</div>
               <h4>${e.title}</h4>
             </div>
          </div>
          <div class="event-card-meta">
            <div class="event-meta-item">📅 ${e.date} • ${e.time}</div>
            <div class="event-meta-item">📍 ${e.location}</div>
            <div class="event-meta-item">👤 ${e.speaker}</div>
          </div>
          <p class="event-card-desc">${e.desc}</p>
        </div>`;
    });
  } catch (error) {
    console.error('Network error fetching events:', error);
  }
}


function filterEvents(category) {
  // Update active tab
  const tabs = document.querySelectorAll(".category-tag");
  tabs.forEach(tab => {
    const tabText = tab.innerText.toLowerCase();
    const catText = category.toLowerCase();
    tab.classList.toggle("active", tabText.includes(catText) || (category === 'All' && tabText === 'all'));
  });

  renderEvents(category);
}

async function addEvent() {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('alumniConnectUser');
  const user = userStr ? JSON.parse(userStr) : null;
  
  if (!user || user.role !== 'admin' || !token) {
    showMessage("Only Admin can add events.", "error");
    return;
  }

  const title = document.getElementById("eTitle").value.trim();
  const icon = document.getElementById("eIcon").value.trim() || "📢";
  const date = document.getElementById("eDate").value;
  const time = document.getElementById("eTime").value;
  const category = document.getElementById("eCategory").value;
  const location = document.getElementById("eLocation").value.trim();
  const speaker = document.getElementById("eSpeaker").value.trim();
  const desc = document.getElementById("eDesc").value.trim();

  if (!title || !date || !time || !category || !location || !speaker || !desc) {
    showMessage("Please fill all required fields.", "error");
    return;
  }

  try {
    const response = await fetch(`${API_URL}/events`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ icon, title, category, date, time, location, speaker, desc })
    });

    const data = await response.json();

    if (data.success) {
      showMessage("Event added successfully!");
      // Clear inputs
      document.getElementById("eTitle").value = "";
      document.getElementById("eIcon").value = "";
      document.getElementById("eDate").value = "";
      document.getElementById("eTime").value = "";
      document.getElementById("eCategory").value = "";
      document.getElementById("eLocation").value = "";
      document.getElementById("eSpeaker").value = "";
      document.getElementById("eDesc").value = "";
      
      renderEvents();
    } else {
      showMessage(data.message || "Failed to add event.", "error");
    }
  } catch (error) {
    console.error('Error adding event:', error);
    showMessage("Network error while adding event.", "error");
  }
}


function openEvent(i) {
  const e = events[i];
  const modal = document.getElementById("eventModal");
  if (!modal) return;

  document.getElementById("mIcon").innerText = e.icon;
  document.getElementById("mTitle").innerText = e.title;
  document.getElementById("mCategory").innerText = e.category;
  document.getElementById("mDate").innerText = e.date + " " + e.time;
  document.getElementById("mLocation").innerText = e.location;
  document.getElementById("mSpeaker").innerText = e.speaker;
  document.getElementById("mDesc").innerText = e.desc;

  const regBtn = document.getElementById("btnRegister");
  if (regBtn) {
    const userStr = localStorage.getItem('alumniConnectUser');
    const user = userStr ? JSON.parse(userStr) : null;
    const isRegistered = user && e.registrations && e.registrations.includes(user._id || user.id);

    if (isRegistered) {
      regBtn.innerText = "Registered ✓";
      regBtn.style.background = "#059669";
      regBtn.disabled = true;
    } else {
      regBtn.innerText = "Register Now";
      regBtn.style.background = ""; // Original from CSS
      regBtn.disabled = false;
      regBtn.onclick = () => registerEvent(e._id || e.id);
    }
  }

  modal.classList.add("show");
  document.body.style.overflow = "hidden"; // Prevent scroll
}

async function registerEvent(eventId) {
  const token = localStorage.getItem('token');
  if (!token) {
    showMessage("Please sign in to register for events.", "error");
    // Optionally open sign in modal
    if (typeof window.openModal === 'function') window.openModal('signin');
    return;
  }


  try {
    const response = await fetch(`${API_URL}/events/${eventId}/register`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    const data = await response.json();

    if (data.success) {
      showMessage(data.message);
      // Change button text or state if needed
      const regBtn = document.getElementById("btnRegister");
      if (regBtn) {
        regBtn.innerText = "Registered ✓";
        regBtn.style.background = "#059669"; // Green
        regBtn.disabled = true;
      }
    } else {
      showMessage(data.message || "Registration failed", "error");
    }
  } catch (error) {
    console.error('Registration error:', error);
    showMessage("Network error. Please check if backend is running.", "error");
  }
}


function closeEvent() {
  const modal = document.getElementById("eventModal");
  if (modal) modal.classList.remove("show");
  document.body.style.overflow = "auto";
}

/**
 * Setup Contact Form Submission
 */
function setupContactForm() {
    const contactForm = document.getElementById('contact-main-form');
    if (!contactForm) return;

    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        // Get form data
        const formData = {
            name: contactForm.querySelector('input[type="text"]').value,
            email: contactForm.querySelector('input[type="email"]').value,
            phone: contactForm.querySelector('input[type="tel"]').value,
            department: document.getElementById('contact-department').value,
            status: document.getElementById('contact-status').value,
            message: document.getElementById('contact-message').value
        };

        const submitBtn = contactForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        
        try {
            submitBtn.textContent = 'Sending...';
            submitBtn.disabled = true;

            const response = await fetch(`${API_URL}/contact`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const res = await response.json();
            
            if (res.success) {
                showMessage('Thank you! Your message has been sent successfully.', 'success');
                contactForm.reset();
            } else {
                throw new Error(res.message || 'Failed to send message');
            }
        } catch (err) {
            console.error('Contact error:', err);
            showMessage(err.message || 'Something went wrong. Please try again.', 'error');
        } finally {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
        }
    });
}

window.addEvent = addEvent;

window.openEvent = openEvent;
window.closeEvent = closeEvent;
window.filterEvents = filterEvents;
window.registerEvent = registerEvent;
window.openMentorshipModal = openMentorshipModal;
window.closeMentorshipModal = closeMentorshipModal;

document.addEventListener('DOMContentLoaded', () => {
  setupAuthModal();
  setupNavScroll();
  applyUser();
  setupYearAuto();
  setupFilters();
  setupContactForm();
  setupGalleryModal();
  setupMentorshipForm();
});