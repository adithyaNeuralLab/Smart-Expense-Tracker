import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts';
import { formatCompactCurrency, formatCurrency } from '../../utils/constants';

export default function BudgetBarChart({ data }) {
  const chartData = data.map((d) => ({
    category: d.category,
    Budget: d.budget,
    Actual: d.actual,
    over: d.actual > d.budget,
  }));

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
        <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#94a3b8' }} stroke="#94a3b8" />
        <YAxis
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          stroke="#94a3b8"
          tickFormatter={(v) => formatCompactCurrency(v)}
        />
        <Tooltip
          formatter={(value) => formatCurrency(value)}
          contentStyle={{ borderRadius: '0.75rem', borderColor: '#cbd5e1', fontSize: '12px' }}
        />
        <Legend wrapperStyle={{ fontSize: '12px' }} />
        <Bar dataKey="Budget" fill="#94a3b8" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Actual" radius={[4, 4, 0, 0]}>
          {chartData.map((entry) => (
            <Cell key={entry.category} fill={entry.over ? '#ef4444' : '#10b981'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
