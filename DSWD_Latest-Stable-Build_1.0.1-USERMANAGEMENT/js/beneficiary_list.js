async function loadBeneficiaryList() {
    const search = document.getElementById('ben-list-search')?.value || '';
    try {
        const { ok, data } = await DB.get(`/beneficiary?search=${encodeURIComponent(search)}`);
        if (!ok) return;

        const tbody = document.getElementById('ben-list-table-body');
        tbody.innerHTML = '';

        if (data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:20px; color:#888;">No beneficiaries found.</td></tr>';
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
    }
}
