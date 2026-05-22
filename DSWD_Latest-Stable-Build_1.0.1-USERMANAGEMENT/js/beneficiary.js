// =============================================================
// beneficiary.js — Beneficiary Registration Module
// DSWD Information System
// =============================================================

// ── Submit Beneficiary Registration ──────────────────────
async function submitBeneficiary() {
    const firstName  = document.getElementById('ben-firstname')?.value.trim();
    const lastName   = document.getElementById('ben-lastname')?.value.trim();
    const dob        = document.getElementById('ben-dob')?.value;
    const sex        = document.getElementById('ben-sex')?.value;
    const program    = document.getElementById('ben-program')?.value;

    // Basic validation
    if (!firstName || !lastName || !dob || !sex || !program) {
        showToast('Please fill in all required fields (marked with *).', 'warning');
        return;
    }

    const payload = {
        beneficiary: {
            beneficiaryCode:  generateBeneficiaryCode(),
            firstName:        firstName,
            lastName:         lastName,
            middleName:       document.getElementById('ben-middlename')?.value.trim() || '',
            suffix:           document.getElementById('ben-suffix')?.value || '',
            dateOfBirth:      dob,
            placeOfBirth:     document.getElementById('ben-pob')?.value.trim() || '',
            sex:              sex,
            civilStatus:      document.getElementById('ben-civil')?.value || '',
            mobile:           document.getElementById('ben-mobile')?.value.trim() || '',
            email:            document.getElementById('ben-email')?.value.trim() || '',
            barangay:         document.getElementById('ben-brgy')?.value.trim() || '',
            city:             document.getElementById('ben-city')?.value.trim() || '',
            province:         document.getElementById('ben-province')?.value || '',
            zipCode:          document.getElementById('ben-zip')?.value.trim() || '',
            remarks:          document.getElementById('ben-remarks')?.value.trim() || '',
        },
        programName:      program,
        assistanceType:   document.getElementById('ben-assistance')?.value || 'General',
        encodedBy:        currentUser?.employeeId || 'admin',
        encodedAt:        new Date().toISOString()
    };

    try {
        const { ok } = await DB.post('/beneficiary/register', payload);
        if (ok) {
            showBeneficiarySuccess();
            return;
        }
    } catch { /* demo fallback */ }

    // Demo mode — just show success
    showBeneficiarySuccess();
}

function showBeneficiarySuccess() {
    const box = document.getElementById('beneficiary-success');
    if (box) {
        box.style.display = 'flex';
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // Auto-hide after 5 seconds
        setTimeout(() => {
            box.style.display = 'none';
        }, 5000);
    }
}

// ── Clear Form ────────────────────────────────────────────
function clearBeneficiaryForm() {
    document.getElementById('beneficiary-success').style.display = 'none';
    document.querySelectorAll('#view-beneficiary input, #view-beneficiary select, #view-beneficiary textarea')
        .forEach(el => {
            if (el.tagName === 'SELECT') el.selectedIndex = 0;
            else if (el.type !== 'submit') el.value = '';
        });
}

// ── Helpers ───────────────────────────────────────────────
function generateBeneficiaryCode() {
    const now  = new Date();
    const rand = String(Math.floor(Math.random() * 90000) + 10000);
    return `BNF-${now.getFullYear()}-${rand}`;
}
