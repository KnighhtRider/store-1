jest.mock('../../src/db/pool', () => ({
  query: jest.fn(),
}));

jest.mock('../../src/websocket/server', () => ({
  init: jest.fn(),
  broadcast: jest.fn(),
}));

jest.mock('../../src/services/simulatorService', () => ({
  init: jest.fn().mockResolvedValue(),
  start: jest.fn(),
  stop: jest.fn(),
  get isRunning() { return false; },
  get speed() { return 1; },
}));

const request = require('supertest');
const pool = require('../../src/db/pool');
const app = require('../../src/testApp');

function makeGym(id, name, overrides = {}) {
  return {
    id,
    name,
    city: 'Test City',
    capacity: 300,
    status: 'active',
    opens_at: '05:00:00',
    closes_at: '23:00:00',
    current_occupancy: 42,
    today_revenue: 15000,
    ...overrides,
  };
}

function makeGyms() {
  return Array.from({ length: 10 }, (_, i) =>
    makeGym(`gym-${i + 1}`, `Gym ${i + 1}`)
  );
}

afterEach(() => {
  pool.query.mockReset();
});

// =================================================================
// 1. GET /api/gyms → 200, returns array of 10 objects
// =================================================================
test('GET /api/gyms returns 200 with array of 10 gyms', async () => {
  pool.query.mockResolvedValueOnce({ rows: makeGyms() });

  const res = await request(app).get('/api/gyms');
  expect(res.status).toBe(200);
  expect(res.body).toHaveLength(10);
  expect(res.body[0]).toHaveProperty('id');
  expect(res.body[0]).toHaveProperty('name');
  expect(res.body[0]).toHaveProperty('city');
  expect(res.body[0]).toHaveProperty('capacity');
  expect(res.body[0]).toHaveProperty('current_occupancy');
  expect(res.body[0]).toHaveProperty('today_revenue');
});

// =================================================================
// 2. GET /api/gyms/:validId/live → 200 with live data
// =================================================================
test('GET /api/gyms/:validId/live returns 200 with live data', async () => {
  const gym = makeGym('gym-1', 'Gym 1');
  pool.query
    .mockResolvedValueOnce({ rows: [gym] })
    .mockResolvedValueOnce({ rows: [{ id: 1, member_name: 'Test', type: 'checkin', checked_in: new Date().toISOString(), checked_out: null }] })
    .mockResolvedValueOnce({ rows: [{ id: 'anom-1', type: 'zero_checkins', severity: 'critical', message: 'test', detected_at: new Date().toISOString() }] });

  const res = await request(app).get('/api/gyms/gym-1/live');
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('id', 'gym-1');
  expect(res.body).toHaveProperty('recent_events');
  expect(res.body).toHaveProperty('active_anomalies');
  expect(Array.isArray(res.body.recent_events)).toBe(true);
  expect(Array.isArray(res.body.active_anomalies)).toBe(true);
});

// =================================================================
// 3. GET /api/gyms/:invalidId/live → 404
// =================================================================
test('GET /api/gyms/:invalidId/live returns 404 with error', async () => {
  pool.query.mockResolvedValueOnce({ rows: [] });

  const res = await request(app).get('/api/gyms/nonexistent-id/live');
  expect(res.status).toBe(404);
  expect(res.body).toHaveProperty('error');
});

// =================================================================
// 4. GET /api/gyms/:id/analytics?dateRange=7d → 200
// =================================================================
test('GET /api/gyms/:id/analytics?dateRange=7d returns 200 with analytics', async () => {
  pool.query
    .mockResolvedValueOnce({ rows: [{ id: 'gym-1' }] })
    .mockResolvedValueOnce({ rows: [{ day_of_week: 1, hour_of_day: 8, checkin_count: 50 }] })
    .mockResolvedValueOnce({ rows: [{ plan_type: 'monthly', count: 10, total_revenue: 14990 }] })
    .mockResolvedValueOnce({ rows: [{ id: 'm1', name: 'Member', last_checkin_at: '2025-01-01', risk_level: 'critical' }] })
    .mockResolvedValueOnce({ rows: [{ new_count: 5, renewal_count: 10 }] });

  const res = await request(app).get('/api/analytics/gyms/gym-1/analytics?dateRange=7d');
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('peak_hours');
  expect(res.body).toHaveProperty('revenue_by_plan');
  expect(res.body).toHaveProperty('churn_risk');
  expect(res.body).toHaveProperty('new_vs_renewal');
});

// =================================================================
// 5. GET /api/gyms/:id/analytics?dateRange=invalid → 400
// =================================================================
test('GET /api/gyms/:id/analytics?dateRange=invalid returns 400', async () => {
  pool.query.mockResolvedValueOnce({ rows: [{ id: 'gym-1' }] });
  const res = await request(app).get('/api/analytics/gyms/gym-1/analytics?dateRange=invalid');
  expect(res.status).toBe(400);
  expect(res.body).toHaveProperty('error');
});

// =================================================================
// 6. GET /api/analytics/cross-gym → 200 sorted by revenue DESC
// =================================================================
test('GET /api/analytics/cross-gym returns 200 with ranked gyms', async () => {
  const gyms = [
    { id: 'gym-1', name: 'Top Gym', city: 'Mumbai', total_30d_revenue: 500000, payment_count: 300 },
    { id: 'gym-2', name: 'Mid Gym', city: 'Delhi', total_30d_revenue: 300000, payment_count: 200 },
    { id: 'gym-3', name: 'Low Gym', city: 'Chennai', total_30d_revenue: 100000, payment_count: 80 },
  ];
  pool.query.mockResolvedValueOnce({ rows: gyms });

  const res = await request(app).get('/api/analytics/cross-gym');
  expect(res.status).toBe(200);
  expect(res.body).toHaveLength(3);
  expect(res.body[0]).toHaveProperty('id');
  expect(res.body[0]).toHaveProperty('name');
  expect(res.body[0]).toHaveProperty('total_30d_revenue');
  // Verify sorted DESC
  expect(res.body[0].total_30d_revenue).toBeGreaterThanOrEqual(res.body[1].total_30d_revenue);
  expect(res.body[1].total_30d_revenue).toBeGreaterThanOrEqual(res.body[2].total_30d_revenue);
});

// =================================================================
// 7. GET /api/anomalies → 200 returns array
// =================================================================
test('GET /api/anomalies returns 200 with anomalies array', async () => {
  pool.query.mockResolvedValueOnce({
    rows: [
      { id: 'a1', gym_id: 'gym-1', type: 'zero_checkins', severity: 'critical', message: 'No check-ins', dismissed: false, detected_at: new Date().toISOString(), gym_name: 'Gym 1' },
    ],
  });

  const res = await request(app).get('/api/anomalies');
  expect(res.status).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
  expect(res.body.length).toBeGreaterThanOrEqual(0);
});

// =================================================================
// 8. PATCH /api/anomalies/:warningId/dismiss → 200
// =================================================================
test('PATCH /api/anomalies/:warningId/dismiss returns 200', async () => {
  pool.query.mockResolvedValueOnce({
    rows: [{ id: 'a1', severity: 'warning', dismissed: true }],
  });

  const res = await request(app).patch('/api/anomalies/a1/dismiss');
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('dismissed', true);
});

// =================================================================
// 9. PATCH /api/anomalies/:criticalId/dismiss → 403
// =================================================================
test('PATCH /api/anomalies/:criticalId/dismiss returns 403 for critical', async () => {
  pool.query
    .mockResolvedValueOnce({ rows: [] })
    .mockResolvedValueOnce({ rows: [{ severity: 'critical' }] });

  const res = await request(app).patch('/api/anomalies/crit-1/dismiss');
  expect(res.status).toBe(403);
  expect(res.body).toHaveProperty('error');
});

// =================================================================
// 10. POST /api/simulator/start { speed: 5 } → 200
// =================================================================
test('POST /api/simulator/start with speed 5 returns 200', async () => {
  const res = await request(app)
    .post('/api/simulator/start')
    .send({ speed: 5 });
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('status');
  expect(res.body).toHaveProperty('speed', 5);
});

// =================================================================
// 11. POST /api/simulator/stop → 200
// =================================================================
test('POST /api/simulator/stop returns 200', async () => {
  const res = await request(app).post('/api/simulator/stop');
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('status');
});

// =================================================================
// 12. POST /api/simulator/start { speed: 99 } → 400
// =================================================================
test('POST /api/simulator/start with invalid speed 99 returns 400', async () => {
  const res = await request(app)
    .post('/api/simulator/start')
    .send({ speed: 99 });
  expect(res.status).toBe(400);
  expect(res.body).toHaveProperty('error');
});

// =================================================================
// 13. GET /api/anomalies?gym_id=xxx → 200 with filtered anomalies
// =================================================================
test('GET /api/anomalies with gym_id filter returns 200', async () => {
  pool.query.mockResolvedValueOnce({
    rows: [
      { id: 'a1', gym_id: 'gym-1', type: 'zero_checkins', severity: 'critical', message: 'test', dismissed: false, detected_at: new Date().toISOString(), gym_name: 'Gym 1' },
    ],
  });

  const res = await request(app).get('/api/anomalies?gym_id=gym-1');
  expect(res.status).toBe(200);
  expect(Array.isArray(res.body)).toBe(true);
  // Verify the query included the gym_id parameter
  const queryParams = pool.query.mock.calls[0][1];
  expect(queryParams).toContain('gym-1');
});

// =================================================================
// 14. GET /api/anomalies?severity=warning → 200 with filtered
// =================================================================
test('GET /api/anomalies with severity filter returns 200', async () => {
  pool.query.mockResolvedValueOnce({ rows: [] });

  const res = await request(app).get('/api/anomalies?severity=warning');
  expect(res.status).toBe(200);
  const queryParams = pool.query.mock.calls[0][1];
  expect(queryParams).toContain('warning');
});

// =================================================================
// 15. PATCH /api/anomalies/:id/dismiss → 404 when anomaly not found
// =================================================================
test('PATCH /api/anomalies/:id/dismiss returns 404 when not found', async () => {
  pool.query
    .mockResolvedValueOnce({ rows: [] })
    .mockResolvedValueOnce({ rows: [] });

  const res = await request(app).patch('/api/anomalies/nonexistent/dismiss');
  expect(res.status).toBe(404);
  expect(res.body).toHaveProperty('error');
});

// =================================================================
// 16. POST /api/simulator/reset → 200
// =================================================================
test('POST /api/simulator/reset returns 200', async () => {
  pool.query.mockResolvedValueOnce({ rows: [] });

  const res = await request(app).post('/api/simulator/reset');
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('status', 'reset');
  expect(res.body).toHaveProperty('message');
});

// =================================================================
// 17. POST /api/simulator/start with speed 1 → 200
// =================================================================
test('POST /api/simulator/start with default speed 1 returns 200', async () => {
  const res = await request(app)
    .post('/api/simulator/start')
    .send({ speed: 1 });
  expect(res.status).toBe(200);
  expect(res.body).toHaveProperty('speed', 1);
});
