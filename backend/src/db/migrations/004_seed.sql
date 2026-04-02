DO $$
DECLARE
  v_gym_ids UUID[];
  v_gym_lajpat UUID; v_gym_cp UUID; v_gym_bandra UUID; v_gym_powai UUID;
  v_gym_indira UUID; v_gym_kora UUID; v_gym_banjara UUID; v_gym_noida UUID;
  v_gym_salt UUID; v_gym_vel UUID;
  v_count INTEGER;
  v_total  BIGINT := 0;
BEGIN

-- Ensure unique constraint on gyms.name for ON CONFLICT
ALTER TABLE gyms ADD CONSTRAINT gyms_name_key UNIQUE (name);

-- ============================================================================
-- STEP 1: Insert 10 gyms
-- ============================================================================
RAISE NOTICE 'Seeding gyms...';

INSERT INTO gyms (name, city, capacity, opens_at, closes_at, status) VALUES
('WTF Gyms - Lajpat Nagar',    'New Delhi',  220, '05:30', '22:30', 'active'),
('WTF Gyms - Connaught Place', 'New Delhi',  180, '06:00', '22:00', 'active'),
('WTF Gyms - Bandra West',     'Mumbai',     300, '05:00', '23:00', 'active'),
('WTF Gyms - Powai',           'Mumbai',     250, '05:30', '22:30', 'active'),
('WTF Gyms - Indiranagar',     'Bengaluru',  200, '05:30', '22:00', 'active'),
('WTF Gyms - Koramangala',     'Bengaluru',  180, '06:00', '22:00', 'active'),
('WTF Gyms - Banjara Hills',   'Hyderabad',  160, '06:00', '22:00', 'active'),
('WTF Gyms - Sector 18 Noida', 'Noida',      140, '06:00', '21:30', 'active'),
('WTF Gyms - Salt Lake',       'Kolkata',    120, '06:00', '21:00', 'active'),
('WTF Gyms - Velachery',       'Chennai',    110, '06:00', '21:00', 'active')
ON CONFLICT (name) DO NOTHING;

SELECT id INTO v_gym_lajpat   FROM gyms WHERE name = 'WTF Gyms - Lajpat Nagar';
SELECT id INTO v_gym_cp       FROM gyms WHERE name = 'WTF Gyms - Connaught Place';
SELECT id INTO v_gym_bandra   FROM gyms WHERE name = 'WTF Gyms - Bandra West';
SELECT id INTO v_gym_powai    FROM gyms WHERE name = 'WTF Gyms - Powai';
SELECT id INTO v_gym_indira   FROM gyms WHERE name = 'WTF Gyms - Indiranagar';
SELECT id INTO v_gym_kora     FROM gyms WHERE name = 'WTF Gyms - Koramangala';
SELECT id INTO v_gym_banjara  FROM gyms WHERE name = 'WTF Gyms - Banjara Hills';
SELECT id INTO v_gym_noida    FROM gyms WHERE name = 'WTF Gyms - Sector 18 Noida';
SELECT id INTO v_gym_salt     FROM gyms WHERE name = 'WTF Gyms - Salt Lake';
SELECT id INTO v_gym_vel      FROM gyms WHERE name = 'WTF Gyms - Velachery';

v_gym_ids := ARRAY[
  v_gym_lajpat, v_gym_cp, v_gym_bandra, v_gym_powai, v_gym_indira,
  v_gym_kora, v_gym_banjara, v_gym_noida, v_gym_salt, v_gym_vel
];

RAISE NOTICE 'Seeding gyms... done (10 gyms)';

-- ============================================================================
-- STEP 2: Insert 5,000 members
-- ============================================================================
RAISE NOTICE 'Seeding members...';

INSERT INTO members (
  gym_id, name, email, phone, plan_type, member_type, status,
  joined_at, plan_expires_at
)
SELECT
  CASE
    WHEN i <= 650  THEN v_gym_ids[1]
    WHEN i <= 1200 THEN v_gym_ids[2]
    WHEN i <= 1950 THEN v_gym_ids[3]
    WHEN i <= 2550 THEN v_gym_ids[4]
    WHEN i <= 3100 THEN v_gym_ids[5]
    WHEN i <= 3600 THEN v_gym_ids[6]
    WHEN i <= 4050 THEN v_gym_ids[7]
    WHEN i <= 4450 THEN v_gym_ids[8]
    WHEN i <= 4750 THEN v_gym_ids[9]
    ELSE v_gym_ids[10]
  END AS gym_id,
  first_names[1 + (i % 50)] || ' ' || last_names[1 + (i % 40)] || ' #' || i AS name,
  lower(first_names[1 + (i % 50)]) || '.' || lower(last_names[1 + (i % 40)]) || i || '@gmail.com' AS email,
  '9' || lpad((8000000000 + i)::text, 9, '0') AS phone,
  CASE
    WHEN hashtext(i::text) % 100 < 50 THEN 'monthly'
    WHEN hashtext(i::text) % 100 < 80 THEN 'quarterly'
    ELSE 'annual'
  END AS plan_type,
  CASE WHEN hashtext('type' || i::text) % 100 < 20 THEN 'renewal' ELSE 'new' END AS member_type,
  CASE
    WHEN i <= 650  THEN CASE WHEN hashtext('s1' || i::text) % 100 < 88 THEN 'active' WHEN hashtext('s1b' || i::text) % 100 < 50 THEN 'inactive' ELSE 'frozen' END
    WHEN i <= 1200 THEN CASE WHEN hashtext('s2' || i::text) % 100 < 85 THEN 'active' WHEN hashtext('s2b' || i::text) % 100 < 50 THEN 'inactive' ELSE 'frozen' END
    WHEN i <= 1950 THEN CASE WHEN hashtext('s3' || i::text) % 100 < 90 THEN 'active' WHEN hashtext('s3b' || i::text) % 100 < 50 THEN 'inactive' ELSE 'frozen' END
    WHEN i <= 2550 THEN CASE WHEN hashtext('s4' || i::text) % 100 < 87 THEN 'active' WHEN hashtext('s4b' || i::text) % 100 < 50 THEN 'inactive' ELSE 'frozen' END
    WHEN i <= 3100 THEN CASE WHEN hashtext('s5' || i::text) % 100 < 89 THEN 'active' WHEN hashtext('s5b' || i::text) % 100 < 50 THEN 'inactive' ELSE 'frozen' END
    WHEN i <= 3600 THEN CASE WHEN hashtext('s6' || i::text) % 100 < 86 THEN 'active' WHEN hashtext('s6b' || i::text) % 100 < 50 THEN 'inactive' ELSE 'frozen' END
    WHEN i <= 4050 THEN CASE WHEN hashtext('s7' || i::text) % 100 < 84 THEN 'active' WHEN hashtext('s7b' || i::text) % 100 < 50 THEN 'inactive' ELSE 'frozen' END
    WHEN i <= 4450 THEN CASE WHEN hashtext('s8' || i::text) % 100 < 82 THEN 'active' WHEN hashtext('s8b' || i::text) % 100 < 50 THEN 'inactive' ELSE 'frozen' END
    WHEN i <= 4750 THEN CASE WHEN hashtext('s9' || i::text) % 100 < 80 THEN 'active' WHEN hashtext('s9b' || i::text) % 100 < 50 THEN 'inactive' ELSE 'frozen' END
    ELSE CASE WHEN hashtext('s10' || i::text) % 100 < 78 THEN 'active' WHEN hashtext('s10b' || i::text) % 100 < 50 THEN 'inactive' ELSE 'frozen' END
  END AS status,
  NOW() - (random() * 90 || ' days')::interval AS joined_at,
  NOW() - (random() * 90 || ' days')::interval
    + CASE
        WHEN hashtext('p' || i::text) % 100 < 50 THEN 30
        WHEN hashtext('p' || i::text) % 100 < 80 THEN 90
        ELSE 365
      END * INTERVAL '1 day' AS plan_expires_at
FROM
  generate_series(1, 5000) AS i,
  (SELECT ARRAY[
    'Rahul','Priya','Ankit','Neha','Arjun','Sneha','Vikram','Pooja','Rohan','Divya',
    'Amit','Shreya','Kiran','Meera','Aditya','Nisha','Gaurav','Swati','Rajesh','Kavya',
    'Manish','Deepa','Suresh','Anjali','Vikas','Rekha','Sanjay','Preeti','Nikhil','Sunita',
    'Ajay','Geeta','Vivek','Smita','Ravi','Archana','Sandeep','Priyanka','Tarun','Shilpa',
    'Dev','Pallavi','Harsh','Asha','Akash','Nidhi','Kunal','Mala','Yash','Tanvi'
  ] AS first_names) fn,
  (SELECT ARRAY[
    'Sharma','Mehta','Verma','Gupta','Patel','Singh','Kumar','Joshi','Agarwal','Nair',
    'Reddy','Bose','Das','Chopra','Malhotra','Iyer','Pillai','Rao','Shah','Sinha',
    'Mishra','Dubey','Tiwari','Pandey','Saxena','Kaur','Bhatt','Kapoor','Thakur','Chawla',
    'Bhatia','Khanna','Banerjee','Chatterjee','Mukherjee','Desai','Patil','Naik','More','Sawant'
  ] AS last_names) ln
ON CONFLICT DO NOTHING;

GET DIAGNOSTICS v_count = ROW_COUNT;
RAISE NOTICE 'Seeding members... done (% members)', v_count;

-- Churn risk: 150 active members with last checkin 45-60 days ago
UPDATE members
SET last_checkin_at = NOW() - (45 + random() * 15) * INTERVAL '1 day'
WHERE status = 'active'
  AND hashtext('churn1' || id::text) % 100 < 3
  AND last_checkin_at IS NULL;

-- Churn risk: 80 active members with last checkin 61-90 days ago
UPDATE members
SET last_checkin_at = NOW() - (61 + random() * 30) * INTERVAL '1 day'
WHERE status = 'active'
  AND hashtext('churn2' || id::text) % 100 < 2
  AND last_checkin_at IS NULL;

-- ============================================================================
-- STEP 3: Insert ~270,000 check-ins
-- ============================================================================
-- FIX: use a CTE to compute the random offset ONCE per candidate row.
-- Without this, random() is called independently in SELECT (checkin time)
-- and WHERE (hour weight), producing mismatched hours and filtering out
-- ~95% of rows.
RAISE NOTICE 'Seeding checkins...';

FOR i IN 1..10 LOOP
  INSERT INTO checkins (member_id, gym_id, checked_in, checked_out)
  SELECT
    m.id,
    m.gym_id,
    day_ts + r.sec_offset * INTERVAL '1 second' AS checked_in,
    day_ts + r.sec_offset * INTERVAL '1 second'
      + (45 + random() * 45)::integer * INTERVAL '1 minute' AS checked_out
  FROM
    generate_series(
      NOW() - INTERVAL '90 days',
      NOW() - INTERVAL '2 hours',
      INTERVAL '1 day'
    ) AS day_ts,
    members m,
    LATERAL (SELECT (random() * 3600 * 8)::integer AS sec_offset) r
  WHERE m.gym_id = v_gym_ids[i]
    AND m.status = 'active'
    AND random() < (
      CASE EXTRACT(DOW FROM day_ts)
        WHEN 1 THEN 1.00 WHEN 2 THEN 0.95 WHEN 3 THEN 0.90
        WHEN 4 THEN 0.95 WHEN 5 THEN 0.85 WHEN 6 THEN 0.70
        ELSE 0.45 END
      * CASE EXTRACT(HOUR FROM day_ts + r.sec_offset * INTERVAL '1 second')
          WHEN 5  THEN 0.60
          WHEN 6  THEN 0.60
          WHEN 7  THEN 1.00
          WHEN 8  THEN 1.00
          WHEN 9  THEN 1.00
          WHEN 10 THEN 0.40
          WHEN 11 THEN 0.40
          WHEN 12 THEN 0.30
          WHEN 13 THEN 0.30
          WHEN 14 THEN 0.20
          WHEN 15 THEN 0.20
          WHEN 16 THEN 0.20
          WHEN 17 THEN 0.90
          WHEN 18 THEN 0.90
          WHEN 19 THEN 0.90
          WHEN 20 THEN 0.90
          WHEN 21 THEN 0.35
          WHEN 22 THEN 0.35
          ELSE 0.05 END
      * 13.0
    )
  ON CONFLICT DO NOTHING;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  v_total := v_total + v_count;
  RAISE NOTICE '  Gym % (%): % checkins', i, v_gym_ids[i], v_count;
END LOOP;

RAISE NOTICE 'Seeding checkins... done (% total historical checkins)', v_total;

-- Open check-ins: 5-10 per gym for gyms 1-9 (all except Velachery)
-- Total open across 9 gyms: ~45-90, plus Bandra 280 = 325-370
-- After subtracting Velachery closure (0): net total ~325-370
FOR i IN 1..9 LOOP
  INSERT INTO checkins (member_id, gym_id, checked_in, checked_out)
  SELECT
    m.id,
    m.gym_id,
    NOW() - (s * 2 + (random() * 30)::integer) * INTERVAL '1 minute',
    NULL
  FROM
    generate_series(1, (5 + (hashtext(v_gym_ids[i]::text) % 6))::integer) AS s,
    LATERAL (
      SELECT id, gym_id
      FROM members
      WHERE gym_id = v_gym_ids[i] AND status = 'active'
      ORDER BY hashtext(s::text || v_gym_ids[i]::text)
      LIMIT 1
    ) m
  ON CONFLICT DO NOTHING;

  GET DIAGNOSTICS v_count = ROW_COUNT;
  RAISE NOTICE '  Open checkins for gym %: %', i, v_count;
END LOOP;

-- ============================================================================
-- ANOMALY SCENARIO A: Velachery — zero open check-ins
-- ============================================================================
RAISE NOTICE 'Seeding anomaly: Velachery zero checkins...';

-- Close any open check-ins from historical seed
UPDATE checkins
SET checked_out = checked_in + INTERVAL '60 minutes'
WHERE gym_id = v_gym_vel AND checked_out IS NULL;

RAISE NOTICE 'Seeding anomaly: Velachery zero checkins... done';

-- ============================================================================
-- ANOMALY SCENARIO B: Bandra West — capacity breach (280 open check-ins)
-- ============================================================================
RAISE NOTICE 'Seeding anomaly: Bandra West capacity breach...';

INSERT INTO checkins (member_id, gym_id, checked_in, checked_out)
SELECT
  m.id,
  m.gym_id,
  NOW() - (s * 2 + (random() * 60)::integer) * INTERVAL '1 minute',
  NULL
FROM
  generate_series(1, 280) AS s,
  LATERAL (
    SELECT id, gym_id
    FROM members
    WHERE gym_id = v_gym_bandra AND status = 'active'
    ORDER BY hashtext(s::text || 'bandra')
    LIMIT 1
  ) m
ON CONFLICT DO NOTHING;

GET DIAGNOSTICS v_count = ROW_COUNT;
RAISE NOTICE 'Seeding anomaly: Bandra West capacity breach... done (% open checkins)', v_count;

-- ============================================================================
-- ANOMALY SCENARIO C: Salt Lake — revenue drop
-- ============================================================================
RAISE NOTICE 'Seeding anomaly: Salt Lake revenue drop...';

-- Last week: 9 payments
INSERT INTO payments (member_id, gym_id, amount, plan_type, payment_type, paid_at)
SELECT m.id, m.gym_id,
  CASE m.plan_type WHEN 'monthly' THEN 1499 WHEN 'quarterly' THEN 3999 ELSE 11999 END,
  m.plan_type, 'new',
  date_trunc('day', NOW() - INTERVAL '7 days') + INTERVAL '10 hours'
FROM members m
WHERE m.gym_id = v_gym_salt AND m.status = 'active'
LIMIT 9
ON CONFLICT DO NOTHING;

-- Today: only 1 payment
INSERT INTO payments (member_id, gym_id, amount, plan_type, payment_type, paid_at)
SELECT id, gym_id, 1499, 'monthly', 'new', NOW() - INTERVAL '30 minutes'
FROM members
WHERE gym_id = v_gym_salt AND status = 'active'
LIMIT 1
ON CONFLICT DO NOTHING;

RAISE NOTICE 'Seeding anomaly: Salt Lake revenue drop... done';

-- ============================================================================
-- STEP 4: Insert payments
-- ============================================================================
RAISE NOTICE 'Seeding payments...';

-- One payment per member (joining payment)
INSERT INTO payments (member_id, gym_id, amount, plan_type, payment_type, paid_at)
SELECT
  id, gym_id,
  CASE plan_type WHEN 'monthly' THEN 1499 WHEN 'quarterly' THEN 3999 ELSE 11999 END,
  plan_type, member_type,
  joined_at + (random() * 5 - 2.5)::integer * INTERVAL '1 minute'
FROM members
ON CONFLICT DO NOTHING;

GET DIAGNOSTICS v_count = ROW_COUNT;
RAISE NOTICE 'Seeding payments... done (% joining payments)', v_count;

-- Renewal members get a second payment
INSERT INTO payments (member_id, gym_id, amount, plan_type, payment_type, paid_at)
SELECT
  id, gym_id,
  CASE plan_type WHEN 'monthly' THEN 1499 WHEN 'quarterly' THEN 3999 ELSE 11999 END,
  plan_type, 'renewal',
  joined_at + CASE plan_type WHEN 'monthly' THEN 30 WHEN 'quarterly' THEN 90 ELSE 365 END * INTERVAL '1 day'
FROM members WHERE member_type = 'renewal'
ON CONFLICT DO NOTHING;

GET DIAGNOSTICS v_count = ROW_COUNT;
RAISE NOTICE 'Seeding payments... done (% renewal payments)', v_count;

-- ============================================================================
-- STEP 5: Sync last_checkin_at on members table
-- ============================================================================
RAISE NOTICE 'Syncing last_checkin_at...';

UPDATE members m
SET last_checkin_at = sub.last_in
FROM (
  SELECT member_id, MAX(checked_in) AS last_in
  FROM checkins GROUP BY member_id
) sub
WHERE m.id = sub.member_id;

GET DIAGNOSTICS v_count = ROW_COUNT;
RAISE NOTICE 'Syncing last_checkin_at... done (% members updated)', v_count;

RAISE NOTICE 'Seed complete.';

END $$;
