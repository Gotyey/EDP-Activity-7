async function loadInventory() {
    const tbody = document.getElementById('inventory-table-body');
    const emptyMsg = document.getElementById('inventory-table-empty');
    if (!tbody) return;

    tbody.innerHTML = '';
    if (emptyMsg) emptyMsg.style.display = 'none';

    try {
        const { ok, data } = await DB.get('/inventory');
        if (!ok || !Array.isArray(data) || data.length === 0) {
            if (emptyMsg) emptyMsg.style.display = 'flex';
            return;
        }

        data.forEach(item => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-weight:600">${item.itemName}</td>
                <td><span class="badge" style="background:#e8f0fe; color:#003087">${item.quantity}</span></td>
                <td>${item.unit}</td>
                <td>${item.receivedDate}</td>
                <td>${item.recorderName}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error("Failed to load inventory", err);
        if (emptyMsg) emptyMsg.style.display = 'flex';
    }
}

function showAddInventoryModal() {
    document.getElementById('inventory-modal').style.display = 'block';
    document.getElementById('modal-overlay').classList.add('active');
}

function closeInventoryModal() {
    document.getElementById('inventory-modal').style.display = 'none';
    document.getElementById('modal-overlay').classList.remove('active');
}

async function saveInventory() {
    const name = document.getElementById('inv-name').value;
    const qty = document.getElementById('inv-qty').value;
    const unit = document.getElementById('inv-unit').value;
    const date = document.getElementById('inv-date').value;

    if (!name || !qty || !unit || !date) {
        showToast("Please fill in all required fields.", 'warning');
        return;
    }

    const currentUser = JSON.parse(localStorage.getItem('dswd_user') || '{}');

    try {
        const { ok, data } = await DB.post('/inventory/add', {
            itemName: name,
            quantity: parseInt(qty),
            unit: unit,
            receivedDate: date,
            recordedBy: currentUser.id || 1
        });

        if (ok) {
            showToast("Inventory entry saved.", 'success');
            closeInventoryModal();
            loadInventory();
        } else {
            showToast("Error: " + (data.message || "Unknown error"), 'error');
        }
    } catch (err) {
        showToast("Server connection failed. Make sure the backend is running.", 'error');
    }
}

