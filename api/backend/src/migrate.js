const fs = require('fs');
const db = require('./db');
const sql = fs.readFileSync(__dirname + '/../migrations/0001-init.sql', 'utf8');
db.exec(sql);
console.log('Migration applied');
