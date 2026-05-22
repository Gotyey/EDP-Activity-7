async function loadAssistance() {
    const tbody = document.getElementById('assistance-table-body');
    const emptyMsg = document.getElementById('assistance-table-empty');
    if (!tbody) return;

    tbody.innerHTML = '';
    if (emptyMsg) emptyMsg.style.display = 'none';

    try {
        const { ok, data } = await DB.get('/assistance');
        if (!ok || !Array.isArray(data) || data.length === 0) {
            if (emptyMsg) emptyMsg.style.display = 'flex';
            return;
        }

        data.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${item.assistanceDate}</td>
                <td>${item.beneficiaryName}</td>
                <td style="font-weight:600; color:var(--dswd-red)">₱${parseFloat(item.amount).toLocaleString()}</td>
                <td>${item.distributorName}</td>
                <td style="font-size:0.9em; color:#666">${item.remarks}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error("Failed to load assistance", err);
        if (emptyMsg) emptyMsg.style.display = 'flex';
    }
}

function showAddAssistanceModal() {
    document.getElementById('assistance-modal').style.display = 'block';
    document.getElementById('modal-overlay').classList.add('active');
    loadBeneficiaryOptions();
}

function closeAssistanceModal() {
    document.getElementById('assistance-modal').style.display = 'none';
    document.getElementById('modal-overlay').classList.remove('active');
}

async function loadBeneficiaryOptions() {
    try {
        const { ok, data } = await DB.get('/beneficiary');
        if (!ok) return;

        const select = document.getElementById('asst-beneficiary');
        select.innerHTML = '<option value="">Select a beneficiary...</option>';
        data.forEach(b => {
            const opt = document.createElement('option');
            opt.value = b.id;
            opt.textContent = `${b.lastName}, ${b.firstName} (${b.beneficiaryCode})`;
            select.appendChild(opt);
        });
    } catch (err) {
        console.error("Failed to load beneficiaries", err);
    }
}

async function saveAssistance() {
    const bid = document.getElementById('asst-beneficiary').value;
    const amt = document.getElementById('asst-amount').value;
    const date = document.getElementById('asst-date').value;
    const rmk = document.getElementById('asst-remarks').value;

    if (!bid || !amt || !date) {
        showToast("Please fill in all required fields.", 'warning');
        return;
    }

    const currentUser = JSON.parse(localStorage.getItem('dswd_user') || '{}');

    try {
        const { ok, data } = await DB.post('/assistance/record', {
            beneficiaryId: parseInt(bid),
            amount: parseFloat(amt),
            assistanceDate: date,
            distributedBy: currentUser.id || 1,
            remarks: rmk
        });

        if (ok) {
            showToast("Assistance recorded successfully.", 'success');
            closeAssistanceModal();
            loadAssistance();
        } else {
            showToast("Error: " + (data.message || "Unknown error"), 'error');
        }
    } catch (err) {
        showToast("Server connection failed. Make sure the backend is running.", 'error');
    }
}

