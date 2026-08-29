const fs = require('fs');
const path = require('path');
const db = require('./db');

(async () => {
  try {
    const sql = fs.readFileSync(path.join(__dirname, '../migrations/0001-init.sql'), 'utf8');
    await db.pool.query(sql);
    console.log('Migration applied');
    process.exit(0);
  } catch (err) {
    console.error('Migration error', err);
    process.exit(1);
  }
})();
