import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import useGymStore from '../store/gymStore';

function formatINR(num) {
  const n = Math.round(num);
  if (n >= 100000) return '₹' + (n / 100000).toFixed(1) + 'L';
  if (n >= 1000) return '₹' + (n / 1000).toFixed(1) + 'K';
  return '₹' + n;
}

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const { name, revenue } = payload[0].payload;
    const full = Math.round(revenue);
    const str = full.toString();
    const last3 = str.slice(-3);
    const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    const formatted = rest ? '₹' + rest + ',' + last3 : '₹' + last3;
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
        <p style={{ color: '#94A3B8', fontSize: 11, margin: '2px 0 0' }}>30-day revenue</p>
      </div>
    );
  }
  return null;
}

export default function CrossGymRanking({ gyms: rankingData }) {
  const { selectedGymId } = useGymStore();

  const data = (rankingData || [])
    .map((g, i) => ({
      name: (g.name || g.gym_name || '').replace('WTF Gyms - ', ''),
      revenue: parseFloat(g.total_30d_revenue || 0),
      id: g.id,
      rank: i + 1,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  return (
    <div className="card ranking-card">
      <h3 className="chart-title">Cross-Gym Ranking — 30 Day Revenue</h3>
      {data.length === 0 ? (
        <div className="chart-empty">No ranking data available</div>
      ) : (
        <ResponsiveContainer width="100%" height={Math.max(280, data.length * 44)}>
          <BarChart data={data} layout="vertical" margin={{ top: 5, right: 30, bottom: 5, left: 110 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(51,65,85,0.2)" horizontal={false} />
            <XAxis
              type="number"
              tick={{ fill: '#64748B', fontSize: 11 }}
              axisLine={{ stroke: '#334155' }}
              tickLine={false}
              tickFormatter={(v) => formatINR(v)}
            />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fill: '#E2E8F0', fontSize: 12, fontWeight: 500 }}
              axisLine={false}
              tickLine={false}
              width={105}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,194,255,0.05)' }} />
            <Bar dataKey="revenue" radius={[0, 6, 6, 0]} maxBarSize={28}>
              {data.map((entry) => (
                <Cell
                  key={entry.id}
                  fill={entry.id === selectedGymId ? '#00C2FF' : '#1E3A5F'}
                  stroke={entry.id === selectedGymId ? '#00C2FF' : 'none'}
                  strokeWidth={entry.id === selectedGymId ? 1 : 0}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
