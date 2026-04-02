const express = require('express');
const router = express.Router();
const simulatorService = require('../services/simulatorService');
const pool = require('../db/pool');

router.post('/start', async (req, res) => {
  try {
    const speed = req.body.speed || 1;
    if (![1, 5, 10].includes(speed)) {
      return res.status(400).json({ error: 'speed must be 1, 5, or 10' });
    }
    simulatorService.start(speed);
    res.json({ status: 'started', speed });
  } catch (err) {
    console.error('POST /api/simulator/start error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/stop', (req, res) => {
  try {
    simulatorService.stop();
    res.json({ status: 'stopped' });
  } catch (err) {
    console.error('POST /api/simulator/stop error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

router.post('/reset', async (req, res) => {
  try {
    simulatorService.stop();
    await pool.query(
      'UPDATE checkins SET checked_out = NOW() WHERE checked_out IS NULL'
    );
    res.json({ status: 'reset', message: 'All open check-ins closed' });
  } catch (err) {
    console.error('POST /api/simulator/reset error:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
