const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const gymsRouter = require('./routes/gyms');
const analyticsRouter = require('./routes/analytics');
const anomaliesRouter = require('./routes/anomalies');
const simulatorRouter = require('./routes/simulator');

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() });
});

app.use('/api/gyms', gymsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/anomalies', anomaliesRouter);
app.use('/api/simulator', simulatorRouter);

module.exports = app;
