import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#00C2FF', '#7C3AED'];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const { name, value, percent } = payload[0].payload;
    return (
      <div style={{
        background: '#1A1A2E',
        border: '1px solid #334155',
        borderRadius: 8,
        padding: '10px 14px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
      }}>
        <p style={{ color: '#E2E8F0', fontSize: 13, fontWeight: 600, margin: 0 }}>{name}</p>
        <p style={{ color: '#94A3B8', fontSize: 12, margin: '4px 0 0' }}>
          {value} payments ({(percent * 100).toFixed(1)}%)
        </p>
      </div>
    );
  }
  return null;
};

const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, index }) => {
  if (percent < 0.05) return null;
  const RADIAN = Math.PI / 180;
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);
  return (
    <text x={x} y={y} fill="#fff" textAnchor="middle" dominantBaseline="central" fontSize={13} fontWeight={700}>
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

export default function NewVsRenewalDonut({ newCount, renewalCount }) {
  const total = (newCount || 0) + (renewalCount || 0);
  const data = [
    { name: 'New Members', value: newCount || 0, percent: total > 0 ? (newCount || 0) / total : 0 },
    { name: 'Renewals', value: renewalCount || 0, percent: total > 0 ? (renewalCount || 0) / total : 0 },
  ];

  return (
    <div className="card donut-card">
      <h3 className="chart-title">New vs Renewal</h3>
      {total === 0 ? (
        <div className="chart-empty">No payment data</div>
      ) : (
        <div className="donut-container">
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={85}
                dataKey="value"
                stroke="none"
                labelLine={false}
                label={renderCustomLabel}
                animationBegin={0}
                animationDuration={800}
              >
                {data.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend
                verticalAlign="bottom"
                height={36}
                formatter={(value) => <span style={{ color: '#94A3B8', fontSize: 12 }}>{value}</span>}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="donut-center-text">
            <span className="donut-total">{total}</span>
            <span className="donut-label">total</span>
          </div>
        </div>
      )}
    </div>
  );
}
