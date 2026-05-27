const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');
const { sendPushToUser } = require('../utils/pushNotification');

// GET ALL TIMESHEETS FOR LOGGED IN SUBMITTER
router.get('/my', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, p.name as project_name
      FROM timesheets t
      JOIN projects p ON t.project_id = p.id
      WHERE t.user_id = $1
      ORDER BY t.created_at DESC
    `, [req.user.id]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET SUBMITTER DASHBOARD STATS
router.get('/my/stats', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE status = 'submitted') as submitted,
        COUNT(*) FILTER (WHERE status = 'approved') as approved,
        COUNT(*) FILTER (WHERE status = 'rejected') as rejected,
        COUNT(*) FILTER (WHERE status = 'draft') as drafts
      FROM timesheets
      WHERE user_id = $1
    `, [req.user.id]);
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET SINGLE TIMESHEET WITH ENTRIES
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const timesheet = await pool.query(`
      SELECT t.*, p.name as project_name, u.name as user_name
      FROM timesheets t
      JOIN projects p ON t.project_id = p.id
      JOIN users u ON t.user_id = u.id
      WHERE t.id = $1
    `, [req.params.id]);

    if (!timesheet.rows[0]) return res.status(404).json({ message: 'Timesheet not found' });

    const entries = await pool.query(
      'SELECT * FROM timesheet_entries WHERE timesheet_id = $1 ORDER BY id',
      [req.params.id]
    );

    res.json({ ...timesheet.rows[0], entries: entries.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET ALL SUBMITTED TIMESHEETS (APPROVER)
router.get('/', verifyToken, requireRole('admin', 'approver'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT t.*, p.name as project_name, u.name as user_name
      FROM timesheets t
      JOIN projects p ON t.project_id = p.id
      JOIN users u ON t.user_id = u.id
      WHERE t.status != 'draft'
      ORDER BY t.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// CREATE TIMESHEET (SAVE AS DRAFT)
router.post('/', verifyToken, requireRole('submitter'), async (req, res) => {
  const { project_id, week_start, week_end, entries } = req.body;
  try {
    const timesheet = await pool.query(`
      INSERT INTO timesheets (user_id, project_id, week_start, week_end, status)
      VALUES ($1, $2, $3, $4, 'draft') RETURNING *
    `, [req.user.id, project_id, week_start, week_end]);

    const timesheetId = timesheet.rows[0].id;

    for (const entry of entries) {
      await pool.query(`
        INSERT INTO timesheet_entries (timesheet_id, day_name, work_description, hours)
        VALUES ($1, $2, $3, $4)
      `, [timesheetId, entry.day_name, entry.work_description, entry.hours]);
    }

    res.status(201).json(timesheet.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// UPDATE TIMESHEET (EDIT DRAFT)
router.put('/:id', verifyToken, requireRole('submitter'), async (req, res) => {
  const { project_id, week_start, week_end, entries } = req.body;
  try {
    await pool.query(`
      UPDATE timesheets SET project_id=$1, week_start=$2, week_end=$3
      WHERE id=$4 AND user_id=$5 AND status='draft'
    `, [project_id, week_start, week_end, req.params.id, req.user.id]);

    await pool.query('DELETE FROM timesheet_entries WHERE timesheet_id = $1', [req.params.id]);

    for (const entry of entries) {
      await pool.query(`
        INSERT INTO timesheet_entries (timesheet_id, day_name, work_description, hours)
        VALUES ($1, $2, $3, $4)
      `, [req.params.id, entry.day_name, entry.work_description, entry.hours]);
    }

    res.json({ message: 'Timesheet updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// SUBMIT TIMESHEET
router.patch('/:id/submit', verifyToken, requireRole('submitter'), async (req, res) => {
  try {
    const timesheet = await pool.query(
      'UPDATE timesheets SET status=$1, submitted_at=$2 WHERE id=$3 AND user_id=$4 AND status=$5 RETURNING *',
      ['submitted', new Date(), req.params.id, req.user.id, 'draft']
    );

    if (!timesheet.rows[0]) return res.status(400).json({ message: 'Timesheet not found or already submitted' });

    // GET APPROVERS AND NOTIFY THEM
    const approvers = await pool.query('SELECT id FROM users WHERE role = $1', ['approver']);
  for (const approver of approvers.rows) {
      await pool.query(
        'INSERT INTO notifications (user_id, message) VALUES ($1, $2)',
        [approver.id, `${req.user.name} has submitted a timesheet for review`]
      );
      await sendPushToUser(pool, approver.id, {
        title: 'New Timesheet Submitted',
        body: `${req.user.name} submitted a timesheet for review.`,
      });
    }

    res.json(timesheet.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// APPROVE OR REJECT TIMESHEET
router.patch('/:id/review', verifyToken, requireRole('approver', 'admin'), async (req, res) => {
  const { status, rejection_reason } = req.body;
  try {
    const timesheet = await pool.query(`
      UPDATE timesheets SET status=$1, rejection_reason=$2, reviewed_at=$3
      WHERE id=$4 RETURNING *
    `, [status, rejection_reason || null, new Date(), req.params.id]);

    if (!timesheet.rows[0]) return res.status(404).json({ message: 'Timesheet not found' });

    // NOTIFY SUBMITTER
await pool.query(
      'INSERT INTO notifications (user_id, message) VALUES ($1, $2)',
      [timesheet.rows[0].user_id, `Your timesheet has been ${status}`]
    );
    await sendPushToUser(pool, timesheet.rows[0].user_id, {
      title: `Timesheet ${status === 'approved' ? 'Approved ✅' : 'Rejected ❌'}`,
      body: status === 'approved'
        ? 'Your timesheet has been approved.'
        : `Your timesheet was rejected: ${rejection_reason}`,
    });

    res.json(timesheet.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;