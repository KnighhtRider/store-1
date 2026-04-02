import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

function daysSince(ts) {
  return Math.floor((Date.now() - new Date(ts).getTime()) / 86400000);
}

const RISK_COLORS = { critical: '#FF4757', high: '#FFD700' };

function CustomTooltip({ active, payload }) {
  if (active && payload && payload.length) {
    const { name, value } = payload[0];
    return (
      <div style={{
        background: '#1A1A2E',
        border: '1px solid #334155',
        borderRadius: 8,
        padding: '8px 12px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
      }}>
        <p style={{ color: '#E2E8F0', fontSize: 13, fontWeight: 600, margin: 0 }}>{name}</p>
        <p style={{ color: '#94A3B8', fontSize: 12, margin: '2px 0 0' }}>{value} members</p>
      </div>
    );
  }
  return null;
}

export default function ChurnRiskPanel({ members }) {
  const list = members || [];
  const criticalCount = list.filter(m => m.risk_level === 'critical').length;
  const highCount = list.filter(m => m.risk_level === 'high').length;

  const pieData = [
    { name: 'Critical', value: criticalCount },
    { name: 'High Risk', value: highCount },
  ].filter(d => d.value > 0);

  return (
    <div className="card churn-panel">
      <div className="churn-header">
        <h3 className="chart-title" style={{ marginBottom: 0 }}>Churn Risk</h3>
        <span className={`churn-badge ${list.length > 0 ? 'at-risk' : 'safe'}`}>
          {list.length} {list.length === 1 ? 'member' : 'members'}
        </span>
      </div>

      {list.length === 0 ? (
        <div className="churn-empty">
          <div className="churn-safe-icon">&#10003;</div>
          <div className="healthy-text">No members at churn risk</div>
          <div className="chart-empty-sub">All active members checked in within 45 days</div>
        </div>
      ) : (
        <>
          <div className="churn-summary-row">
            <div className="churn-stat">
              <ResponsiveContainer width={80} height={80}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={22}
                    outerRadius={35}
                    dataKey="value"
                    stroke="none"
                    animationBegin={0}
                    animationDuration={600}
                  >
                    {pieData.map((entry) => (
                      <Cell key={entry.name} fill={RISK_COLORS[entry.name === 'Critical' ? 'critical' : 'high']} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
              <div className="churn-pie-center">{list.length}</div>
            </div>
            <div className="churn-breakdown">
              <div className="churn-breakdown-item">
                <span className="churn-dot critical" />
                <span className="churn-breakdown-label">Critical</span>
                <span className="churn-breakdown-value critical">{criticalCount}</span>
              </div>
              <div className="churn-breakdown-item">
                <span className="churn-dot high" />
                <span className="churn-breakdown-label">High Risk</span>
                <span className="churn-breakdown-value high">{highCount}</span>
              </div>
              <div className="churn-breakdown-item total">
                <span className="churn-breakdown-label">Avg Inactive</span>
                <span className="churn-breakdown-value">
                  {list.length > 0 ? Math.round(list.reduce((s, m) => s + daysSince(m.last_checkin_at), 0) / list.length) : 0}d
                </span>
              </div>
            </div>
          </div>

          <div className="churn-table-wrapper">
            <table className="churn-table">
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Last Check-In</th>
                  <th>Days</th>
                  <th>Risk</th>
                </tr>
              </thead>
              <tbody>
                {list.slice(0, 15).map((m) => {
                  const days = daysSince(m.last_checkin_at);
                  return (
                    <tr key={m.id}>
                      <td className="member-name">{m.name}</td>
                      <td className="text-muted">
                        {new Date(m.last_checkin_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="text-center">
                        <span className={`days-badge ${days > 60 ? 'critical' : 'warning'}`}>{days}d</span>
                      </td>
                      <td>
                        <span className={`risk-badge ${m.risk_level}`}>
                          {m.risk_level === 'critical' ? 'CRIT' : 'HIGH'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
