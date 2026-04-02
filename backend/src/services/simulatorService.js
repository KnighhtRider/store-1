const { broadcast } = require('../websocket/server');
const pool = require('../db/pool');

let isRunning = false;
let speed = 1;
let gymCache = [];
let intervalId = null;

async function init(dbPool) {
  const { rows } = await dbPool.query('SELECT * FROM gyms WHERE status = $1', ['active']);
  gymCache = rows;
  console.log(`Simulator initialized with ${gymCache.length} gyms`);
}

function getHourlyMultiplier() {
  const hour = new Date().getHours();
  if (hour >= 7 && hour <= 9) return 1.0;
  if (hour >= 17 && hour <= 20) return 0.9;
  if (hour >= 5 && hour <= 6) return 0.6;
  if (hour >= 10 && hour <= 11) return 0.4;
  if (hour >= 12 && hour <= 13) return 0.3;
  if (hour >= 14 && hour <= 16) return 0.2;
  if (hour >= 21 && hour <= 22) return 0.35;
  return 0.05;
}

function pickRandomGym() {
  return gymCache[Math.floor(Math.random() * gymCache.length)];
}

async function generateCheckInEvent(gym) {
  try {
    const memberResult = await pool.query(`
      SELECT id, name FROM members
      WHERE gym_id = $1 AND status = 'active'
        AND NOT EXISTS (
          SELECT 1 FROM checkins c
          WHERE c.member_id = members.id AND c.checked_out IS NULL
        )
      ORDER BY RANDOM()
      LIMIT 1
    `, [gym.id]);

    if (memberResult.rows.length === 0) return null;

    const member = memberResult.rows[0];

    await pool.query(
      'INSERT INTO checkins (member_id, gym_id, checked_in) VALUES ($1, $2, NOW())',
      [member.id, gym.id]
    );

    const occResult = await pool.query(
      'SELECT COUNT(*) AS occ FROM checkins WHERE gym_id = $1 AND checked_out IS NULL',
      [gym.id]
    );

    const currentOccupancy = parseInt(occResult.rows[0].occ);

    return {
      type: 'CHECKIN_EVENT',
      gym_id: gym.id,
      gym_name: gym.name,
      member_name: member.name,
      member_id: member.id,
      current_occupancy: currentOccupancy,
      capacity_pct: Math.round(currentOccupancy / gym.capacity * 100)
    };
  } catch (err) {
    console.error('generateCheckInEvent error:', err.message);
    return null;
  }
}

async function generateCheckOutEvent(gym) {
  try {
    const checkinResult = await pool.query(`
      SELECT c.id AS checkin_id, c.member_id, m.name AS member_name
      FROM checkins c
      JOIN members m ON m.id = c.member_id
      WHERE c.gym_id = $1 AND c.checked_out IS NULL
      ORDER BY RANDOM()
      LIMIT 1
    `, [gym.id]);

    if (checkinResult.rows.length === 0) return null;

    const checkin = checkinResult.rows[0];

    await pool.query(
      'UPDATE checkins SET checked_out = NOW() WHERE id = $1',
      [checkin.checkin_id]
    );

    const occResult = await pool.query(
      'SELECT COUNT(*) AS occ FROM checkins WHERE gym_id = $1 AND checked_out IS NULL',
      [gym.id]
    );

    const currentOccupancy = parseInt(occResult.rows[0].occ);

    return {
      type: 'CHECKOUT_EVENT',
      gym_id: gym.id,
      gym_name: gym.name,
      member_name: checkin.member_name,
      member_id: checkin.member_id,
      current_occupancy: currentOccupancy,
      capacity_pct: Math.round(currentOccupancy / gym.capacity * 100)
    };
  } catch (err) {
    console.error('generateCheckOutEvent error:', err.message);
    return null;
  }
}

async function generatePaymentEvent(gym) {
  try {
    const memberResult = await pool.query(`
      SELECT id, name, plan_type
      FROM members
      WHERE gym_id = $1 AND status = 'active'
        AND plan_expires_at < NOW() + INTERVAL '7 days'
      ORDER BY RANDOM()
      LIMIT 1
    `, [gym.id]);

    if (memberResult.rows.length === 0) return null;

    const member = memberResult.rows[0];
    const amounts = { monthly: 1499, quarterly: 3999, annual: 11999 };
    const days = { monthly: 30, quarterly: 90, annual: 365 };
    const amount = amounts[member.plan_type];

    await pool.query(
      'INSERT INTO payments (member_id, gym_id, amount, plan_type, payment_type) VALUES ($1, $2, $3, $4, $5)',
      [member.id, gym.id, amount, member.plan_type, 'renewal']
    );

    await pool.query(
      'UPDATE members SET plan_expires_at = plan_expires_at + ($1 || \' days\')::interval WHERE id = $2',
      [days[member.plan_type].toString(), member.id]
    );

    return {
      type: 'PAYMENT_EVENT',
      gym_id: gym.id,
      gym_name: gym.name,
      member_name: member.name,
      member_id: member.id,
      amount,
      plan_type: member.plan_type
    };
  } catch (err) {
    console.error('generatePaymentEvent error:', err.message);
    return null;
  }
}

async function tick() {
  if (!isRunning || gymCache.length === 0) return;

  const multiplier = getHourlyMultiplier();
  if (Math.random() > multiplier) return;

  const eventCount = Math.floor(Math.random() * 3) + 1;

  for (let i = 0; i < eventCount; i++) {
    const gym = pickRandomGym();
    const roll = Math.random();

    let event = null;
    if (roll < 0.45) {
      event = await generateCheckInEvent(gym);
    } else if (roll < 0.80) {
      event = await generateCheckOutEvent(gym);
    } else {
      event = await generatePaymentEvent(gym);
    }

    if (event) {
      broadcast(event.type, event);
    }
  }
}

function start(newSpeed) {
  speed = newSpeed || speed;
  if (isRunning) {
    stop();
  }
  isRunning = true;
  const intervalMs = Math.max(2000 / speed, 100);
  intervalId = setInterval(tick, intervalMs);
  console.log(`Simulator started (speed: ${speed}, interval: ${intervalMs}ms)`);
}

function stop() {
  isRunning = false;
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
  console.log('Simulator stopped');
}

module.exports = {
  init,
  start,
  stop,
  get isRunning() { return isRunning; },
  get speed() { return speed; }
};
