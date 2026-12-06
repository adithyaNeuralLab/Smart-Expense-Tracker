import { jsPDF } from 'jspdf';
import { sanitizeCsvCell } from './csv';
import { formatDate } from './constants';

function escapeXml(str) {
  return String(sanitizeCsvCell(str))
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function downloadExcelReport(filename, reportData) {
  const rowsXml = (rows) =>
    rows
      .map(
        (r) =>
          `<Row>${r
            .map((cell) => {
              const isNum = typeof cell === 'number' && Number.isFinite(cell);
              return `<Cell><Data ss:Type="${isNum ? 'Number' : 'String'}">${escapeXml(cell)}</Data></Cell>`;
            })
            .join('')}</Row>`
      )
      .join('');

  const summaryRows = [
    ['Smart Expense Tracker Report', reportData.label],
    ['Total Income', reportData.totalIncome],
    ['Total Expenses', reportData.totalExpenses],
    ['Net Savings', reportData.savings],
    ['Savings Rate (%)', Math.round(reportData.savingsRate)],
    ['Avg Daily Spend', Math.round(reportData.avgDaily)],
  ];

  const txRows = [
    ['Type', 'Date', 'Category / Source', 'Description', 'Payment Method', 'Amount'],
    ...reportData.expenses.map((e) => [
      'Expense',
      formatDate(e.date),
      e.category,
      e.description || '',
      e.paymentMethod,
      Number(e.amount),
    ]),
    ...reportData.incomes.map((i) => [
      'Income',
      formatDate(i.date),
      i.source,
      i.description || '',
      '',
      Number(i.amount),
    ]),
  ];

  const taxRows = [
    ['Category', 'Transactions', 'Category Total', 'Recorded Tax'],
    ...reportData.categories.map((c) => [c.category, c.count, Number(c.total), 0]),
  ];

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Worksheet ss:Name="Summary"><Table>${rowsXml(summaryRows)}</Table></Worksheet>
  <Worksheet ss:Name="Transactions"><Table>${rowsXml(txRows)}</Table></Worksheet>
  <Worksheet ss:Name="Categories"><Table>${rowsXml(taxRows)}</Table></Worksheet>
</Workbook>`;

  const blob = new Blob([xml], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadPdfReport(filename, reportData, formatCurrencyFn) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  let y = 48;

  doc.setFontSize(18);
  doc.setTextColor(5, 150, 105);
  doc.text('Smart Expense Tracker — Financial Report', 40, y);
  y += 22;

  doc.setFontSize(11);
  doc.setTextColor(71, 85, 105);
  doc.text(`Period: ${reportData.label}   |   Transactions: ${reportData.transactionCount}`, 40, y);
  y += 26;

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(12);
  doc.text(`Total Income: ${formatCurrencyFn(reportData.totalIncome)}`, 40, y);
  doc.text(`Total Expenses: ${formatCurrencyFn(reportData.totalExpenses)}`, 230, y);
  y += 18;
  doc.text(`Net Savings: ${formatCurrencyFn(reportData.savings)} (${Math.round(reportData.savingsRate)}%)`, 40, y);
  doc.text(`Avg Daily Spend: ${formatCurrencyFn(reportData.avgDaily)}`, 230, y);
  y += 28;

  doc.setFontSize(13);
  doc.text('Category Breakdown', 40, y);
  y += 18;
  doc.setFontSize(10);
  for (const cat of reportData.categories.slice(0, 12)) {
    doc.text(`${cat.category} (${cat.count} txns): ${formatCurrencyFn(cat.total)}`, 48, y);
    y += 15;
  }

  y += 14;
  doc.setFontSize(13);
  doc.text('Recent Transactions', 40, y);
  y += 18;
  doc.setFontSize(9);

  const combined = [
    ...reportData.expenses.map((e) => ({ kind: 'Expense', date: e.date, label: e.category, desc: e.description || e.merchant || '—', amt: e.amount })),
    ...reportData.incomes.map((i) => ({ kind: 'Income', date: i.date, label: i.source, desc: i.description || '—', amt: i.amount })),
  ].slice(0, 28);

  for (const row of combined) {
    if (y > 780) {
      doc.addPage();
      y = 48;
    }
    const line = `${formatDate(row.date)} | ${row.kind} | ${row.label} | ${String(row.desc).slice(0, 32)} | ${formatCurrencyFn(row.amt)}`;
    doc.text(line, 40, y);
    y += 14;
  }

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}
