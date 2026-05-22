// =============================================================
// app.js — Core Application Module
// Handles: View Navigation, Sidebar Toggle, Date, Reports, Init
// DSWD Information System
// =============================================================

// ── Sidebar State ─────────────────────────────────────────
let sidebarOpen = false;

// ── Date Display ──────────────────────────────────────────
function setDate() {
    const d    = new Date();
    const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const str  = d.toLocaleDateString('en-PH', opts);

    const topbarDate = document.getElementById('topbar-date');
    const dashDate   = document.getElementById('dash-date');

    if (topbarDate) topbarDate.textContent = str;
    if (dashDate)   dashDate.textContent   = str;
}

// ── Sidebar Toggle ────────────────────────────────────────
function toggleSidebar() {
    sidebarOpen = !sidebarOpen;
    const sb = document.getElementById('sidebar');
    if (sidebarOpen) {
        sb?.classList.remove('collapsed');
    } else {
        sb?.classList.add('collapsed');
    }
}

// ── View Navigation ───────────────────────────────────────
const VIEW_NAMES = {
    login:           'Sign In',
    recovery:        'Password Recovery',
    dashboard:       'Dashboard',
    beneficiary:     'Beneficiary Registration',
    'user-management': 'User Management',
    report:          'Report Generator',
    'beneficiary-list': 'Beneficiary Records',
    about:           'About the Program'
};

function showView(name) {
    // Guard: only allow auth views if not logged in
    if (!isLoggedIn && name !== 'login' && name !== 'recovery') {
        name = 'login';
    }

    // Hide all views
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));

    // Show target view
    const target = document.getElementById('view-' + name);
    if (target) target.classList.add('active');

    // Update sidebar active item
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const navItems = Array.from(document.querySelectorAll('.nav-item[data-view]'));
    const activeItem = navItems.find(n => n.getAttribute('data-view') === name);
    if (activeItem) activeItem.classList.add('active');

    // Update topbar module name
    const modEl = document.getElementById('current-module');
    if (modEl) modEl.textContent = VIEW_NAMES[name] || name;

    // Lazy-load data for specific modules
    if (name === 'user-management') loadUsers();
    if (name === 'beneficiary') clearBeneficiaryForm();
    if (name === 'assistance') loadAssistance();
    if (name === 'inventory') loadInventory();
    if (name === 'beneficiary-list') loadBeneficiaryList();
    if (name === 'report') resetReportView();

    // Scroll content back to top on view switch
    const content = document.getElementById('content');
    if (content) content.scrollTop = 0;
}


// ── Keyboard Shortcuts ────────────────────────────────────
document.addEventListener('keydown', (e) => {
    // ESC closes modal
    if (e.key === 'Escape') {
        const modal = document.getElementById('user-modal');
        if (modal && modal.style.display === 'block') {
            closeUserModal();
        }
    }
});

// ── Initialise ────────────────────────────────────────────
setDate();
showView('login');

// Update date every minute (keeps it fresh on long sessions)
setInterval(setDate, 60000);

// ── Sleek Custom Toast Notifications ─────────────────────
function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = '';
    if (type === 'success') {
        icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>`;
    } else if (type === 'error' || type === 'danger') {
        icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;
    } else if (type === 'warning') {
        icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    } else {
        icon = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;
    }

    toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <span class="toast-message">${message}</span>
        <button class="toast-close" onclick="this.parentElement.classList.add('toast-fadeout'); setTimeout(() => this.parentElement.remove(), 300)">&times;</button>
    `;

    container.appendChild(toast);

    // Auto-remove after 4 seconds
    setTimeout(() => {
        toast.classList.add('toast-fadeout');
        setTimeout(() => toast.remove(), 300);
    }, 4000);
}

// Bind to window so other segmented modules can access it
window.showToast = showToast;

