async function loadInventory() {
    try {
        const { ok, data } = await DB.get('/inventory');
        if (!ok) return;

        const tbody = document.getElementById('inventory-table-body');
        tbody.innerHTML = '';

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
    }
}

function showAddInventoryModal() {
    document.getElementById('inventory-modal').style.display = 'block';
    document.getElementById('modal-overlay').style.display = 'block';
}

function closeInventoryModal() {
    document.getElementById('inventory-modal').style.display = 'none';
    document.getElementById('modal-overlay').style.display = 'none';
}

async function saveInventory() {
    const name = document.getElementById('inv-name').value;
    const qty = document.getElementById('inv-qty').value;
    const unit = document.getElementById('inv-unit').value;
    const date = document.getElementById('inv-date').value;

    if (!name || !qty || !unit || !date) {
        alert("Please fill in all required fields.");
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
            alert("Inventory entry saved.");
            closeInventoryModal();
            loadInventory();
        } else {
            alert("Error: " + (data.message || "Unknown error"));
        }
    } catch (err) {
        alert("Server connection failed. Make sure the backend is running at " + DB.API_BASE);
    }
}
