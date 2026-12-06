export function sanitizeCsvCell(value) {
  const str = String(value ?? '');
  // Prevent spreadsheet formula injection (CWE-1236)
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function buildCsvContent(headers, rows) {
  const encodeRow = (row) =>
    row.map((cell) => `"${sanitizeCsvCell(cell).replace(/"/g, '""')}"`).join(',');
  return [encodeRow(headers), ...rows.map(encodeRow)].join('\n');
}

export function downloadCsvFile(filename, headers, rows) {
  const csv = buildCsvContent(headers, rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
