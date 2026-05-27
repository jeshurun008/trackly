const fs = require('fs');
const path = require('path');
const pool = require('../config/db');

(async () => {
  try {
    const migrationPath = path.resolve(__dirname, '../migrations/0001_initial_schema.sql');
    const migrationSql = fs.readFileSync(migrationPath, 'utf8');

    console.log('Running migration:', migrationPath);
    await pool.query(migrationSql);
    console.log('✅ Migration applied successfully');
  } catch (err) {
    console.error('❌ Migration failed:', err.message || err);
    process.exit(1);
  } finally {
    await pool.end();
  }
})();
