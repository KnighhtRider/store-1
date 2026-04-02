import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';

const COLORS = { monthly: '#00C2FF', quarterly: '#FFD700', annual: '#00D084' };
const RANGES = ['7d', '30d', '90d'];

function formatINR(num) {
  const n = Math.round(num);
  if (n >= 100000) return '₹' + (n / 100000).toFixed(1) + 'L';
  if (n >= 1000) return '₹' + (n / 1000).toFixed(1) + 'K';
  return '₹' + n;
}

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const { name, revenue, count } = payload[0].payload;
    const full = Math.round(revenue);
    const str = full.toString();
    const last3 = str.slice(-3);
    const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    const formatted = (rest ? '₹' + rest + ',' + last3 : '₹' + last3);
    return (
      <div style={{
        background: '#1A1A2E',
        border: '1px solid #334155',
        borderRadius: 8,
        padding: '10px 14px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
      }}>
        <p style={{ color: '#E2E8F0', fontSize: 13, fontWeight: 600, margin: 0 }}>{name}</p>
        <p style={{ color: '#00D084', fontSize: 14, fontWeight: 700, margin: '4px 0 0' }}>{formatted}</p>
        <p style={{ color: '#94A3B8', fontSize: 11, margin: '2px 0 0' }}>{count} payments</p>
      </div>
    );
  }
  return null;
}

export default function RevenueByPlanChart({ data, dateRange, onRangeChange }) {
  const chartData = (data || []).map((d) => ({
    name: d.plan_type.charAt(0).toUpperCase() + d.plan_type.slice(1),
    revenue: parseFloat(d.total_revenue),
    count: parseInt(d.count),
  }));

  return (
    <div className="card chart-card">
      <div className="chart-header-row">
        <h3 className="chart-title" style={{ marginBottom: 0 }}>Revenue by Plan</h3>
        <div className="range-selector">
          {RANGES.map((r) => (
            <button
              key={r}
              className={`range-btn ${dateRange === r ? 'active' : ''}`}
              onClick={() => onRangeChange(r)}
            >
              {r === '7d' ? '7 Days' : r === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>
      {chartData.length === 0 ? (
        <div className="chart-empty">No revenue data for this period</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.3)" vertical={false} />
            <XAxis
              dataKey="name"
              tick={{ fill: '#94A3B8', fontSize: 12, fontWeight: 500 }}
              axisLine={{ stroke: '#334155' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => formatINR(v)}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,194,255,0.05)' }} />
            <Bar dataKey="revenue" radius={[6, 6, 0, 0]} maxBarSize={60}>
              {chartData.map((entry) => (
                <Cell key={entry.name} fill={COLORS[entry.name.toLowerCase()] || '#00C2FF'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
