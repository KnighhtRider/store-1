-- BRIN: optimal for append-only time-series, 1/100th the size of B-Tree on 270k rows
CREATE INDEX idx_checkins_time_brin ON checkins USING BRIN (checked_in);

-- Partial composite: only open sessions are indexed — tiny, sub-millisecond lookup
CREATE INDEX idx_checkins_live_occupancy
  ON checkins (gym_id, checked_out)
  WHERE checked_out IS NULL;

-- Member checkin history by recency
CREATE INDEX idx_checkins_member ON checkins (member_id, checked_in DESC);

-- Partial: only active members can be at churn risk — smaller index, faster scan
CREATE INDEX idx_members_churn_risk
  ON members (last_checkin_at)
  WHERE status = 'active';

-- FK support for gym-level member queries
CREATE INDEX idx_members_gym_id ON members (gym_id);

-- Composite: gym_id filter + paid_at sort in one index pass
CREATE INDEX idx_payments_gym_date ON payments (gym_id, paid_at DESC);

-- Covering index for cross-gym revenue GROUP BY — INCLUDE avoids heap fetches
CREATE INDEX idx_payments_date ON payments (paid_at DESC) INCLUDE (gym_id, amount);

-- Partial: only unresolved anomalies indexed — near-zero read latency
CREATE INDEX idx_anomalies_active
  ON anomalies (gym_id, detected_at DESC)
  WHERE resolved = FALSE;
