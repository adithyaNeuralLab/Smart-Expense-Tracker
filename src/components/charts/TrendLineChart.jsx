import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { formatCompactCurrency, formatCurrency } from '../../utils/constants';

export default function TrendLineChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <defs>
          <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
            <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
        <XAxis
          dataKey="day"
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          stroke="#94a3b8"
          label={{ value: 'Day of Month', position: 'insideBottom', offset: -2, fontSize: 11, fill: '#94a3b8' }}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          stroke="#94a3b8"
          tickFormatter={(v) => formatCompactCurrency(v)}
        />
        <Tooltip
          formatter={(value) => formatCurrency(value)}
          labelFormatter={(label) => `Day ${label}`}
          contentStyle={{ borderRadius: '0.75rem', borderColor: '#cbd5e1', fontSize: '12px' }}
        />
        <Area
          type="monotone"
          dataKey="total"
          name="Expenses"
          stroke="#10b981"
          strokeWidth={2.5}
          fill="url(#trendGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
