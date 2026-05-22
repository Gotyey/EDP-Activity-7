// =============================================================
// auth.js — Authentication Module
// Handles: Login, Logout, Password Recovery (3-step)
// DSWD Information System
// =============================================================

// ── Auth State ────────────────────────────────────────────────
let isLoggedIn  = false;
let currentUser = null;

// ── Recovery State ────────────────────────────────────────────
let _recoveryEmployeeId = '';
let _recoveryResetToken = '';

// ── Login ─────────────────────────────────────────────────────
async function doLogin() {
    const employeeId = document.getElementById('login-user')?.value.trim();
    const password   = document.getElementById('login-pass')?.value.trim();

    if (!employeeId || !password) {
        showLoginError('Please enter your Employee ID and password.');
        return;
    }

    hideLoginError();

    try {
        const { ok, data } = await DB.post('/auth/login', {
            EmployeeId: employeeId,
            Password:   password
        });

        if (ok) {
            currentUser = data.user || { fullName: 'Admin', role: 'System Administrator', employeeId };
            onLoginSuccess();
        } else {
            showLoginError(data.message || 'Invalid credentials or inactive account.');
        }

    } catch (err) {
        // ── DEMO MODE (no backend running) ──────────────────
        if (employeeId === 'admin' && password === 'admin123') {
            currentUser = {
                fullName:   'System Administrator',
                role:       'System Administrator',
                employeeId: 'admin'
            };
            onLoginSuccess();
        } else {
            showLoginError('Demo mode: use Employee ID "admin" / Password "admin123". (Server not connected)');
        }
    }
}

function onLoginSuccess() {
    isLoggedIn = true;
    document.body.classList.remove('no-auth');

    if (currentUser) {
        const initials = currentUser.fullName
            .split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

        const avatarEl = document.getElementById('sidebar-avatar');
        const nameEl   = document.getElementById('sidebar-username');
        const roleEl   = document.getElementById('sidebar-role');

        if (avatarEl) avatarEl.textContent = initials;
        if (nameEl)   nameEl.textContent   = currentUser.fullName;
        if (roleEl)   roleEl.textContent   = currentUser.role || 'Staff';
    }

    sidebarOpen = true;
    document.getElementById('sidebar')?.classList.remove('collapsed');
    showView('dashboard');
    setDate();
}

function showLoginError(msg) {
    const errBox = document.getElementById('login-error');
    const errMsg = document.getElementById('login-error-msg');
    if (errBox) errBox.style.display = 'flex';
    if (errMsg) errMsg.textContent   = msg;
}

function hideLoginError() {
    const errBox = document.getElementById('login-error');
    if (errBox) errBox.style.display = 'none';
}

// ── Logout ────────────────────────────────────────────────────
function logout() {
    isLoggedIn  = false;
    currentUser = null;
    sidebarOpen = false;

    document.body.classList.add('no-auth');
    document.getElementById('sidebar')?.classList.add('collapsed');

    document.getElementById('login-user').value = '';
    document.getElementById('login-pass').value = '';

    hideLoginError();
    showView('login');
}

// ── Toggle Password Visibility ────────────────────────────────
function togglePassword(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;

    if (input.type === 'password') {
        input.type = 'text';
        btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
            <line x1="1" y1="1" x2="23" y2="23"/>
        </svg>`;
    } else {
        input.type = 'password';
        btn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
        </svg>`;
    }
}

// =============================================================
// PASSWORD RECOVERY — 3-Step Flow
//
//  Step 1 (recovery-step-1): Enter Employee ID → fetch clue
//  Step 2 (recovery-step-2): See question, type answer → verify
//  Step 3 (recovery-step-3): Type new password → save
// =============================================================

function showRecovery() {
    // Reset all steps
    _recoveryEmployeeId = '';
    _recoveryResetToken = '';
    recoveryShowStep(1);
    document.getElementById('recovery-empid').value    = '';
    document.getElementById('recovery-answer').value   = '';
    document.getElementById('recovery-newpass').value  = '';
    document.getElementById('recovery-newpass2').value = '';
    recoveryHideError();
    showView('recovery');
}

function recoveryShowStep(n) {
    [1, 2, 3].forEach(i => {
        const el = document.getElementById(`recovery-step-${i}`);
        if (el) el.style.display = (i === n) ? 'block' : 'none';
    });
}

function recoveryHideError() {
    const el = document.getElementById('recovery-error');
    if (el) el.style.display = 'none';
}

function recoveryShowError(msg) {
    const el  = document.getElementById('recovery-error');
    const txt = document.getElementById('recovery-error-msg');
    if (el)  el.style.display  = 'flex';
    if (txt) txt.textContent   = msg;
}

// ── Step 1: Look up the Employee ID and return the clue ───────
async function recoveryFetchQuestion() {
    const empId = document.getElementById('recovery-empid')?.value.trim();
    if (!empId) { recoveryShowError('Please enter your Employee ID.'); return; }

    recoveryHideError();

    try {
        const { ok, data } = await DB.post('/auth/recovery/question', { EmployeeId: empId });

        if (ok && data.question) {
            _recoveryEmployeeId = empId;
            document.getElementById('recovery-question-text').textContent = data.question;
            recoveryShowStep(2);
        } else {
            recoveryShowError(data.message || 'Employee ID not found.');
        }

    } catch {
        // Demo fallback — works without a backend
        if (empId === 'admin') {
            _recoveryEmployeeId = empId;
            document.getElementById('recovery-question-text').textContent =
                'What is the name of the city where you were born?';
            recoveryShowStep(2);
        } else {
            recoveryShowError('Demo mode: try Employee ID "admin". (Server not connected)');
        }
    }
}

// ── Step 2: Verify the answer ─────────────────────────────────
async function recoveryVerifyAnswer() {
    const answer = document.getElementById('recovery-answer')?.value.trim();
    if (!answer) { recoveryShowError('Please enter your answer.'); return; }

    recoveryHideError();

    try {
        const { ok, data } = await DB.post('/auth/recovery/verify', {
            EmployeeId: _recoveryEmployeeId,
            Answer:     answer
        });

        if (ok && data.resetToken) {
            _recoveryResetToken = data.resetToken;
            recoveryShowStep(3);
        } else {
            recoveryShowError(data.message || 'Incorrect answer. Please try again.');
        }

    } catch {
        // Demo fallback
        if (answer.toLowerCase() === 'naga') {
            _recoveryResetToken = 'demo-token';
            recoveryShowStep(3);
        } else {
            recoveryShowError('Incorrect answer. (Demo: answer is "naga")');
        }
    }
}

// ── Step 3: Save the new password ─────────────────────────────
async function recoveryResetPassword() {
    const newPass  = document.getElementById('recovery-newpass')?.value.trim();
    const confirm  = document.getElementById('recovery-newpass2')?.value.trim();

    if (!newPass)            { recoveryShowError('Please enter a new password.'); return; }
    if (newPass !== confirm) { recoveryShowError('Passwords do not match.'); return; }
    if (newPass.length < 6)  { recoveryShowError('Password must be at least 6 characters.'); return; }

    recoveryHideError();

    try {
        const { ok, data } = await DB.post('/auth/recovery/reset', {
            ResetToken:  _recoveryResetToken,
            NewPassword: newPass
        });

        if (ok) {
            recoveryShowSuccess();
        } else {
            recoveryShowError(data.message || 'Could not reset password. Please start over.');
        }

    } catch {
        // Demo fallback
        recoveryShowSuccess();
    }
}

function recoveryShowSuccess() {
    const box = document.getElementById('recovery-success');
    if (box) box.style.display = 'flex';

    // Auto-redirect to login after 3 seconds
    setTimeout(() => {
        box.style.display = 'none';
        showView('login');
    }, 3000);
}
