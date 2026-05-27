const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken, requireRole } = require('../middleware/auth');

// GET ALL MAPPINGS
router.get('/', verifyToken, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT up.id, u.name as user_name, u.email, p.name as project_name, p.id as project_id, u.id as user_id
      FROM user_projects up
      JOIN users u ON up.user_id = u.id
      JOIN projects p ON up.project_id = p.id
      ORDER BY u.name
    `);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET PROJECTS FOR A SPECIFIC USER
router.get('/user/:userId', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.id, p.name, p.description
      FROM user_projects up
      JOIN projects p ON up.project_id = p.id
      WHERE up.user_id = $1
    `, [req.params.userId]);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// ASSIGN USER TO PROJECT
router.post('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { user_id, project_id } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO user_projects (user_id, project_id) VALUES ($1, $2) RETURNING *',
      [user_id, project_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ message: 'User already assigned to this project' });
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// REMOVE USER FROM PROJECT
router.delete('/', verifyToken, requireRole('admin'), async (req, res) => {
  const { user_id, project_id } = req.body;
  try {
    await pool.query(
      'DELETE FROM user_projects WHERE user_id = $1 AND project_id = $2',
      [user_id, project_id]
    );
    res.json({ message: 'Mapping removed' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;