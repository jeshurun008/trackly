const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const pool = require('../config/db');

// Expose public VAPID key to frontend
router.get('/vapid-public-key', (req, res) => {
  if (!process.env.VAPID_PUBLIC_KEY) {
    return res.status(500).json({ message: 'VAPID public key is not configured.' });
  }
  res.json({ publicKey: process.env.VAPID_PUBLIC_KEY });
});

// Save browser push subscription
router.post('/subscribe', verifyToken, async (req, res) => {
  const { endpoint, keys } = req.body;
  const { p256dh, auth } = keys;
  const userId = req.user.id;

  try {
    await pool.query(
      `INSERT INTO push_subscriptions (user_id, endpoint, p256dh, auth)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (endpoint) DO UPDATE SET p256dh = $3, auth = $4`,
      [userId, endpoint, p256dh, auth]
    );
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save subscription' });
  }
});

module.exports = router;