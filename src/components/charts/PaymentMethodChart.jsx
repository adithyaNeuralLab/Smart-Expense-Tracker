import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { PAYMENT_COLORS, formatCompactCurrency, formatCurrency } from '../../utils/constants';

export default function PaymentMethodChart({ data }) {
  const chartData = data.map((d) => ({
    method: d.paymentMethod,
    total: d.total,
    count: d.count,
    color: PAYMENT_COLORS[d.paymentMethod] || '#64748b',
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 16, left: 20, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
        <XAxis
          type="number"
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          stroke="#94a3b8"
          tickFormatter={(v) => formatCompactCurrency(v)}
        />
        <YAxis
          type="category"
          dataKey="method"
          width={95}
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          stroke="#94a3b8"
        />
        <Tooltip
          formatter={(value) => formatCurrency(value)}
          contentStyle={{ borderRadius: '0.75rem', borderColor: '#cbd5e1', fontSize: '12px' }}
        />
        <Bar dataKey="total" name="Spent" radius={[0, 4, 4, 0]}>
          {chartData.map((entry) => (
            <Cell key={entry.method} fill={entry.color} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
