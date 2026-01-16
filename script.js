let data = [];
let seedType = "";

function updateSeedType() {
    const input = document.getElementById("topSeedType").value.trim();
    seedType = input;
    const display = document.getElementById("seedTypeDisplay");
    if (seedType) {
        display.innerHTML = `Seed Type: <strong>${escapeHtml(seedType)}</strong>`;
    } else {
        display.innerHTML = `Seed Type: <em>Not set</em>`;
    }
}

function addEntry() {
    const farmerName = document.getElementById("farmerName").value.trim();
    const bags = document.getElementById("bags").value;

    if (!seedType) {
        alert("Please set the top Seed Type first (this will also be the downloaded filename).");
        return;
    }

    if (!farmerName || !bags) {
        alert("Please fill all fields");
        return;
    }

    const entry = { farmerName, bags };
    data.push(entry);

    const row = `
        <tr>
            <td>${escapeHtml(farmerName)}</td>
            <td>${escapeHtml(bags)}</td>
        </tr>
    `;
    document.getElementById("tableBody").innerHTML += row;

    // Update running total
    updateTotal();

    document.getElementById("farmerName").value = "";
    document.getElementById("bags").value = "";
}

function downloadExcel() {
    if (!seedType) {
        alert("Set the Seed Type first — the downloaded file will be named after it.");
        return;
    }
    if (data.length === 0) {
        alert("No data to export");
        return;
    }

    // Map data to desired column labels
    const exportData = data.map(item => ({ "Farmer Name": item.farmerName, "Bags Taken": Number(item.bags) }));

    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    // Sheet name must be <= 31 chars and cannot contain some chars
    const safeSheetName = sanitizeSheetName(seedType || "Sheet1");
    XLSX.utils.book_append_sheet(workbook, worksheet, safeSheetName);

    const safeFileName = makeSafeFileName(seedType) + ".xlsx";
    XLSX.writeFile(workbook, safeFileName);
}

function updateTotal() {
    const total = data.reduce((sum, item) => {
        const n = Number(item.bags);
        return sum + (isNaN(n) ? 0 : n);
    }, 0);
    document.getElementById("totalBags").textContent = total;
}

// Helpers
function makeSafeFileName(name) {
    // Replace characters not allowed in file names on Windows
    return name.replace(/[\\/:*?"<>|]/g, "-").trim() || "seed_report";
}

function sanitizeSheetName(name) {
    let s = name.replace(/[\\/:*?"<>|]/g, "-").slice(0, 31);
    return s || "Sheet1";
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
