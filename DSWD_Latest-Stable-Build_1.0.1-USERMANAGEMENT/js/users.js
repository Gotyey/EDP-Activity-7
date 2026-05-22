// =============================================================
// users.js — User Management Module
// Handles: Add Account, Update Account, Active/Inactive,
//          Account List, Search
// DSWD Information System
// =============================================================

// ── Local demo data (used when API is not connected) ──────
let _demoUsers = [
    { id: 1, employeeId: 'admin',        fullName: 'System Administrator', email: 'admin@dswd.gov.ph',   status: 'Active'   },
    { id: 2, employeeId: 'EMP-2026-001', fullName: 'Maria Santos',         email: 'msantos@dswd.gov.ph',  status: 'Active'   },
    { id: 3, employeeId: 'EMP-2026-002', fullName: 'Jose Reyes',           email: 'jreyes@dswd.gov.ph',   status: 'Inactive' },
    { id: 4, employeeId: 'EMP-2026-003', fullName: 'Ana Bautista',         email: 'abautista@dswd.gov.ph',status: 'Active'   },
];
let _nextId = 5;

// ── 1. Load and Display Users ─────────────────────────────
async function loadUsers(searchTerm = '') {
    try {
        const { ok, data } = await DB.get(`/users?search=${encodeURIComponent(searchTerm)}`);
        if (ok && Array.isArray(data)) {
            renderUserTable(data);
            return;
        }
    } catch { /* fall through to demo mode */ }

    // Demo mode: filter local array
    const term = searchTerm.toLowerCase();
    const filtered = _demoUsers.filter(u =>
        !term ||
        u.employeeId.toLowerCase().includes(term) ||
        u.fullName.toLowerCase().includes(term) ||
        u.email.toLowerCase().includes(term)
    );
    renderUserTable(filtered);
}

function renderUserTable(users) {
    const tbody    = document.getElementById('user-table-body');
    const emptyMsg = document.getElementById('user-table-empty');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (users.length === 0) {
        if (emptyMsg) emptyMsg.style.display = 'flex';
        return;
    }
    if (emptyMsg) emptyMsg.style.display = 'none';

    users.forEach(user => {
        const isActive = user.status === 'Active';
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${escapeHtml(user.employeeId)}</td>
            <td>${escapeHtml(user.fullName)}</td>
            <td>${escapeHtml(user.email)}</td>
            <td>
                <span class="badge ${isActive ? 'badge-green' : 'badge-red'}">
                    ${user.status}
                </span>
            </td>
            <td>
                <div class="table-actions">
                    <button
                        class="btn-edit"
                        onclick="showEditUserModal(${user.id})">
                        Edit
                    </button>
                    <button
                        class="${isActive ? 'btn-status-active' : 'btn-status-inactive'}"
                        onclick="toggleUserStatus(${user.id}, '${user.status}')">
                        Set ${isActive ? 'Inactive' : 'Active'}
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// ── 2. Search Users ───────────────────────────────────────
function searchUsers() {
    const term = document.getElementById('user-search')?.value || '';
    loadUsers(term);
}

// ── 3. Modal: Add New Account ─────────────────────────────
function showAddUserModal() {
    document.getElementById('modal-title').textContent     = 'Add New Account';
    document.getElementById('manage-user-id').value        = '';
    document.getElementById('manage-emp-id').value         = '';
    document.getElementById('manage-fullname').value       = '';
    document.getElementById('manage-email').value          = '';
    document.getElementById('manage-password').value       = '';
    document.getElementById('manage-status').value         = 'Active';

    // Show password field for new accounts
    document.getElementById('manage-password').closest('.form-group').style.display = 'block';

    openUserModal();
}

// ── 4. Modal: Edit Existing Account ──────────────────────
async function showEditUserModal(id) {
    let user = null;

    try {
        const { ok, data } = await DB.get(`/users/${id}`);
        if (ok) user = data;
    } catch { /* demo fallback */ }

    if (!user) {
        user = _demoUsers.find(u => u.id === id);
    }

    if (!user) {
        showToast('User not found.', 'error');
        return;
    }

    document.getElementById('modal-title').textContent     = 'Edit Account';
    document.getElementById('manage-user-id').value        = user.id;
    document.getElementById('manage-emp-id').value         = user.employeeId;
    document.getElementById('manage-fullname').value       = user.fullName;
    document.getElementById('manage-email').value          = user.email;
    document.getElementById('manage-password').value       = '';
    document.getElementById('manage-status').value         = user.status;

    // Hide password hint (leave blank to keep current)
    const pwGroup = document.getElementById('manage-password').closest('.form-group');
    const pwLabel = pwGroup.querySelector('.form-label');
    if (pwLabel) pwLabel.innerHTML = 'New Password <small style="font-weight:400;text-transform:none;letter-spacing:0;color:var(--dswd-gray-400)">(leave blank to keep current)</small>';

    openUserModal();
}

function openUserModal() {
    document.getElementById('user-modal').style.display     = 'block';
    document.getElementById('modal-overlay').classList.add('active');
}

function closeUserModal() {
    document.getElementById('user-modal').style.display     = 'none';
    document.getElementById('modal-overlay').classList.remove('active');

    // Reset password label
    const pwGroup = document.getElementById('manage-password')?.closest('.form-group');
    const pwLabel = pwGroup?.querySelector('.form-label');
    if (pwLabel) pwLabel.innerHTML = 'Password <span class="required">*</span>';
}

// ── 5. Save (Add or Update) ───────────────────────────────
async function saveUser() {
    const id       = document.getElementById('manage-user-id')?.value;
    const empId    = document.getElementById('manage-emp-id')?.value.trim();
    const fullName = document.getElementById('manage-fullname')?.value.trim();
    const email    = document.getElementById('manage-email')?.value.trim();
    const password = document.getElementById('manage-password')?.value.trim();
    const status   = document.getElementById('manage-status')?.value;

    if (!empId || !fullName || !email) {
        showToast('Please fill in Employee ID, Full Name, and Email.', 'warning');
        return;
    }

    if (!id && !password) {
        showToast('Password is required for new accounts.', 'warning');
        return;
    }

    const payload = { EmployeeId: empId, FullName: fullName, Email: email, Status: status };
    if (password) payload.Password = password;

    try {
        let ok;
        if (id) {
            ({ ok } = await DB.put(`/users/${id}`, payload));
        } else {
            ({ ok } = await DB.post('/users', payload));
        }

        if (ok) {
            closeUserModal();
            loadUsers();
            showToast(id ? 'Account updated successfully!' : 'Account added successfully!', 'success');
            return;
        }
    } catch { /* demo fallback */ }

    // ── Demo mode: update local array ─────────────────────
    if (id) {
        const idx = _demoUsers.findIndex(u => u.id === parseInt(id));
        if (idx !== -1) {
            _demoUsers[idx] = { ..._demoUsers[idx], employeeId: empId, fullName, email, status };
        }
    } else {
        _demoUsers.push({ id: _nextId++, employeeId: empId, fullName, email, status });
    }

    closeUserModal();
    loadUsers();
    showToast(id ? 'Account updated (demo mode).' : 'Account added (demo mode).', 'success');
}

// ── 6. Toggle Active / Inactive ──────────────────────────
async function toggleUserStatus(id, currentStatus) {
    const newStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    const confirmed = confirm(
        `Set this account to "${newStatus}"?\n\n` +
        (newStatus === 'Inactive' ? 'The user will no longer be able to log in.' : 'The user will be able to log in again.')
    );
    if (!confirmed) return;

    try {
        const { ok } = await DB.put(`/users/${id}/status`, { Status: newStatus });
        if (ok) { loadUsers(); return; }
    } catch { /* demo fallback */ }

    // Demo mode
    const user = _demoUsers.find(u => u.id === id);
    if (user) user.status = newStatus;
    loadUsers();
}

// ── Helper: escape HTML to prevent XSS ───────────────────
function escapeHtml(str) {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
