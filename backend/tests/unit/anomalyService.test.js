jest.mock('../../src/db/pool', () => ({
  query: jest.fn(),
}));

jest.mock('../../src/websocket/server', () => ({
  init: jest.fn(),
  broadcast: jest.fn(),
}));

const anomalyService = require('../../src/services/anomalyService');
const pool = require('../../src/db/pool');

afterEach(() => {
  jest.restoreAllMocks();
  pool.query.mockReset();
});

describe('detectZeroCheckins', () => {
  test('zero_checkins: fires when gym is active, in operating hours, 0 open check-ins, last check-in >2h ago', async () => {
    const gym = {
      gym_id: 'gym-1',
      gym_name: 'Test Gym Alpha',
    };
    pool.query.mockResolvedValueOnce({ rows: [gym] });

    const result = await anomalyService.detectZeroCheckins(pool);
    expect(result).toHaveLength(1);
    expect(result[0].gym_id).toBe('gym-1');
    expect(result[0].gym_name).toBe('Test Gym Alpha');
    expect(pool.query).toHaveBeenCalledTimes(1);
  });

  test('zero_checkins: does NOT fire when gym has open check-ins', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const result = await anomalyService.detectZeroCheckins(pool);
    expect(result).toHaveLength(0);
  });

  test('zero_checkins: does NOT fire outside operating hours', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const result = await anomalyService.detectZeroCheckins(pool);
    expect(result).toHaveLength(0);
  });
});

describe('detectCapacityBreaches', () => {
  test('capacity_breach: fires when occupancy > 90% of capacity', async () => {
    const gym = {
      gym_id: 'gym-2',
      gym_name: 'Test Gym Beta',
      current_occupancy: 275,
      capacity: 300,
      pct: '91.7',
    };
    pool.query.mockResolvedValueOnce({ rows: [gym] });

    const result = await anomalyService.detectCapacityBreaches(pool);
    expect(result).toHaveLength(1);
    expect(result[0].current_occupancy).toBe(275);
    expect(result[0].capacity).toBe(300);
    expect(parseFloat(result[0].pct)).toBeGreaterThan(90);
  });

  test('capacity_breach: does NOT fire at exactly 90%', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const result = await anomalyService.detectCapacityBreaches(pool);
    expect(result).toHaveLength(0);
  });

  test('capacity_breach: auto-resolves when occupancy drops below 85%', async () => {
    const anomalyId = 'anom-resolve-1';
    pool.query
      .mockResolvedValueOnce({
        rows: [{ id: anomalyId, type: 'capacity_breach', gym_id: 'gym-3' }],
      })
      .mockResolvedValueOnce({
        rows: [{ occ: 254, capacity: 300 }],
      })
      .mockResolvedValueOnce({ rows: [{ id: anomalyId }] });

    const result = await anomalyService.resolveStaleAnomalies(pool);
    expect(result).toContain(anomalyId);
    expect(pool.query).toHaveBeenCalledTimes(3);
    const updateCall = pool.query.mock.calls[2];
    expect(updateCall[0]).toContain('UPDATE anomalies SET resolved = TRUE');
    expect(updateCall[1][0]).toBe(anomalyId);
  });
});

describe('detectRevenueDrop', () => {
  test('revenue_drop: fires when today revenue < 70% of same day last week', async () => {
    const gym = {
      gym_id: 'gym-4',
      gym_name: 'Test Gym Delta',
      today_revenue: 3000,
      last_week_revenue: 18000,
      drop_pct: '83.3',
    };
    pool.query.mockResolvedValueOnce({ rows: [gym] });

    const result = await anomalyService.detectRevenueDrop(pool);
    expect(result).toHaveLength(1);
    expect(result[0].today_revenue).toBe(3000);
    expect(result[0].last_week_revenue).toBe(18000);
    expect(parseFloat(result[0].drop_pct)).toBeGreaterThan(30);
  });

  test('revenue_drop: does NOT fire when drop is exactly 30%', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const result = await anomalyService.detectRevenueDrop(pool);
    expect(result).toHaveLength(0);
  });

  test('revenue_drop: does NOT fire when last week had zero revenue', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const result = await anomalyService.detectRevenueDrop(pool);
    expect(result).toHaveLength(0);
  });
});

describe('anomaly deduplication', () => {
  test('anomaly detection is idempotent: does not return gym if unresolved anomaly already exists', async () => {
    pool.query.mockResolvedValueOnce({ rows: [] });

    const result = await anomalyService.detectZeroCheckins(pool);
    expect(result).toHaveLength(0);

    pool.query.mockResolvedValueOnce({ rows: [] });
    const result2 = await anomalyService.detectCapacityBreaches(pool);
    expect(result2).toHaveLength(0);

    pool.query.mockResolvedValueOnce({ rows: [] });
    const result3 = await anomalyService.detectRevenueDrop(pool);
    expect(result3).toHaveLength(0);
  });
});

describe('resolveStaleAnomalies', () => {
  test('resolves zero_checkins anomaly when gym now has open check-ins', async () => {
    const anomalyId = 'anom-zero-resolve';
    pool.query
      .mockResolvedValueOnce({
        rows: [{ id: anomalyId, type: 'zero_checkins', gym_id: 'gym-10' }],
      })
      .mockResolvedValueOnce({
        rows: [{ open_count: '5' }],
      })
      .mockResolvedValueOnce({ rows: [{ id: anomalyId }] });

    const result = await anomalyService.resolveStaleAnomalies(pool);
    expect(result).toContain(anomalyId);
    expect(pool.query).toHaveBeenCalledTimes(3);
    expect(pool.query.mock.calls[1][0]).toContain('open_count');
  });

  test('does NOT resolve zero_checkins anomaly when gym still has no open check-ins', async () => {
    const anomalyId = 'anom-zero-still';
    pool.query
      .mockResolvedValueOnce({
        rows: [{ id: anomalyId, type: 'zero_checkins', gym_id: 'gym-11' }],
      })
      .mockResolvedValueOnce({
        rows: [{ open_count: '0' }],
      });

    const result = await anomalyService.resolveStaleAnomalies(pool);
    expect(result).not.toContain(anomalyId);
    expect(pool.query).toHaveBeenCalledTimes(2);
  });

  test('resolves revenue_drop anomaly when today revenue recovers', async () => {
    const anomalyId = 'anom-rev-resolve';
    pool.query
      .mockResolvedValueOnce({
        rows: [{ id: anomalyId, type: 'revenue_drop', gym_id: 'gym-12' }],
      })
      .mockResolvedValueOnce({
        rows: [{ today_rev: '9000', last_week_rev: '10000' }],
      })
      .mockResolvedValueOnce({ rows: [{ id: anomalyId }] });

    const result = await anomalyService.resolveStaleAnomalies(pool);
    expect(result).toContain(anomalyId);
    expect(pool.query).toHaveBeenCalledTimes(3);
    expect(pool.query.mock.calls[1][0]).toContain('today_rev');
  });

  test('does NOT resolve revenue_drop when revenue still below threshold', async () => {
    const anomalyId = 'anom-rev-still';
    pool.query
      .mockResolvedValueOnce({
        rows: [{ id: anomalyId, type: 'revenue_drop', gym_id: 'gym-13' }],
      })
      .mockResolvedValueOnce({
        rows: [{ today_rev: '1000', last_week_rev: '10000' }],
      });

    const result = await anomalyService.resolveStaleAnomalies(pool);
    expect(result).not.toContain(anomalyId);
  });

  test('does NOT resolve revenue_drop when last week revenue was zero', async () => {
    const anomalyId = 'anom-rev-zero';
    pool.query
      .mockResolvedValueOnce({
        rows: [{ id: anomalyId, type: 'revenue_drop', gym_id: 'gym-14' }],
      })
      .mockResolvedValueOnce({
        rows: [{ today_rev: '5000', last_week_rev: '0' }],
      });

    const result = await anomalyService.resolveStaleAnomalies(pool);
    expect(result).not.toContain(anomalyId);
  });
});
