import { useEffect, useState } from 'react';
import { Calendar as CalendarIcon } from 'lucide-react';
import { aiService } from '../services/services';
import { currentMonth, currentYear, formatCurrency, monthName } from '../utils/constants';

const KIND_STYLES = {
  income: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300',
  bill: 'bg-red-100 dark:bg-red-950/70 text-red-700 dark:text-red-300',
  emi: 'bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300',
  goal: 'bg-blue-100 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300',
};

export default function CalendarPage() {
  const [month, setMonth] = useState(currentMonth());
  const [year, setYear] = useState(currentYear());
  const [cal, setCal] = useState(null);

  useEffect(() => {
    aiService.calendar({ month, year }).then(setCal);
  }, [month, year]);

  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const days = Array.from({ length: cal?.daysInMonth || 30 }, (_, i) => i + 1);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Financial Calendar</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
            Upcoming EMIs, recurring bills, salary credits, and savings milestones
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Calendar month"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm"
          >
            {Array.from({ length: 12 }).map((_, i) => (
              <option key={i} value={i + 1}>{monthName(i)}</option>
            ))}
          </select>
          <input
            aria-label="Calendar year"
            type="number"
            min="2000"
            max="2100"
            value={year}
            onChange={(e) => setYear(Number(e.target.value) || currentYear())}
            className="w-24 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-lg text-sm"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 overflow-x-auto">
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-semibold text-slate-500 pb-2 min-w-[640px]">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <div key={d}>{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-2 min-w-[640px]">
          {Array.from({ length: firstWeekday }).map((_, i) => (
            <div key={`empty-${i}`} className="min-h-24 rounded-xl bg-slate-50/50 dark:bg-slate-800/20" />
          ))}
          {days.map((day) => {
            const dayEvents = (cal?.events || []).filter((e) => e.day === day);
            return (
              <div key={day} className="min-h-24 rounded-xl border border-slate-100 dark:border-slate-800 p-2 space-y-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{day}</span>
                {dayEvents.map((ev) => (
                  <div key={ev.id} className={`px-1.5 py-1 rounded text-[11px] font-medium truncate ${KIND_STYLES[ev.kind] || KIND_STYLES.bill}`} title={`${ev.title} (${formatCurrency(ev.amount)})`}>
                    {ev.title} · {formatCurrency(ev.amount)}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5">
        <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-sm mb-3 flex items-center gap-2">
          <CalendarIcon className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          Scheduled Events in {monthName(month - 1)} {year}
        </h2>
        {!cal?.events?.length ? (
          <p className="text-xs text-slate-400">No scheduled bills, EMIs, or goal milestones this month.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {cal.events.map((ev) => (
              <li key={ev.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className={`text-[11px] px-2 py-0.5 rounded-full font-medium mr-2 uppercase ${KIND_STYLES[ev.kind]}`}>{ev.kind}</span>
                  <span className="font-medium text-slate-800 dark:text-slate-100">{ev.title}</span>
                  <span className="text-xs text-slate-500 ml-2">{ev.date}</span>
                </div>
                <span className="font-semibold tabular-nums">{formatCurrency(ev.amount)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
