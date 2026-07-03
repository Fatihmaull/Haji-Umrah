const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('./haji_umrah.db');
db.all(
  `SELECT u.email, a.nama, a.temp_password, a.id as agen_id
   FROM users u
   JOIN nwh_agents a ON a.email = u.email
   WHERE u.role = 'agent'
   ORDER BY u.email`,
  (err, rows) => {
    if (err) { console.error(err.message); return db.close(); }
    console.log('Email'.padEnd(28) + 'Nama'.padEnd(25) + 'Password'.padEnd(16) + 'Agent ID (nwh_agents.id)');
    console.log('-'.repeat(95));
    rows.forEach(r => {
      console.log(
        String(r.email).padEnd(28) +
        String(r.nama).padEnd(25) +
        String(r.temp_password).padEnd(16) +
        r.agen_id
      );
    });
    db.close();
  }
);
