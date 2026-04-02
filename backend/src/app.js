const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const wsServer = require('./websocket/server');
const gymsRouter = require('./routes/gyms');
const analyticsRouter = require('./routes/analytics');
const anomaliesRouter = require('./routes/anomalies');
const simulatorRouter = require('./routes/simulator');
const anomalyDetector = require('./jobs/anomalyDetector');
const simulatorService = require('./services/simulatorService');
const pool = require('./db/pool');

const app = express();
const server = http.createServer(app);

wsServer.init(server);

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

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
  anomalyDetector.start();
  simulatorService.init(pool).catch((err) => {
    console.error('Failed to initialize simulatorService:', err.message);
  });
});

module.exports = app;
