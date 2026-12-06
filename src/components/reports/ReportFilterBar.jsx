export default function ReportFilterBar({
  reportType,
  onReportTypeChange,
  customStart,
  onCustomStartChange,
  customEnd,
  onCustomEndChange,
  onGenerate,
}) {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 no-print">
      <div className="flex flex-col sm:flex-row sm:items-end gap-4">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">Report Period</p>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Report period">
            {[
              { value: 'current', label: 'Current Month' },
              { value: 'previous', label: 'Previous Month' },
              { value: 'custom', label: 'Custom Range' },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                aria-pressed={reportType === opt.value}
                onClick={() => onReportTypeChange(opt.value)}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                  reportType === opt.value
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        {reportType === 'custom' && (
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label htmlFor="report-start" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Start Date
              </label>
              <input
                id="report-start"
                type="date"
                value={customStart}
                onChange={(e) => onCustomStartChange(e.target.value)}
                className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
              />
            </div>
            <div>
              <label htmlFor="report-end" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                End Date
              </label>
              <input
                id="report-end"
                type="date"
                value={customEnd}
                onChange={(e) => onCustomEndChange(e.target.value)}
                className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-lg text-sm"
              />
            </div>
            <button
              type="button"
              onClick={onGenerate}
              className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
            >
              Generate
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
