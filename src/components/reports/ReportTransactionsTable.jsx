import { formatCurrency, formatDate } from '../../utils/constants';

export default function ReportTransactionsTable({ incomes, expenses }) {
  const combined = [
    ...incomes.map((i) => ({ ...i, kind: 'Income', label: i.source })),
    ...expenses.map((e) => ({ ...e, kind: 'Expense', label: e.category })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="p-5 border-b border-slate-100 dark:border-slate-800">
        <h3 className="font-semibold text-slate-800 dark:text-slate-100">Transactions</h3>
      </div>
      <div tabIndex={0} role="region" aria-labelledby="report-txns-caption" className="table-wrapper">
        <table className="w-full">
          <caption id="report-txns-caption" className="sr-only">Report transactions</caption>
          <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700">
            <tr>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Date</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Type</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Category/Source</th>
              <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Description</th>
              <th scope="col" className="px-4 py-3 text-right text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {combined.length === 0 ? (
              <tr>
                <td colSpan={5} className="text-center py-8 text-slate-400 text-sm">
                  No transactions in this period.
                </td>
              </tr>
            ) : (
              combined.map((item) => (
                <tr key={`${item.kind}-${item._id}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap">
                    {formatDate(item.date)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        item.kind === 'Income'
                          ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300'
                          : 'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300'
                      }`}
                    >
                      {item.kind}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">{item.label}</td>
                  <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300">{item.description || '—'}</td>
                  <td
                    className={`px-4 py-3 text-sm font-semibold text-right whitespace-nowrap tabular-nums ${
                      item.kind === 'Income'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}
                  >
                    {formatCurrency(item.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
