let selectedReportType = "Beneficiary Report";

function selectReportType(btn) {
    document.querySelectorAll('.report-type-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');
    selectedReportType = btn.querySelector('.report-type-name').textContent;
}

async function previewReportData() {
    const head = document.getElementById('report-grid-head');
    const body = document.getElementById('report-grid-body');
    
    head.innerHTML = '<tr><th>Loading data preview...</th></tr>';
    body.innerHTML = '';

    try {
        let endpoint = "";
        if (selectedReportType === "Beneficiary Report") endpoint = "/beneficiary";
        else if (selectedReportType === "Financial Summary") endpoint = "/assistance";
        else if (selectedReportType === "Program Compliance") endpoint = "/inventory";
        else endpoint = "/beneficiary";

        const { ok, data } = await DB.get(endpoint);
        if (!ok || data.length === 0) {
            head.innerHTML = '<tr><th>No records found for this report.</th></tr>';
            return;
        }

        // Generate Headers
        const first = data[0];
        let hRow = '<tr>';
        Object.keys(first).forEach(key => {
            hRow += `<th>${key.replace(/([A-Z])/g, ' $1').toUpperCase()}</th>`;
        });
        hRow += '</tr>';
        head.innerHTML = hRow;

        // Generate Rows
        data.slice(0, 10).forEach(item => {
            let bRow = '<tr>';
            Object.values(item).forEach(val => {
                bRow += `<td>${val}</td>`;
            });
            bRow += '</tr>';
            body.innerHTML += bRow;
        });

        if (data.length > 10) {
            body.innerHTML += `<tr><td colspan="${Object.keys(first).length}" style="text-align:center; color:#888; font-style:italic">... showing only first 10 records for preview ...</td></tr>`;
        }

    } catch (err) {
        head.innerHTML = '<tr><th style="color:red">Failed to load preview data.</th></tr>';
    }
}

async function generateReport() {
    const currentUser = JSON.parse(localStorage.getItem('dswd_user') || '{}');
    const filter = {
        reportType: selectedReportType,
        generatedBy: currentUser.fullName || "System Admin",
        dateFrom: "",
        dateTo: "",
        program: "All",
        status: "All"
    };

    try {
        // Direct fetch for blob handling as DB class currently returns JSON
        const response = await fetch(`${DB.API_BASE}/report/export/excel`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(filter)
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `DSWD_${selectedReportType.replace(/ /g, '_')}_${new Date().toISOString().slice(0,10)}.xlsx`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            
            document.getElementById('report-generated').style.display = 'block';
            setTimeout(() => {
                document.getElementById('report-generated').style.display = 'none';
            }, 5000);
        } else {
            showToast("Failed to generate Excel report.", 'error');
        }
    } catch (err) {
        console.error(err);
        showToast("Server error during report generation.", 'error');
    }
}

function resetReportView() {
    document.getElementById('report-grid-head').innerHTML = '<tr><th>Select report type to view data...</th></tr>';
    document.getElementById('report-grid-body').innerHTML = '';
}
