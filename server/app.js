const express = require('express');
const cors = require('cors');
const applicationRoutes = require('./routes/applicationRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'resutrack-api' });
});

app.use('/api/applications', applicationRoutes);
app.use(errorHandler);

module.exports = app;
