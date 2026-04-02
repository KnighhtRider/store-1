const simulatorService = require('../services/simulatorService');
const pool = require('../db/pool');

let initialized = false;

async function ensureInit() {
  if (!initialized) {
    await simulatorService.init(pool);
    initialized = true;
  }
}

function start(speed) {
  ensureInit().then(() => {
    simulatorService.start(speed);
  });
}

function stop() {
  simulatorService.stop();
}

async function reset() {
  simulatorService.stop();
  await pool.query("UPDATE checkins SET checked_out = NOW() WHERE checked_out IS NULL");
  console.log('Simulator reset: all open check-ins closed');
}

module.exports = { start, stop, reset };
