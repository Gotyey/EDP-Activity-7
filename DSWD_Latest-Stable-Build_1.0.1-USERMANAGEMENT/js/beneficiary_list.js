async function loadBeneficiaryList() {
    const search = document.getElementById('ben-list-search')?.value || '';
    const tbody = document.getElementById('ben-list-table-body');
    const emptyMsg = document.getElementById('ben-list-table-empty');
    if (!tbody) return;

    tbody.innerHTML = '';
    if (emptyMsg) emptyMsg.style.display = 'none';

    try {
        const { ok, data } = await DB.get(`/beneficiary?search=${encodeURIComponent(search)}`);
        if (!ok || !Array.isArray(data) || data.length === 0) {
            if (emptyMsg) emptyMsg.style.display = 'flex';
            return;
        }

        data.forEach(b => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="font-family:monospace; font-weight:600; color:var(--dswd-blue)">${b.beneficiaryCode}</td>
                <td>${b.lastName}, ${b.firstName}</td>
                <td><span class="badge" style="background:#f1f3f4">${b.sex}</span></td>
                <td><span class="badge badge-green">${b.programName}</span></td>
                <td style="font-size:0.9em; color:#666">${b.city}, ${b.province}</td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error("Failed to load beneficiaries", err);
        if (emptyMsg) emptyMsg.style.display = 'flex';
    }
}
