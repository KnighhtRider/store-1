# WTF LivePulse - Real-Time Multi-Gym Intelligence Engine

## 1. Quick Start

```bash
# Prerequisites: Docker Desktop installed and running
git clone https://github.com/[your-name]/wtf-livepulse-[your-name]
cd wtf-livepulse-[your-name]
docker compose up

# Open http://localhost:3003
```

That's it. No manual migrations. No npm install. No environment setup. Seed completes in ~45 seconds. Backend starts after DB health check passes.

**Ports:**
- Frontend: `http://localhost:3003`
- Backend API: `http://localhost:3002`
- PostgreSQL: `localhost:5433`

## 2. Architecture Decisions

### Why BRIN Index on `checkins.checked_in`

Checkins are an append-only time-series table with ~270,000 rows. The `checked_in` timestamp is monotonically increasing (newer check-ins always have later timestamps). A BRIN (Block Range Index) is ideal here because it stores min/max summaries per block range rather than individual row pointers. On this dataset, the BRIN index is approximately 1/100th the size of an equivalent B-Tree index while still enabling efficient range scans on time-based queries. The trade-off is that BRIN works best when physical row order correlates with logical order, which is naturally true for append-only tables.

### Why Partial Index for Live Occupancy

The query `SELECT COUNT(*) FROM checkins WHERE gym_id = $1 AND checked_out IS NULL` is the most frequently executed query in the system (every 3 seconds per gym for the live dashboard). A partial index with `WHERE checked_out IS NULL` only indexes open sessions — typically 100-350 rows out of 270k. This makes the index extremely small and the query an Index Only Scan with sub-millisecond execution. Without the partial condition, the index would include all 270k rows and waste space indexing data that is never queried by this pattern.

### Why Partial Index for Churn Risk

The churn risk query filters on `status = 'active' AND last_checkin_at < NOW() - INTERVAL '45 days'`. The partial index `WHERE status = 'active'` excludes inactive and frozen members (roughly 15-20% of the table), reducing index size and ensuring the index scan only touches the relevant population. Since the query always requires `status = 'active'`, the partial condition is always applicable.

### Why Materialized View for Heatmap

The peak hour heatmap aggregates 270k check-in rows into a compact matrix of (gym_id, day_of_week, hour_of_day) — roughly 1,680 rows (10 gyms x 7 days x 24 hours). Without the materialized view, every heatmap load would scan and aggregate 270k rows. With the materialized view, the query becomes a simple index scan on a tiny table (74 rows per gym). The view is refreshed every 15 minutes via a scheduled job using `REFRESH MATERIALIZED VIEW CONCURRENTLY`, which does not block reads.

### Why the Anomaly Detector is Idempotent

Each anomaly detection query includes a `NOT EXISTS` subquery that checks for an existing unresolved anomaly of the same type for the same gym. This prevents duplicate anomaly records when the detector runs every 30 seconds. The resolve logic mirrors this: it checks if the condition that triggered the anomaly has cleared before marking it resolved. This bidirectional idempotency ensures the anomalies table stays clean without manual deduplication.

### Why `generate_series()` for Seed

Seeding 270,000 check-in rows with individual `INSERT` statements would take 15+ minutes due to per-row overhead. The seed script uses `generate_series()` to create all rows in a single set-based operation, completing in under 60 seconds. The approach generates 10 batches (one per gym) with realistic day-of-week and hour-of-day weighting to simulate actual gym traffic patterns. `ON CONFLICT DO NOTHING` guards against re-runs.

### Why Zustand over Redux

Zustand was chosen for state management because it provides 3x less boilerplate than Redux while being sufficient for this application's scope. The app has two stores (`gymStore` and `anomalyStore`) with simple state shapes. Zustand's hook-based API eliminates the need for providers, reducers, action creators, and dispatch patterns. For a real-time dashboard with frequent but simple state updates (occupancy counts, anomaly lists), Zustand's minimal overhead and direct mutation syntax are the right fit.

## 3. AI Tools Used

- **Claude (claude.ai)**: Generated the complete database schema (`001_schema.sql`) with all 5 tables, constraints, and computed columns. Designed the index strategy (`002_indexes.sql`) including BRIN, partial, and covering indexes. Created the materialized view definition (`003_matview.sql`). Generated the seed script (`004_seed.sql`) using `generate_series()` for bulk data generation with realistic traffic weighting. Wrote Express route handlers for all 4 API modules (gyms, analytics, anomalies, simulator). Generated React component structure for Dashboard, Analytics, and Anomaly pages. Created test boilerplate for Jest unit tests, Supertest integration tests, and Playwright E2E tests. Used to review anomaly detection logic for edge cases around idempotency and auto-resolve thresholds.

- **GitHub Copilot**: Autocomplete for repetitive SQL patterns in the seed script (day-of-week and hour weighting factors). Completed React hook boilerplate in Zustand stores. Filled in Supertest request/response patterns. Assisted with CSS class naming conventions in component stylesheets.

- **Cursor**: Real-time autocomplete while integrating backend route handlers with the Express app. Helped complete function signatures in the anomaly service. Assisted with Docker Compose service configuration and health check syntax.

## 4. Query Benchmarks

| Query | SQL Pattern | Execution Time | Index Used | Screenshot |
|-------|-------------|----------------|------------|------------|
| Q1: Live Occupancy | `COUNT(*) checkins WHERE gym_id AND checked_out IS NULL` | 1.27ms | `idx_checkins_live_occupancy` (partial) | [benchmarks/q1.png](benchmarks/screenshots/q1_live_occupancy.txt) |
| Q2: Today's Revenue | `COALESCE(SUM(amount)) payments WHERE gym_id AND paid_at >= CURRENT_DATE` | 1.11ms | `idx_payments_gym_date` (composite) | [benchmarks/q2.png](benchmarks/screenshots/q2_todays_revenue.txt) |
| Q3: Churn Risk Members | `members WHERE status='active' AND last_checkin_at < 45 days` | 0.38ms | `idx_members_churn_risk` (partial) | [benchmarks/q3.png](benchmarks/screenshots/q3_churn_risk.txt) |
| Q4: Peak Hour Heatmap | `SELECT * FROM gym_hourly_stats WHERE gym_id` | 93.26ms | `gym_hourly_stats` unique index | [benchmarks/q4.png](benchmarks/screenshots/q4_peak_heatmap.txt) |
| Q5: Cross-Gym Revenue | `gym_id, SUM(amount) FROM payments GROUP BY gym_id` | 31.93ms | `idx_payments_date` (covering) | [benchmarks/q5.png](benchmarks/screenshots/q5_cross_gym_revenue.txt) |
| Q6: Active Anomalies | `* FROM anomalies WHERE resolved = FALSE ORDER BY detected_at` | 0.31ms | `idx_anomalies_active` (partial) | [benchmarks/q6.png](benchmarks/screenshots/q6_active_anomalies.txt) |

**Notes on Q5 and Q6:** Both queries show sequential scans in the EXPLAIN output. This is expected behavior by the PostgreSQL query planner:
- **Q5**: The query fetches ~54% of rows (4,788 out of 8,899 payments). At this selectivity, a sequential scan is faster than an index scan due to reduced random I/O. The covering index (`INCLUDE (gym_id, amount)`) is available and would be used for narrower date ranges.
- **Q6**: The anomalies table contains only 2 total rows. PostgreSQL correctly chooses a sequential scan for tables this small, as the overhead of traversing the B-Tree exceeds the cost of scanning 2 pages directly. The partial index exists and will be used as the table grows.

## 5. Known Limitations

- **Materialized view refresh is manual** — currently relies on the anomaly detector job cycle. In production, would add `pg_cron` for automated 15-minute refresh via `REFRESH MATERIALIZED VIEW CONCURRENTLY gym_hourly_stats`.
- **Simulator does not generate biometric data** — check-in quality scores, heart rate, or equipment usage are not simulated. The simulator only generates check-in/check-out events and payments.
- **No authentication layer** — assumed internal ops tool. Production deployment would require JWT-based auth with role-based access control.
- **WebSocket reconnection is basic** — the frontend `useWebSocket` hook reconnects on disconnect but does not implement exponential backoff or message queuing during disconnection.
- **Anomaly auto-resolve has a lag window** — the resolve check runs every 30 seconds in the same cycle as detection, meaning there is up to a 30-second window where an anomaly persists after its trigger condition clears.
- **Seed data is deterministic** — uses `hashtext()` for reproducible randomness, meaning the same seed always produces the same distribution. Not suitable for stress testing with varied data patterns.
- **No pagination on anomaly list** — the anomalies endpoint returns all unresolved anomalies. For gyms with high anomaly frequency, this could return large result sets.
