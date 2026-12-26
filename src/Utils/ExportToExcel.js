const escapeCell = (value) => {
    if (value === null || value === undefined) {
        return '';
    }
    const text = typeof value === 'object' ? JSON.stringify(value) : String(value);
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const exportToCsv = (data, filename = 'export') => {
    const rows = Array.isArray(data) ? data : [];
    const headers = [];
    rows.forEach((row) => {
        if (row && typeof row === 'object') {
            Object.keys(row).forEach((key) => {
                if (!headers.includes(key)) {
                    headers.push(key);
                }
            });
        }
    });

    const lines = [headers.map(escapeCell).join(',')];
    rows.forEach((row) => {
        if (row && typeof row === 'object') {
            lines.push(headers.map((header) => escapeCell(row[header])).join(','));
        } else {
            lines.push(escapeCell(row));
        }
    });

    const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

// Kept as an alias so existing callers keep working; exports CSV (opens in Excel).
export const exportToExcel = exportToCsv;
