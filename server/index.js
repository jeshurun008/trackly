const express = require('express');
const cors = require('cors');
require('dotenv').config();
require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/user-projects', require('./routes/userProjects'));
app.use('/api/timesheets', require('./routes/timesheets'));
app.use('/api/notifications', require('./routes/notifications'));
const pushRoutes = require('./routes/push');
app.use('/api/push', pushRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'Trackly API running ✅' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on port ${PORT}`);
});