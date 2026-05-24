// Shared dashboard script for student / alumni / admin
// Now supports backend API integration

const API_URL = '/api';

// Get auth token
function getAuthToken() {
  return localStorage.getItem('token');
}

// API helper
async function apiCall(endpoint, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }
    return data;
  } catch (error) {
    console.error('API call error:', error);
    throw error;
  }
}

const DASHBOARD_TYPES = {
  STUDENT: 'student',
  ALUMNI: 'alumni',
  ADMIN: 'admin',
};

// ---------- Helpers ----------

function showToast({ title, message, type = 'success' }) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `
    <div class="toast__icon">${type === 'success' ? '✅' : '⚠️'}</div>
    <div class="toast__body">
      <div class="toast__title">${title}</div>
      <div class="toast__meta">${message}</div>
    </div>
  `;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
}

function initials(name) {
  return (name || '?')
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0]?.toUpperCase())
    .join('')
    .slice(0, 2);
}

function formatDate(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatTime(dateStr) {
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Apply logged-in user info to dashboard chrome (avatar, welcome text)
function applyDashboardUser(type) {
  const userStr = localStorage.getItem('alumniConnectUser');
  if (!userStr) return;
  let user;
  try {
    user = JSON.parse(userStr);
  } catch {
    return;
  }
  if (!user || !user.fullName) return;

  const avatarEl = document.querySelector('[data-dashboard-avatar]');
  if (avatarEl) {
    avatarEl.textContent = initials(user.fullName);
  }

  const nameEl = document.querySelector('[data-dashboard-user-name]');
  if (nameEl) {
    nameEl.textContent = user.fullName;
  }

  const roleEl = document.querySelector('[data-dashboard-user-role]');
  if (roleEl) {
    const roleLabel =
      user.role === 'admin'
        ? 'Admin'
        : user.role === 'alumni'
        ? 'Alumni'
        : 'Student';
    roleEl.textContent = user.department
      ? `${user.department} • ${roleLabel}`
      : roleLabel;
  }

  const titleEl = document.querySelector('[data-dashboard-main-title]');
  const subtitleEl = document.querySelector('[data-dashboard-main-subtitle]');
  const firstName = user.fullName.split(' ')[0] || user.fullName;

  if (titleEl) {
    if (type === DASHBOARD_TYPES.STUDENT) {
      titleEl.textContent = `Welcome back, ${firstName} 👋`;
    } else if (type === DASHBOARD_TYPES.ALUMNI) {
      titleEl.textContent = `Good to see you, ${firstName} ✨`;
    } else if (type === DASHBOARD_TYPES.ADMIN) {
      titleEl.textContent = `Welcome, ${firstName}`;
    }
  }

  if (subtitleEl && type === DASHBOARD_TYPES.ADMIN) {
    subtitleEl.textContent = 'Monitor and configure the Alumni Connect platform.';
  }
}

// ---------- Mock data ----------

const mockStudentData = {
  overview: {
    connections: 4,
    sessions: 3,
    events: 2,
    opportunities: 5,
  },
  recentActivity: [
    {
      type: 'connection',
      actor: 'Amey Patil',
      text: 'accepted your mentorship request.',
      time: '2h ago',
    },
    {
      type: 'resource',
      actor: 'Placement Cell',
      text: 'shared a DSA interview sheet.',
      time: '4h ago',
    },
    {
      type: 'event',
      actor: 'Alumni Relations',
      text: 'published an event: Fintech Careers 101.',
      time: 'Yesterday',
    },
  ],
  mentors: [
    {
      id: 1,
      name: 'Amey Patil',
      department: 'Computer Engineering',
      company: 'Juspay',
      role: 'Backend Engineer',
      skills: ['Java', 'System Design', 'DSA'],
      location: 'Bengaluru',
      capacity: '3 mentee slots left',
    },
    {
      id: 2,
      name: 'BARC Scientist',
      department: 'Mechanical Engineering',
      company: 'BARC',
      role: 'Scientist',
      skills: ['Research', 'Nuclear', 'GATE Prep'],
      location: 'Mumbai',
      capacity: 'Group mentoring available',
    },
    {
      id: 3,
      name: 'Chemical Dept Director',
      department: 'Chemical Engineering',
      company: 'Process Corp',
      role: 'Director',
      skills: ['Process Design', 'Plant Ops'],
      location: 'Pune',
      capacity: '1:1 sessions on weekends',
    },
  ],
  connections: [
    {
      mentorId: 1,
      lastSpoke: '2026-01-21T17:00:00',
      nextSession: '2026-01-28T19:00:00',
    },
    {
      mentorId: 3,
      lastSpoke: '2026-01-15T15:00:00',
      nextSession: null,
    },
  ],
  events: [
    {
      id: 1,
      title: 'Fintech Careers 101',
      date: '2026-02-12T17:30:00',
      location: 'Online',
      status: 'registered',
    },
    {
      id: 2,
      title: 'Higher Studies in EU',
      date: '2026-02-20T18:00:00',
      location: 'Auditorium A-201',
      status: 'available',
    },
  ],
  resources: [
    {
      title: 'SDE Resume Template',
      type: 'Resume',
      size: '120 KB',
    },
    {
      title: 'DSA 180 Sheet',
      type: 'Coding Practice',
      size: '540 KB',
    },
    {
      title: 'Behavioral Interview Guide',
      type: 'Interview',
      size: '320 KB',
    },
  ],
};

const mockAlumniData = {
  overview: {
    mentees: 6,
    completedSessions: 24,
    pendingRequests: 3,
    referrals: 4,
  },
  pendingRequests: [
    {
      id: 1,
      name: 'Riya Sharma',
      year: 'TY Computer',
      reason: 'Looking for guidance on backend internships and roadmap.',
      sent: '2h ago',
    },
    {
      id: 2,
      name: 'Aditya Verma',
      year: 'BTech Mechanical',
      reason: 'Interested in research roles at BARC, needs clarity.',
      sent: '6h ago',
    },
  ],
  sessions: [
    {
      id: 1,
      title: '1:1 Resume Review',
      mentee: 'Riya Sharma',
      date: '2026-02-11T18:00:00',
      mode: 'Online',
    },
    {
      id: 2,
      title: 'Group: System Design Basics',
      mentee: 'Group (8 students)',
      date: '2026-02-15T19:30:00',
      mode: 'Online',
    },
  ],
  mentees: [
    {
      name: 'Riya Sharma',
      program: 'TY Computer',
      progress: 65,
      lastSession: '2026-01-20',
    },
    {
      name: 'Aditya Verma',
      program: 'BTech Mechanical',
      progress: 40,
      lastSession: '2026-01-18',
    },
    {
      name: 'Sakshi Nair',
      program: 'TY IT',
      progress: 80,
      lastSession: '2026-01-10',
    },
  ],
  opportunities: [
    {
      id: 1,
      title: 'SDE Intern',
      company: 'Juspay',
      location: 'Bengaluru',
      skills: ['Java', 'DSA', 'System Design basics'],
      deadline: '2026-02-28',
      applications: 18,
    },
  ],
  impact: {
    hours: 36,
    placements: 5,
    avgRating: 4.7,
  },
};

const mockAdminData = {
  analytics: {
    students: 220,
    alumni: 75,
    admins: 3,
    connections: 140,
    events: 18,
    successStories: 24,
  },
  users: [
    {
      id: 1,
      name: 'Riya Sharma',
      role: 'student',
      department: 'Computer',
      year: 'TY',
    },
    {
      id: 2,
      name: 'Amey Patil',
      role: 'alumni',
      department: 'Computer',
      year: '2018',
    },
    {
      id: 3,
      name: 'Chemical Dept Director',
      role: 'alumni',
      department: 'Chemical',
      year: '2010',
    },
  ],
  pendingAlumni: [
    {
      id: 101,
      name: 'Rahul Mehta',
      email: 'rahul.mehta@example.com',
      batch: '2017',
      department: 'IT',
      company: 'Google',
    },
  ],
  events: [
    {
      id: 1,
      title: 'Fintech Careers 101',
      date: '2026-02-12',
      registrations: 60,
      status: 'Scheduled',
    },
    {
      id: 2,
      title: 'Alumni Meet 2026',
      date: '2026-03-22',
      registrations: 120,
      status: 'Draft',
    },
  ],
  opportunities: [
    {
      id: 1,
      title: 'SDE Intern',
      company: 'Juspay',
      status: 'Pending Approval',
    },
    {
      id: 2,
      title: 'Process Engineer',
      company: 'Process Corp',
      status: 'Approved',
    },
  ],
};

// ---------- Navigation ----------

function setupSidebarNavigation() {
  const items = document.querySelectorAll('[data-nav-target]');
  const sections = document.querySelectorAll('[data-section]');

  items.forEach((item) => {
    item.addEventListener('click', () => {
      const target = item.getAttribute('data-nav-target');
      items.forEach((i) => i.classList.remove('sidebar__item--active'));
      item.classList.add('sidebar__item--active');

      sections.forEach((section) => {
        const id = section.getAttribute('data-section');
        section.classList.toggle('section--hidden', id !== target);
      });
    });
  });
}

// ---------- Student dashboard ----------

function renderStudentOverview() {
  const cards = document.querySelectorAll('[data-student-stat]');
  cards.forEach((card) => {
    const key = card.getAttribute('data-student-stat');
    card.querySelector('[data-value]').textContent =
      mockStudentData.overview[key] ?? '--';
  });

  const feed = document.getElementById('student-activity-feed');
  if (!feed) return;
  feed.innerHTML = '';
  mockStudentData.recentActivity.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'timeline__item';
    li.innerHTML = `
      <div class="timeline__title"><strong>${item.actor}</strong> ${item.text}</div>
      <div class="timeline__meta">${item.time}</div>
    `;
    feed.appendChild(li);
  });
}

function renderStudentMentors(list = []) {
  const container = document.getElementById('student-mentor-results');
  const empty = document.getElementById('student-mentor-empty');
  if (!container) return;

  container.innerHTML = '';
  if (!list.length) {
    if (empty) empty.classList.remove('section--hidden');
    return;
  }
  if (empty) empty.classList.add('section--hidden');

  list.forEach((m) => {
    const card = document.createElement('article');
    card.className = 'card card--soft';
    const initialsName = m.fullName.split(' ').map(n => n[0]).join('').toUpperCase();
    const skillsList = m.skills || ['Guidance', 'Career'];
    
    card.innerHTML = `
      <div style="display:flex;align-items:center;gap:0.65rem;">
        <div class="avatar avatar--small" style="background:#4f46e5;color:white;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:0.75rem;">${initialsName}</div>
        <div>
          <div style="font-size:0.86rem;font-weight:500;">${m.fullName}</div>
          <div style="font-size:0.74rem;color:var(--text-soft);">${m.department || ''} • ${m.currentCompany || 'Alumni'}</div>
        </div>
      </div>
      <div style="font-size:0.74rem;color:var(--text-muted);margin-top:0.35rem;">
        ${m.graduationYear || m.year || ''} • India
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:0.25rem;margin-top:0.4rem;">
        ${skillsList.slice(0, 3).map(s => `<span class="pill" style="font-size:0.68rem;padding-inline:0.5rem;">${s}</span>`).join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:0.55rem;font-size:0.73rem;color:var(--text-soft);">
        <span>Available for mentorship</span>
        <button class="btn btn--primary btn-icon" onclick="openMentorshipModal('${m._id || m.id}', '${m.fullName.replace(/'/g, "\\'")}', '${(m.currentCompany || 'Alumni').replace(/'/g, "\\'")}')">
          <span>🤝</span><span>Request</span>
        </button>
      </div>
    `;
    container.appendChild(card);
  });
}


function setupStudentMentorSearch() {
  const form = document.getElementById('student-mentor-search');
  if (!form) return;
  const dept = form.querySelector('[name="department"]');
  const company = form.querySelector('[name="company"]');
  const skills = form.querySelector('[name="skills"]');

  const performSearch = async () => {
    const deptVal = dept?.value || '';
    const companyVal = company?.value || '';

    try {
      let url = '/users?role=alumni';
      if (deptVal) url += `&department=${encodeURIComponent(deptVal)}`;
      if (companyVal) url += `&currentCompany=${encodeURIComponent(companyVal)}`;

      const res = await apiCall(url);
      renderStudentMentors(res.data || []);
    } catch (error) {
      console.error('Search failed:', error);
    }
  };


  form.addEventListener('submit', (e) => {
    e.preventDefault();
    performSearch();
  });
}

function loadStudentRequests() {
  const container = document.getElementById('student-requests-body');
  if (!container) return;

  apiCall('/mentorship/requests')
    .then((res) => {
      const requests = res.data || [];
      container.innerHTML = '';

      if (!requests.length) {
        container.innerHTML = '<tr><td colspan="4" class="table__empty">No requests sent yet.</td></tr>';
        return;
      }

      requests.forEach((r) => {
        const alumni = r.alumni || {};
        const tr = document.createElement('tr');
        // Status mapping to human readable and styles
        let statusText = r.status.replace('_', ' ').toUpperCase();
        let pillClass = '';
        if (r.status === 'accepted') pillClass = 'pill--success';
        if (r.status.includes('rejected')) pillClass = 'pill--danger';

        tr.innerHTML = `
          <td>
            <div style="font-weight:500;">${alumni.fullName || 'Unknown Alumni'}</div>
            <div style="font-size:0.7rem;color:var(--text-soft);">${alumni.currentCompany || ''}</div>
          </td>
          <td><span class="pill">${r.topic}</span></td>
          <td><div style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${r.message || ''}">${r.message || '-'}</div></td>
          <td><span class="pill ${pillClass}">${statusText}</span></td>
        `;
        container.appendChild(tr);
      });
    })
    .catch((err) => {
      console.error('Error loading student requests:', err);
      if (container) container.innerHTML = '<tr><td colspan="4" class="table__empty">Error loading requests.</td></tr>';
    });
}


function renderStudentConnections() {
  const container = document.getElementById('student-connections');
  if (!container) return;

  apiCall('/mentorship/requests')
    .then((res) => {
      const connections = (res.data || []).filter((r) => r.status === 'accepted');
      container.innerHTML = '';

      if (!connections.length) {
        container.innerHTML =
          '<div class="empty-state"><div class="empty-state__icon">🤝</div><div>No active connections yet. Start by requesting a mentor.</div></div>';
        return;
      }

      connections.forEach((conn) => {
        const mentor = conn.alumni || {};
        const card = document.createElement('article');
        card.className = 'card card--soft';
        const initialsName = mentor.fullName ? mentor.fullName.split(' ').map(n => n[0]).join('').toUpperCase() : '??';

        card.innerHTML = `
          <div style="display:flex;align-items:center;gap:0.55rem;margin-bottom:0.3rem;">
            <div class="avatar avatar--small" style="background:#4f46e5;color:white;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:0.7rem;">${initialsName}</div>
            <div>
              <div style="font-size:0.84rem;font-weight:500;">${mentor.fullName || 'Alumni'}</div>
              <div style="font-size:0.72rem;color:var(--text-soft);">${mentor.currentCompany || ''}</div>
            </div>
          </div>
          <div style="font-size:0.7rem;color:var(--text-soft);margin-bottom:0.5rem;">
            Topic: ${conn.topic}
          </div>
          <div style="display:flex;gap:0.4rem;">
            <button class="btn btn--ghost btn-icon" style="flex:1;font-size:0.7rem;" onclick="openChatWith('${mentor._id}')">
              <span>💬</span><span>Message</span>
            </button>
            <button class="btn btn--primary btn-icon" style="flex:1;font-size:0.7rem;" onclick="showToast({title:'Schedule Info', message:'Scheduling feature is coming soon!'})">
              <span>📅</span><span>Schedule</span>
            </button>
          </div>
        `;
        container.appendChild(card);
      });
    })
    .catch((err) => {
      console.error('Error fetching connections:', err);
    });
}

// Helper to open chat from connection card
function openChatWith(userId) {
    // Navigate to messages tab and start conversation
    const items = document.querySelectorAll('[data-nav-target]');
    const sections = document.querySelectorAll('[data-section]');
    
    items.forEach(i => i.classList.remove('sidebar__item--active'));
    sections.forEach(s => s.classList.add('section--hidden'));
    
    const msgNav = document.querySelector('[data-nav-target="messages"]');
    const msgSection = document.querySelector('[data-section="messages"]');
    
    if (msgNav) msgNav.classList.add('sidebar__item--active');
    if (msgSection) msgSection.classList.remove('section--hidden');
    
    // In a real app, this would also select the conversation
    showToast({ title: 'Chat opened', message: 'You can now message your mentor.' });
}


async function renderStudentEvents() {
  const list = document.getElementById('student-events');
  if (!list) return;
  list.innerHTML = `
    <div style="display: flex; justify-content: center; padding: 2rem;">
      <div class="loader"></div>
    </div>
  `;

  try {
    const data = await apiCall('/events');
    const items = data.success ? data.data : [];
    
    list.innerHTML = '';
    
    if (!items.length) {
      list.innerHTML =
        '<li class="timeline__item"><div class="timeline__meta">No upcoming events.</div></li>';
      return;
    }

    items.sort((a, b) => new Date(a.date) - new Date(b.date));

    items.forEach((ev) => {
      const li = document.createElement('li');
      li.className = 'timeline__item';
      li.innerHTML = `
        <div class="timeline__title">
          <span style="margin-right: 0.5rem;">${ev.icon || '📢'}</span>
          ${ev.title}
        </div>
        <div class="timeline__meta">
          📅 ${ev.date} • ${ev.time} • 📍 ${ev.location}
        </div>
        <div class="timeline__meta" style="margin-top: 0.2rem; color: var(--text-soft);">
          👤 Speaker: ${ev.speaker}
        </div>
        <p style="font-size: 0.74rem; color: var(--text-muted); margin-top: 0.35rem;">
          ${ev.desc}
        </p>
        <div style="margin-top:0.35rem;display:flex;gap:0.35rem;font-size:0.72rem;">
          <span class="pill pill--success">Upcoming</span>
          <a href="events.html" class="btn btn--subtle" style="text-decoration: none;">View Details</a>
        </div>
      `;
      list.appendChild(li);
    });
  } catch (error) {
    list.innerHTML = '<li class="timeline__item"><div class="timeline__meta">Failed to load events.</div></li>';
  }
}

async function renderAlumniEvents() {
  const list = document.getElementById('alumni-events');
  if (!list) return;
  
  list.innerHTML = '';

  try {
    const data = await apiCall('/events');
    const items = data.success ? data.data : [];
    
    if (!items.length) {
      list.innerHTML =
        '<li class="timeline__item"><div class="timeline__meta">No upcoming events.</div></li>';
      return;
    }

    items.sort((a, b) => new Date(a.date) - new Date(b.date));

    items.forEach((ev) => {
      const li = document.createElement('li');
      li.className = 'timeline__item';
      li.innerHTML = `
        <div class="timeline__title">
          <span style="margin-right: 0.5rem;">${ev.icon || '📢'}</span>
          ${ev.title}
        </div>
        <div class="timeline__meta">
          📅 ${ev.date} • ${ev.time} • 📍 ${ev.location}
        </div>
        <p style="font-size: 0.74rem; color: var(--text-muted); margin-top: 0.35rem;">
          ${ev.desc}
        </p>
        <div style="margin-top:0.35rem;display:flex;gap:0.35rem;font-size:0.72rem;">
          <span class="pill">${ev.category}</span>
          <a href="events.html" class="btn btn--subtle" style="text-decoration: none;">View Page</a>
        </div>
      `;
      list.appendChild(li);
    });
  } catch (error) {
    list.innerHTML = '<li class="timeline__item"><div class="timeline__meta">Failed to load events.</div></li>';
  }
}


async function renderStudentResources() {
  const grid = document.getElementById('student-resources');
  if (!grid) return;
  
  grid.innerHTML = `
    <div style="display: flex; justify-content: center; padding: 2rem; grid-column: span 3;">
      <div class="loader"></div>
    </div>
  `;

  try {
    const res = await apiCall('/resources');
    const dbResources = res.data || [];
    
    grid.innerHTML = '';
    
    const allResources = [...dbResources];
    
    // Add mock resources as defaults if database has no entries
    if (allResources.length === 0) {
      mockStudentData.resources.forEach(r => {
        allResources.push({
          title: r.title,
          type: r.type,
          size: r.size,
          url: '#'
        });
      });
    }

    allResources.forEach((r) => {
      const card = document.createElement('article');
      card.className = 'card card--soft';
      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-size:0.84rem;font-weight:500;">${r.title}</div>
            <div style="font-size:0.72rem;color:var(--text-soft);">${r.type}</div>
            ${r.addedBy ? `<div style="font-size:0.65rem;color:var(--accent-blue);margin-top:0.2rem;">By: ${r.addedBy.fullName} (${r.addedBy.role})</div>` : ''}
          </div>
          <span class="pill" style="font-size:0.68rem;">${r.size}</span>
        </div>
        <a href="${r.url || '#'}" target="_blank" class="btn btn--ghost btn-icon" style="margin-top:0.45rem;text-decoration:none;display:inline-flex;align-items:center;gap:0.3rem;">
          <span>⬇</span><span>Download / View</span>
        </a>
      `;
      grid.appendChild(card);
    });
  } catch (error) {
    console.error('Failed to load student resources:', error);
    grid.innerHTML = '';
    mockStudentData.resources.forEach((r) => {
      const card = document.createElement('article');
      card.className = 'card card--soft';
      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <div>
            <div style="font-size:0.84rem;font-weight:500;">${r.title}</div>
            <div style="font-size:0.72rem;color:var(--text-soft);">${r.type}</div>
          </div>
          <span class="pill" style="font-size:0.68rem;">${r.size}</span>
        </div>
        <button class="btn btn--ghost btn-icon" style="margin-top:0.45rem;">
          <span>⬇</span><span>Download</span>
        </button>
      `;
      grid.appendChild(card);
    });
  }
}

function initAlumniResources() {
  const form = document.getElementById('alumni-resource-form');
  const tableBody = document.getElementById('alumni-resources-body');
  if (!form && !tableBody) return;

  const loadAlumniResources = async () => {
    if (!tableBody) return;
    try {
      const res = await apiCall('/resources');
      const resources = res.data || [];
      
      const userStr = localStorage.getItem('alumniConnectUser');
      const currentUser = userStr ? JSON.parse(userStr) : null;
      const currentUserId = currentUser?._id || currentUser?.id;
      
      tableBody.innerHTML = '';
      
      if (!resources.length) {
        tableBody.innerHTML = '<tr><td colspan="4" class="table__empty">No resources uploaded yet.</td></tr>';
        return;
      }

      resources.forEach((r) => {
        const isOwner = r.addedBy && (r.addedBy._id?.toString() === currentUserId || r.addedBy.toString() === currentUserId);
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><div style="font-weight:500;">${r.title}</div></td>
          <td><span class="pill">${r.type}</span></td>
          <td>${r.size}</td>
          <td>
            ${isOwner ? `<button class="btn btn--subtle" style="font-size:0.65rem;color:var(--accent-red);" data-resource-delete="${r._id}">Delete</button>` : `<span style="font-size:0.7rem;color:var(--text-soft);">Shared by ${r.addedBy?.fullName || 'Alumni'}</span>`}
          </td>
        `;
        tableBody.appendChild(tr);
      });

      tableBody.querySelectorAll('[data-resource-delete]').forEach(btn => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-resource-delete');
          if (confirm('Are you sure you want to delete this resource?')) {
            try {
              await apiCall(`/resources/${id}`, { method: 'DELETE' });
              showToast({ title: 'Resource deleted', message: 'Resource has been removed successfully.' });
              loadAlumniResources();
            } catch (error) {
              showToast({ title: 'Error', message: error.message, type: 'error' });
            }
          }
        });
      });

    } catch (error) {
      console.error('Failed to load alumni resources:', error);
      tableBody.innerHTML = '<tr><td colspan="4" class="table__empty">Error loading resources.</td></tr>';
    }
  };

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      
      const title = document.getElementById('resource-title').value.trim();
      const type = document.getElementById('resource-type').value;
      const size = document.getElementById('resource-size').value.trim() || 'Link';
      const url = document.getElementById('resource-url').value.trim();

      try {
        await apiCall('/resources', {
          method: 'POST',
          body: JSON.stringify({ title, type, size, url })
        });
        showToast({ title: 'Resource added', message: 'Your resource has been shared with students.' });
        form.reset();
        loadAlumniResources();
      } catch (error) {
        showToast({ title: 'Error', message: error.message, type: 'error' });
      }
    });
  }

  loadAlumniResources();
}

function setupStudentProfileForm() {
  const form = document.getElementById('student-profile-form');
  if (!form) return;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    showToast({
      title: 'Profile saved',
      message: 'Your student profile has been updated (mock only).',
    });
  });
}

function initStudentDashboard() {
  const userStr = localStorage.getItem('alumniConnectUser');
  if (!userStr) {
    window.location.href = 'auth.html';
    return;
  }
  try {
    const user = JSON.parse(userStr);
    if (user.role !== 'student') {
      window.location.href = 'auth.html';
      return;
    }
  } catch (e) {
    window.location.href = 'auth.html';
    return;
  }

  applyDashboardUser(DASHBOARD_TYPES.STUDENT);
  renderStudentOverview();
  renderStudentMentors();
  setupStudentMentorSearch();
  renderStudentConnections();
  renderStudentEvents();
  renderStudentResources();
  setupStudentProfileForm();
  loadStudentRequests();
  initMessaging();
}

// ---------- Alumni dashboard ----------

function initAlumniDashboard() {
  const userStr = localStorage.getItem('alumniConnectUser');
  if (!userStr) {
    window.location.href = 'auth.html';
    return;
  }
  try {
    const user = JSON.parse(userStr);
    if (user.role !== 'alumni') {
      window.location.href = 'auth.html';
      return;
    }
  } catch (e) {
    window.location.href = 'auth.html';
    return;
  }

  applyDashboardUser(DASHBOARD_TYPES.ALUMNI);
  const overviewMap = {
    mentees: 'alumni-stat-mentees',
    completedSessions: 'alumni-stat-sessions',
    pendingRequests: 'alumni-stat-pending',
    referrals: 'alumni-stat-referrals',
  };
  Object.entries(overviewMap).forEach(([key, id]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = mockAlumniData.overview[key] ?? '--';
  });
  
  renderAlumniEvents();
  initMessaging();
  initAlumniResources();


  const requestsBody = document.getElementById('alumni-requests-body');
  const requestBadge = document.getElementById('alumni-request-badge');

  const loadAlumniRequests = async () => {
    if (!requestsBody) return;
    try {
      const res = await apiCall('/mentorship/requests');
      const requests = res.data || [];
      const pendingCount = requests.filter(r => r.status === 'pending_alumni').length;

      if (requestBadge) {
          requestBadge.textContent = pendingCount;
          requestBadge.style.display = pendingCount > 0 ? 'inline-block' : 'none';
      }

      requestsBody.innerHTML = '';
      if (!requests.length) {
        requestsBody.innerHTML = '<tr><td colspan="5" class="table__empty">No mentorship requests found yet.</td></tr>';
        return;
      }

      requests.forEach((r) => {
        const student = r.student || {};
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>
            <div style="font-weight:500;">${student.fullName || 'Unknown Student'}</div>
            <div style="font-size:0.7rem;color:var(--text-soft);">${student.department || ''} • ${student.year || student.graduationYear || ''}</div>
          </td>
          <td><span class="pill">${r.topic}</span></td>
          <td><div style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${r.message || ''}">${r.message || 'No message'}</div></td>
          <td style="font-size:0.7rem;color:var(--text-soft);">${formatDate(r.createdAt)}</td>
          <td>
            ${r.status === 'pending_alumni' ? `
              <div style="display:flex;gap:0.3rem;">
                <button class="btn btn--ghost" style="font-size:0.65rem;" data-req-action="${r._id}" data-action-type="accepted">Accept</button>
                <button class="btn btn--subtle" style="font-size:0.65rem;" data-req-action="${r._id}" data-action-type="rejected">Decline</button>
              </div>
            ` : `<span class="pill pill--${r.status === 'accepted' ? 'success' : 'danger'}">${r.status.toUpperCase().replace('_', ' ')}</span>`}
          </td>
        `;

        requestsBody.appendChild(tr);
      });

      requestsBody.querySelectorAll('[data-req-action]').forEach(btn => {
        btn.addEventListener('click', async () => {
           const id = btn.getAttribute('data-req-action');
           const status = btn.getAttribute('data-action-type');
           try {
             await apiCall(`/mentorship/requests/${id}`, {
               method: 'PATCH',
               body: JSON.stringify({ status })
             });
             showToast({ title: 'Request ' + status, message: `Status updated successfully.` });
             loadAlumniRequests();
           } catch (error) {
             showToast({ title: 'Error', message: error.message, type: 'error' });
           }
        });
      });

    } catch (error) {
      console.error('Failed to load requests:', error);
      requestsBody.innerHTML = '<tr><td colspan="5" class="table__empty">Error loading requests.</td></tr>';
    }
  };

  loadAlumniRequests();


  const sessionList = document.getElementById('alumni-sessions');
  if (sessionList) {
    sessionList.innerHTML = '';
    if (!mockAlumniData.sessions.length) {
      sessionList.innerHTML =
        '<li class="timeline__item"><div class="timeline__meta">No upcoming sessions.</div></li>';
    } else {
      mockAlumniData.sessions.forEach((s) => {
        const li = document.createElement('li');
        li.className = 'timeline__item';
        li.innerHTML = `
          <div class="timeline__title">${s.title}</div>
          <div class="timeline__meta">${formatDate(s.date)} • ${formatTime(
          s.date
        )} • ${s.mode}</div>
          <div style="margin-top:0.3rem;display:flex;align-items:center;gap:0.35rem;font-size:0.72rem;">
            <span class="pill">With ${s.mentee}</span>
            <button class="btn btn--subtle" data-session-reschedule="${s.id}">Reschedule</button>
          </div>
        `;
        sessionList.appendChild(li);
      });
      sessionList.querySelectorAll('[data-session-reschedule]').forEach((btn) =>
        btn.addEventListener('click', () =>
          showToast({
            title: 'Reschedule',
            message: 'A rescheduling dialog would appear here in a real app.',
          })
        )
      );
    }
  }

  const menteesGrid = document.getElementById('alumni-mentees');
  if (menteesGrid) {
    menteesGrid.innerHTML = '';
    mockAlumniData.mentees.forEach((m) => {
      const card = document.createElement('article');
      card.className = 'card card--soft';
      card.innerHTML = `
        <div style="display:flex;align-items:center;gap:0.55rem;">
          <div class="avatar avatar--small">${initials(m.name)}</div>
          <div>
            <div style="font-size:0.84rem;font-weight:500;">${m.name}</div>
            <div style="font-size:0.72rem;color:var(--text-soft);">${m.program}</div>
          </div>
        </div>
        <div style="margin-top:0.5rem;">
          <div style="display:flex;justify-content:space-between;font-size:0.72rem;">
            <span style="color:var(--text-soft);">Progress</span>
            <span>${m.progress}%</span>
          </div>
          <div class="progress-bar" style="margin-top:0.25rem;">
            <div class="progress-bar__fill" style="--value:${m.progress}%;"></div>
          </div>
        </div>
        <div style="margin-top:0.4rem;font-size:0.72rem;color:var(--text-soft);">
          Last session: ${formatDate(m.lastSession)}
        </div>
      `;
      menteesGrid.appendChild(card);
    });
  }

  const oppList = document.getElementById('alumni-opportunities');
  if (oppList) {
    oppList.innerHTML = '';
    mockAlumniData.opportunities.forEach((o) => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${o.title}</td>
        <td>${o.company}</td>
        <td>${o.location}</td>
        <td>${o.skills.join(', ')}</td>
        <td>${formatDate(o.deadline)}</td>
        <td>${o.applications}</td>
      `;
      oppList.appendChild(row);
    });
  }

  const impactHours = document.getElementById('alumni-impact-hours');
  const impactPlacements = document.getElementById('alumni-impact-placements');
  const impactRating = document.getElementById('alumni-impact-rating');
  if (impactHours) impactHours.textContent = `${mockAlumniData.impact.hours} hrs`;
  if (impactPlacements)
    impactPlacements.textContent = `${mockAlumniData.impact.placements} students`;
  if (impactRating) impactRating.textContent = `${mockAlumniData.impact.avgRating}/5`;

  const postForm = document.getElementById('alumni-post-opportunity-form');
  if (postForm) {
    postForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = postForm.querySelector('[name="title"]').value.trim();
      if (!title) return;
      mockAlumniData.opportunities.push({
        id: Date.now(),
        title,
        company: postForm.querySelector('[name="company"]').value.trim() || 'TBD',
        location: postForm.querySelector('[name="location"]').value.trim() || 'Remote',
        skills:
          postForm
            .querySelector('[name="skills"]')
            .value.split(',')
            .map((s) => s.trim())
            .filter(Boolean) || [],
        deadline:
          postForm.querySelector('[name="deadline"]').value || new Date().toISOString(),
        applications: 0,
      });
      postForm.reset();
      initAlumniDashboard();
      showToast({
        title: 'Opportunity posted',
        message: 'Your job/internship listing is visible to students (mock).',
      });
    });
  }
}

// ---------- Admin dashboard ----------

async function initAdminDashboard() {
  // Check if user is admin
  const userStr = localStorage.getItem('alumniConnectUser');
  if (!userStr) {
    window.location.href = 'admin-login.html';
    return;
  }
  try {
    const user = JSON.parse(userStr);
    if (user.role !== 'admin') {
      window.location.href = 'admin-login.html';
      return;
    }
  } catch (e) {
    window.location.href = 'admin-login.html';
    return;
  }

  applyDashboardUser(DASHBOARD_TYPES.ADMIN);

  // Load analytics from backend
  try {
    const analyticsData = await apiCall('/admin/analytics');

    const a = analyticsData.data;
    const mapping = {
      'admin-stat-students': a.students || 0,
      'admin-stat-alumni': a.alumni || 0,
      'admin-stat-admins': a.admins || 0,
      'admin-stat-connections': a.activeConnections || 0,
      'admin-stat-events': a.eventsCount || 0,
      'admin-stat-pending': a.pendingAlumni || 0,
      'admin-stat-success': a.totalConversations || 0,
    };

    Object.entries(mapping).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });
  } catch (error) {
    console.error('Failed to load analytics:', error);
    // Fallback to mock data with stat mapping support
    const a = mockAdminData.analytics;
    const mapping = {
      'admin-stat-students': a.students,
      'admin-stat-alumni': a.alumni,
      'admin-stat-admins': a.admins,
      'admin-stat-events': a.events,
      'admin-stat-pending': a.pendingApprovals || 0,
      'admin-stat-connections': a.connections,
      'admin-stat-success': a.successStories,
    };
    Object.entries(mapping).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = value;
    });
  }


  // Users table - Load from backend
  const userBody = document.getElementById('admin-users-body');
  if (userBody) {
    const search = document.getElementById('admin-users-search');
    const roleFilter = document.getElementById('admin-users-role');
    let allUsers = [];

    const loadUsers = async () => {
      try {
        const params = new URLSearchParams();
        if (roleFilter?.value) params.append('role', roleFilter.value);
        if (search?.value) params.append('search', search.value);
        const response = await apiCall(`/admin/users?${params.toString()}`);
        allUsers = response.data || [];
        renderUsers();
      } catch (error) {
        console.error('Failed to load users:', error);
        // Fallback to mock
        allUsers = mockAdminData.users;
        renderUsers();
      }
    };

    const renderUsers = () => {
      const q = (search?.value || '').toLowerCase();
      const role = roleFilter?.value || '';
      userBody.innerHTML = '';
      
      allUsers
        .filter((u) => {
          const matchRole = !role || u.role === role;
          const matchQ =
            !q ||
            u.fullName?.toLowerCase().includes(q) ||
            u.department?.toLowerCase().includes(q) ||
            u.email?.toLowerCase().includes(q);
          return matchRole && matchQ;
        })
        .forEach((u) => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${u.fullName || u.name || 'N/A'}</td>
            <td>${u.role || 'student'}</td>
            <td>${u.department || 'N/A'}</td>
            <td>${u.year || u.graduationYear || 'N/A'}</td>
            <td>
              <button class="btn btn--subtle" style="font-size:0.7rem;" data-user-edit="${u._id || u.id}">Edit</button>
              <button class="btn btn--subtle" style="font-size:0.7rem;color:#fecaca;" data-user-delete="${u._id || u.id}">Delete</button>
            </td>
          `;
          userBody.appendChild(tr);
        });

      if (!userBody.children.length) {
        const tr = document.createElement('tr');
        tr.innerHTML =
          '<td colspan="5" class="table__empty">No users match this filter.</td>';
        userBody.appendChild(tr);
      }

      // Add delete handlers
      userBody.querySelectorAll('[data-user-delete]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const userId = btn.getAttribute('data-user-delete');
          if (confirm('Are you sure you want to delete this user?')) {
            try {
              await apiCall(`/admin/users/${userId}`, { method: 'DELETE' });
              showToast({ title: 'User deleted', message: 'User has been removed successfully.' });
              loadUsers();
            } catch (error) {
              showToast({ title: 'Error', message: error.message, type: 'error' });
            }
          }
        });
      });
    };

    if (search) search.addEventListener('input', loadUsers);
    if (roleFilter) roleFilter.addEventListener('change', loadUsers);
    loadUsers();
  }

  // Pending approvals - Load from backend
  const pending = document.getElementById('admin-pending-approvals');
  if (pending) {
    const loadPending = async () => {
      try {
        const response = await apiCall('/admin/pending-alumni');
        const pendingList = response.data || [];
        const badge = document.getElementById('admin-approvals-badge');
        if (badge) {
          badge.textContent = pendingList.length;
          badge.style.display = pendingList.length > 0 ? 'inline-block' : 'none';
        }
        pending.innerHTML = '';

        
        if (!pendingList.length) {
          pending.innerHTML =
            '<div class="empty-state"><div class="empty-state__icon">✅</div><div>No alumni pending verification.</div></div>';
        } else {
          pendingList.forEach((p) => {
            const card = document.createElement('article');
            card.className = 'card card--soft';
            card.innerHTML = `
              <div style="display:flex;align-items:center;gap:0.55rem;">
                <div class="avatar avatar--small">${initials(p.fullName || p.name)}</div>
                <div>
                  <div style="font-size:0.84rem;font-weight:500;">${p.fullName || p.name}</div>
                  <div style="font-size:0.72rem;color:var(--text-soft);">${p.department || 'N/A'} • Batch ${p.graduationYear || 'N/A'}</div>
                </div>
              </div>
              <div style="margin-top:0.35rem;font-size:0.75rem;color:var(--text-muted);">
                ${p.currentCompany || 'N/A'} • ${p.email}
              </div>
              <div style="display:flex;gap:0.3rem;margin-top:0.5rem;">
                <button class="btn btn--primary" data-approve="${p._id || p.id}">Approve</button>
                <button class="btn btn--subtle" data-reject="${p._id || p.id}">Reject</button>
              </div>
            `;
            pending.appendChild(card);
          });

          pending.querySelectorAll('[data-approve]').forEach((btn) =>
            btn.addEventListener('click', async () => {
              const userId = btn.getAttribute('data-approve');
              try {
                await apiCall(`/admin/approve-alumni/${userId}`, { method: 'POST' });
                showToast({
                  title: 'Alumni approved',
                  message: 'Alumni has been verified successfully.',
                });
                loadPending();
              } catch (error) {
                showToast({ title: 'Error', message: error.message, type: 'error' });
              }
            })
          );

          pending.querySelectorAll('[data-reject]').forEach((btn) =>
            btn.addEventListener('click', async () => {
              const userId = btn.getAttribute('data-reject');
              if (confirm('Are you sure you want to reject this alumni?')) {
                try {
                  await apiCall(`/admin/users/${userId}`, { method: 'DELETE' });
                  showToast({
                    title: 'Application rejected',
                    message: 'Alumni request has been rejected.',
                  });
                  loadPending();
                } catch (error) {
                  showToast({ title: 'Error', message: error.message, type: 'error' });
                }
              }
            })
          );
        }
      } catch (error) {
        console.error('Failed to load pending alumni:', error);
        pending.innerHTML =
          '<div class="empty-state"><div class="empty-state__icon">⚠️</div><div>Error loading pending alumni.</div></div>';
      }
    };
    loadPending();
  }

  // Event management
  const setupEventsManagement = () => {
    const eventsBody = document.getElementById('admin-events-body');
    const eventForm = document.getElementById('admin-event-form');
    
    if (!eventsBody && !eventForm) return;

    const loadEventsList = async () => {
      if (!eventsBody) return;
      try {
        console.log('Fetching events for admin list...');
        const response = await apiCall('/events');
        const eventList = response.data || [];
        eventsBody.innerHTML = '';
        
        eventList.forEach((ev) => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>${ev.title}</td>
            <td>${formatDate(ev.date)}</td>
            <td>${ev.category || 'N/A'}</td>
            <td>Upcoming</td>
            <td>
              <button class="btn btn--subtle" data-event-delete="${ev._id || ev.id}" style="font-size:0.7rem;color:#fecaca;">Delete</button>
            </td>
          `;
          eventsBody.appendChild(tr);
        });

        eventsBody.querySelectorAll('[data-event-delete]').forEach((btn) =>
          btn.addEventListener('click', async () => {
            const id = btn.getAttribute('data-event-delete');
            if (confirm('Are you sure you want to delete this event?')) {
              try {
                await apiCall(`/events/${id}`, { method: 'DELETE' });
                showToast({ title: 'Event removed', message: 'Event has been deleted successfully.' });
                loadEventsList();
              } catch (error) {
                showToast({ title: 'Error', message: error.message, type: 'error' });
              }
            }
          })
        );
      } catch (error) {
        console.error('Failed to load events:', error);
      }
    };

    if (eventForm) {
      console.log('Setting up admin event form listener');
      eventForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = new FormData(eventForm);
        const eventData = {
          title: (formData.get('title') || '').trim(),
          icon: (formData.get('icon') || '').trim() || '📢',
          category: formData.get('category'),
          date: formData.get('date'),
          time: formData.get('time'),
          location: (formData.get('location') || '').trim(),
          speaker: (formData.get('speaker') || '').trim(),
          desc: (formData.get('description') || '').trim()
        };

        console.log('Submitting new event:', eventData);

        if (!eventData.title || !eventData.date || !eventData.time || !eventData.desc || !eventData.location || !eventData.speaker) {
          showToast({ title: 'Missing fields', message: 'Please fill out all required fields.', type: 'error' });
          return;
        }

        try {
          const res = await apiCall('/events', {
            method: 'POST',
            body: JSON.stringify(eventData)
          });
          console.log('Event created successfully:', res);
          eventForm.reset();
          showToast({ title: 'Event created', message: 'New event is now live on the platform!' });
          loadEventsList();
        } catch (error) {
          console.error('Failed to add event:', error);
          showToast({ title: 'Error', message: error.message || 'Failed to add event', type: 'error' });
        }
      });
    }

    loadEventsList();
  };

  const setupAdminMentorshipRequests = () => {
    const requestsBody = document.getElementById('admin-mentorship-requests-body');
    const badge = document.getElementById('admin-mentorship-badge');
    if (!requestsBody) return;

    const loadRequests = async () => {
      try {
        const res = await apiCall('/mentorship/admin/requests');
        const requests = res.data || [];
        
        if (badge) {
          badge.textContent = requests.length;
          badge.style.display = requests.length > 0 ? 'inline-block' : 'none';
        }

        requestsBody.innerHTML = '';
        if (!requests.length) {
          requestsBody.innerHTML = '<tr><td colspan="5" class="table__empty">No pending mentorship requests for admin.</td></tr>';
          return;
        }

        requests.forEach((r) => {
          const student = r.student || {};
          const alumni = r.alumni || {};
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>
              <div style="font-weight:500;">${student.fullName || 'Unknown Student'}</div>
              <div style="font-size:0.7rem;color:var(--text-soft);">${student.department || ''} • ${student.year || ''}</div>
            </td>
            <td>
              <div style="font-weight:500;">${alumni.fullName || 'Unknown Alumni'}</div>
              <div style="font-size:0.7rem;color:var(--text-soft);">${alumni.currentCompany || ''}</div>
            </td>
            <td><span class="pill">${r.topic}</span></td>
            <td><div style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${r.message || ''}">${r.message || '-'}</div></td>
            <td>
              <div style="display:flex;gap:0.3rem;">
                <button class="btn btn--ghost" style="font-size:0.65rem;" data-admin-req-action="${r._id}" data-action="approve">Approve</button>
                <button class="btn btn--subtle" style="font-size:0.65rem;" data-admin-req-action="${r._id}" data-action="reject">Reject</button>
              </div>
            </td>
          `;
          requestsBody.appendChild(tr);
        });

        requestsBody.querySelectorAll('[data-admin-req-action]').forEach(btn => {
           btn.addEventListener('click', async () => {
             const id = btn.getAttribute('data-admin-req-action');
             const action = btn.getAttribute('data-action');
             try {
               await apiCall(`/mentorship/admin/requests/${id}`, {
                 method: 'PATCH',
                 body: JSON.stringify({ action })
               });
               showToast({ title: 'Request ' + action + 'd', message: `Mentorship request has been ${action}d.` });
               loadRequests();
             } catch (error) {
               showToast({ title: 'Error', message: error.message, type: 'error' });
             }
           });
        });
      } catch (error) {
        console.error('Failed to load admin mentorship requests:', error);
      }
    };

    loadRequests();
  };

  setupAdminMentorshipRequests();




// Opportunity moderation (Alumni postings)
  const oppBody = document.getElementById('admin-opportunities-body');
  if (oppBody) {
    const loadOpps = async () => {
      // Mock for now until opportunities is fully backend, or just use the current mock
      oppBody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:1rem;">Moderation is live. No new listings to review.</td></tr>';
    };
    loadOpps();
  }

  // Admin Placement Form
  const placementForm = document.getElementById('admin-placement-form');
  if (placementForm) {
    placementForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const driveData = {
        companyName: document.getElementById('place-company').value,
        role: document.getElementById('place-title').value,
        eligibility: document.getElementById('place-eligibility').value,
        description: document.getElementById('place-link').value // Using link as desc for simplicity
      };
      try {
        await apiCall('/admin/placements', { method: 'POST', body: JSON.stringify(driveData) });
        showToast({ title: 'Placement drive posted', message: 'The drive is now visible to students.' });
        placementForm.reset();
      } catch (err) {
        showToast({ title: 'Post failed', message: err.message, type: 'error' });
      }
    });
  }

  // Admin Inquiries Moderation
  const inquiriesBody = document.getElementById('admin-inquiries-body');
  if (inquiriesBody) {
    const loadInquiries = async () => {
      try {
        const res = await apiCall('/admin/contact');
        const msgs = res.data || [];
        inquiriesBody.innerHTML = '';
        
        // Update badge
        const badge = document.getElementById('admin-inquiries-badge');
        const unreadCount = msgs.filter(m => !m.isResolved).length;
        if (badge) {
          badge.textContent = unreadCount;
          badge.style.display = unreadCount > 0 ? 'inline-block' : 'none';
        }

        if (!msgs.length) {
          inquiriesBody.innerHTML = '<tr><td colspan="5" class="table__empty">No inquiries yet.</td></tr>';
          return;
        }

        msgs.forEach(m => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td>
              <div style="font-weight:600;">${m.name}</div>
              <div style="font-size:0.75rem;color:var(--text-soft);">${m.email} / ${m.status}</div>
            </td>
            <td><div style="max-width:300px; font-size:0.85rem;" title="${m.message}">${m.message}</div></td>
            <td><span class="badge ${m.isResolved ? 'badge--success' : 'badge--warning'}">${m.isResolved ? 'Resolved' : 'Pending'}</span></td>
            <td style="font-size:0.75rem;">${new Date(m.createdAt).toLocaleDateString()}</td>
            <td>
              <button class="btn btn--subtle" data-inquiry-resolve="${m._id}">${m.isResolved ? 'Unresolve' : 'Mark Resolved'}</button>
              <button class="btn btn--subtle" style="color:#ef4444;" data-inquiry-delete="${m._id}">Delete</button>
            </td>
          `;
          inquiriesBody.appendChild(tr);
        });

        // Add handlers
        inquiriesBody.querySelectorAll('[data-inquiry-resolve]').forEach(btn => {
          btn.onclick = async () => {
            const id = btn.getAttribute('data-inquiry-resolve');
            const isResolved = btn.innerText.includes('Mark Resolved');
            await apiCall(`/admin/contact/${id}`, { method: 'PUT', body: JSON.stringify({ isResolved }) });
            loadInquiries();
          };
        });
        inquiriesBody.querySelectorAll('[data-inquiry-delete]').forEach(btn => {
          btn.onclick = async () => {
             if(confirm('Delete this inquiry?')) {
               const id = btn.getAttribute('data-inquiry-delete');
               await apiCall(`/admin/contact/${id}`, { method: 'DELETE' });
               loadInquiries();
             }
          };
        });
      } catch (err) { console.error('Load inquiries error:', err); }
    };
    loadInquiries();
  }

  // Admin Broadcast Notification
  const broadcastForm = document.getElementById('admin-broadcast-form');
  if (broadcastForm) {
    broadcastForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const broadcastData = {
        title: document.getElementById('broadcast-title').value,
        message: document.getElementById('broadcast-message').value,
        targetAudience: document.getElementById('broadcast-target').value,
        urgency: document.getElementById('broadcast-urgency').value
      };
      try {
        await apiCall('/admin/broadcast', { method: 'POST', body: JSON.stringify(broadcastData) });
        showToast({ title: 'Broadcast Sent', message: 'Notification has been pushed according to target audience.' });
        broadcastForm.reset();
      } catch (err) {
        showToast({ title: 'Broadcast failed', message: err.message, type: 'error' });
      }
    });
  }

  // Community Content Moderation
  const moderationBody = document.getElementById('admin-moderation-body');
  if (moderationBody) {
    const loadCommunityPosts = async () => {
      try {
        const res = await apiCall('/admin/community');
        const posts = res.data || [];
        moderationBody.innerHTML = '';
        if (!posts.length) {
          moderationBody.innerHTML = '<tr><td colspan="5" class="table__empty">No community content found.</td></tr>';
          return;
        }
        posts.forEach(p => {
          const author = p.createdBy || {};
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td><div style="font-weight:500;">${p.title}</div><div style="font-size:0.7rem;color:var(--text-soft);max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${p.content}</div></td>
            <td>${author.fullName || 'User'} (${author.role})</td>
            <td><span class="pill">${p.category || 'Post'}</span></td>
            <td>${formatDate(p.createdAt)}</td>
            <td><button class="btn btn--subtle" data-delete-post="${p._id}" style="font-size:0.65rem;color:var(--accent-red);">Delete</button></td>
          `;
          moderationBody.appendChild(tr);
        });

        moderationBody.querySelectorAll('[data-delete-post]').forEach(btn => {
          btn.addEventListener('click', async () => {
             const id = btn.getAttribute('data-delete-post');
             if (confirm('Delete this community post? This cannot be undone.')) {
                await apiCall(`/admin/community/${id}`, { method: 'DELETE' });
                showToast({ title: 'Post removed', message: 'Content has been deleted permanently.' });
                loadCommunityPosts();
             }
          });
        });

      } catch (err) { console.error('Mod error:', err); }
    };
    loadCommunityPosts();
  }

  // Reports & notifications
  const reportBtn = document.getElementById('admin-generate-report');
  if (reportBtn) {
    reportBtn.addEventListener('click', () =>
      showToast({
        title: 'Reports generated',
        message: 'Downloads for analytics would start in a real system.',
      })
    );
  }

  initMessaging();
}

// ---------- Messaging functionality ----------

let currentPartnerId = null;
let messagePollInterval = null;

async function initMessaging() {
  const conversationsList = document.getElementById('conversations-list');
  const chatMessages = document.getElementById('chat-messages');
  const chatHeader = document.getElementById('chat-header');
  const chatInputArea = document.getElementById('chat-input-area');
  const messageForm = document.getElementById('message-form');
  const messageInput = document.getElementById('message-input');

  if (!conversationsList || !chatMessages) return;

  const dashboardType = document.body.getAttribute('data-dashboard');
  const isAdmin = dashboardType === DASHBOARD_TYPES.ADMIN;
  let activeThreads = [];

  // New chat button + recipient picker
  const titleDiv = conversationsList.previousElementSibling;
  if (titleDiv && titleDiv.classList && titleDiv.classList.contains('section__title')) {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; flex-wrap: wrap; gap: 0.5rem;';
    wrap.innerHTML = titleDiv.innerHTML;
    titleDiv.innerHTML = '';
    titleDiv.appendChild(wrap);
    const newChatBtn = document.createElement('button');
    newChatBtn.className = 'btn btn--primary';
    newChatBtn.type = 'button';
    newChatBtn.textContent = 'New chat';
    newChatBtn.style.fontSize = '0.8rem';
    wrap.appendChild(newChatBtn);

    newChatBtn.addEventListener('click', async () => {
      try {
        const res = await apiCall('/conversations/recipients');
        const recipients = res.data || [];
        if (!recipients.length) {
          showToast({ title: 'No recipients', message: 'No users available to message.', type: 'error' });
          return;
        }
        const existing = document.getElementById('recipients-dropdown');
        if (existing) existing.remove();
        const dropdown = document.createElement('div');
        dropdown.id = 'recipients-dropdown';
        dropdown.style.cssText = 'position: absolute; top: 100%; left: 0; margin-top: 0.25rem; background: var(--bg-elevated); border: 1px solid var(--border-subtle); border-radius: var(--radius-md); max-height: 280px; overflow-y: auto; z-index: 100; min-width: 220px; box-shadow: var(--shadow-soft);';
        recipients.forEach((r) => {
          const row = document.createElement('div');
          row.style.cssText = 'padding: 0.6rem 0.8rem; cursor: pointer; display: flex; align-items: center; gap: 0.5rem; border-bottom: 1px solid var(--border-subtle);';
          row.innerHTML = `<div class="avatar avatar--small">${initials(r.fullName)}</div><div><div style="font-size: 0.85rem; font-weight: 500;">${r.fullName}</div><div style="font-size: 0.72rem; color: var(--text-soft);">${r.role}${r.department ? ' • ' + r.department : ''}</div></div>`;
          row.addEventListener('click', () => {
            currentPartnerId = r._id;
            loadChat(r._id, r.fullName);
            loadConversations();
            dropdown.remove();
          });
          dropdown.appendChild(row);
        });
        titleDiv.style.position = 'relative';
        titleDiv.appendChild(dropdown);
        document.addEventListener('click', function closeDropdown(e) {
          if (!dropdown.contains(e.target) && e.target !== newChatBtn) {
            dropdown.remove();
            document.removeEventListener('click', closeDropdown);
          }
        });
      } catch (err) {
        showToast({ title: 'Error', message: err.message || 'Failed to load recipients', type: 'error' });
      }
    });
  }

  // Load conversations
  const loadConversations = async () => {
    try {
      const endpoint = isAdmin ? '/admin/conversations' : '/conversations';
      const response = await apiCall(endpoint);
      const data = response.data || [];
      
      conversationsList.innerHTML = '';
      
      let threads = [];
      if (isAdmin) {
        // Group raw conversations by participant pairs
        const userStr = localStorage.getItem('alumniConnectUser');
        const currentUser = userStr ? JSON.parse(userStr) : null;
        const currentUserId = currentUser?._id || currentUser?.id;
        
        const pairMap = new Map();
        data.forEach((conv) => {
          if (!conv.senderId || !conv.receiverId) return;
          
          const id1 = conv.senderId._id?.toString() || conv.senderId.toString();
          const id2 = conv.receiverId._id?.toString() || conv.receiverId.toString();
          
          let partnerId, partnerName, isMod;
          
          if (id1 === currentUserId || id2 === currentUserId) {
            const partnerUser = id1 === currentUserId ? conv.receiverId : conv.senderId;
            partnerId = partnerUser._id?.toString() || partnerUser.toString();
            partnerName = partnerUser.fullName;
            isMod = false;
          } else {
            partnerId = [id1, id2].sort().join('_');
            partnerName = `${conv.senderId.fullName} ↔ ${conv.receiverId.fullName}`;
            isMod = true;
          }
          
          if (!pairMap.has(partnerId)) {
            pairMap.set(partnerId, {
              partnerId,
              partnerName,
              partnerEmail: isMod ? `${conv.senderId.email} / ${conv.receiverId.email}` : '',
              partnerRole: isMod ? 'moderation' : (conv.senderId._id?.toString() === currentUserId ? conv.receiverId.role : conv.senderId.role),
              lastMessage: conv.message,
              lastMessageTime: conv.createdAt,
              unreadCount: 0,
              messages: [],
              isMod
            });
          }
          
          const thread = pairMap.get(partnerId);
          thread.messages.push(conv);
          
          if (conv.createdAt > thread.lastMessageTime) {
            thread.lastMessage = conv.message;
            thread.lastMessageTime = conv.createdAt;
          }
          
          if (!isMod && id2 === currentUserId && !conv.isRead) {
            thread.unreadCount++;
          }
        });
        threads = Array.from(pairMap.values());
      } else {
        threads = data;
      }
      
      activeThreads = threads;

      if (!threads.length) {
        conversationsList.innerHTML = `
          <div class="empty-state">
            <div class="empty-state__icon">💬</div>
            <div>No conversations yet.</div>
          </div>
        `;
        return;
      }

      let totalUnread = 0;
      threads.forEach((thread) => {
        totalUnread += thread.unreadCount || 0;
        const card = document.createElement('div');
        card.className = 'card card--soft';
        card.setAttribute('data-partner-id', thread.partnerId);
        card.style.cssText = 'cursor: pointer; margin-bottom: 0.5rem; padding: 0.75rem;';
        if (currentPartnerId === thread.partnerId) {
          card.style.background = 'var(--bg-soft)';
        }
        card.innerHTML = `
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <div class="avatar avatar--small">${initials(thread.partnerName)}</div>
            <div style="flex: 1;">
              <div style="font-size: 0.85rem; font-weight: 500;">${thread.partnerName}</div>
              <div style="font-size: 0.72rem; color: var(--text-soft);">${thread.lastMessage || 'No messages'}</div>
            </div>
            ${thread.unreadCount > 0 ? `<span class="pill pill--success" style="font-size: 0.7rem;">${thread.unreadCount}</span>` : ''}
          </div>
        `;
        card.addEventListener('click', () => {
          currentPartnerId = thread.partnerId;
          loadChat(thread.partnerId, thread.partnerName, thread.isMod ? thread.messages : null);
          loadConversations(); // Refresh to update active state
        });
        conversationsList.appendChild(card);
      });

      // Update unread badge
      const badge = document.getElementById('unread-badge');
      if (badge) {
        if (totalUnread > 0) {
          badge.textContent = totalUnread;
          badge.style.display = 'inline-block';
        } else {
          badge.style.display = 'none';
        }
      }
    } catch (error) {
      console.error('Failed to load conversations:', error);
      conversationsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-state__icon">⚠️</div>
          <div>Error loading conversations. Please refresh.</div>
        </div>
      `;
    }
  };

  const loadChat = async (partnerId, partnerName, preloadedMessages = null) => {
    try {
      const isMod = partnerId.includes('_');
      let messages = [];
      if (preloadedMessages) {
        messages = preloadedMessages;
      } else {
        const response = await apiCall(`/conversations/${partnerId}`);
        messages = response.data || [];
      }

      chatHeader.innerHTML = `
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <div class="avatar avatar--small">${initials(partnerName)}</div>
          <div>
            <div style="font-size: 0.9rem; font-weight: 500;">${partnerName}</div>
            <div style="font-size: 0.75rem; color: var(--text-soft);">${isMod ? 'Moderation View (Read-only)' : 'Active now'}</div>
          </div>
        </div>
      `;

      chatMessages.innerHTML = '';
      if (!messages.length) {
        chatMessages.innerHTML = `
          <div class="empty-state">
            <div class="empty-state__icon">💬</div>
            <div>No messages yet.</div>
          </div>
        `;
      } else {
        const userStr = localStorage.getItem('alumniConnectUser');
        const currentUser = userStr ? JSON.parse(userStr) : null;
        const currentUserId = currentUser?._id || currentUser?.id;

        const sortedMessages = isMod 
          ? [...messages].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
          : messages;

        sortedMessages.forEach((msg) => {
          const msgSenderId = msg.senderId._id?.toString() || msg.senderId.toString();
          const isSent = !isMod && (msgSenderId === currentUserId);
          const senderName = msg.senderId?.fullName || 'User';
          
          const msgDiv = document.createElement('div');
          msgDiv.style.cssText = `
            margin-bottom: 1rem;
            display: flex;
            ${isSent ? 'justify-content: flex-end;' : 'justify-content: flex-start;'}
          `;
          
          msgDiv.innerHTML = `
            <div style="
              max-width: 70%;
              padding: 0.6rem 0.8rem;
              border-radius: 0.75rem;
              background: ${isSent ? '#2563eb' : 'var(--bg-elevated-soft)'};
              color: ${isSent ? '#ffffff' : 'var(--text-primary)'};
              border: 1px solid var(--border-subtle);
            ">
              ${isMod ? `<div style="font-size: 0.7rem; font-weight: 600; margin-bottom: 0.2rem; color: #3b82f6;">${senderName}</div>` : ''}
              <div style="font-size: 0.85rem; line-height: 1.4;">${msg.message}</div>
              <div style="font-size: 0.65rem; opacity: 0.7; margin-top: 0.3rem; text-align: right;">
                ${formatTime(msg.createdAt)}
              </div>
            </div>
          `;
          chatMessages.appendChild(msgDiv);
        });
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }

      if (isMod) {
        chatInputArea.style.display = 'none';
      } else {
        chatInputArea.style.display = 'block';
        messageInput.focus();
      }
    } catch (error) {
      console.error('Failed to load chat:', error);
      showToast({ title: 'Error', message: 'Failed to load messages', type: 'error' });
    }
  };

  // Send message
  if (messageForm) {
    messageForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const message = messageInput.value.trim();
      if (!message || !currentPartnerId) return;

      try {
        await apiCall('/conversations', {
          method: 'POST',
          body: JSON.stringify({
            receiverId: currentPartnerId,
            message,
          }),
        });
        messageInput.value = '';
        loadChat(currentPartnerId, 'Loading...');
        loadConversations();
      } catch (error) {
        showToast({ title: 'Error', message: error.message || 'Failed to send message', type: 'error' });
      }
    });
  }

  // Poll for new messages every 5 seconds
  if (messagePollInterval) clearInterval(messagePollInterval);
  messagePollInterval = setInterval(() => {
    loadConversations();
    if (currentPartnerId) {
      const activeThread = activeThreads.find(t => t.partnerId === currentPartnerId);
      if (activeThread) {
        loadChat(currentPartnerId, activeThread.partnerName, activeThread.isMod ? activeThread.messages : null);
      }
    }
  }, 5000);

  // Initial load
  loadConversations();
}

// ---------- Entry ----------

document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  const type = body.getAttribute('data-dashboard');

  if (type === DASHBOARD_TYPES.STUDENT) {
    body.classList.add('dashboard-root', 'theme-student');
  } else if (type === DASHBOARD_TYPES.ALUMNI) {
    body.classList.add('dashboard-root', 'theme-alumni');
  } else if (type === DASHBOARD_TYPES.ADMIN) {
    body.classList.add('dashboard-root', 'theme-admin');
  }

  setupSidebarNavigation();

  if (type === DASHBOARD_TYPES.STUDENT) {
    initStudentDashboard();
  } else if (type === DASHBOARD_TYPES.ALUMNI) {
    initAlumniDashboard();
  } else if (type === DASHBOARD_TYPES.ADMIN) {
    initAdminDashboard();
  }
});

// Mentorship Modal Logic for Dashboard
function openMentorshipModal(alumniId, name, company) {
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

function setupMentorshipForm() {
    const form = document.getElementById('mentorship-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const alumniId = document.getElementById('mentorship-alumni-id')?.value;
        const topic = document.getElementById('mentorship-topic')?.value;
        const message = document.getElementById('mentorship-message')?.value.trim();

        try {
            await apiCall('/mentorship/request', {
                method: 'POST',
                body: JSON.stringify({ alumniId, topic, message })
            });
            showToast({ title: 'Request sent', message: 'Mentorship request sent for admin approval.' });
            closeMentorshipModal();
            form.reset();
            // Refresh student requests if we are on student dashboard
            if (typeof loadStudentRequests === 'function') loadStudentRequests();
        } catch (error) {
            showToast({ title: 'Error', message: error.message, type: 'error' });
        }
    });
}

window.openMentorshipModal = openMentorshipModal;
window.closeMentorshipModal = closeMentorshipModal;
setupMentorshipForm();


