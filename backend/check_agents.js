const sqlite3 = require('sqlite3');
const db = new sqlite3.Database('./haji_umrah.db');

db.get('SELECT COUNT(*) as total FROM nwh_jamaah', (e, r) => {
  console.log('Total jamaah:', r ? r.total : 'error');
});
db.get('SELECT COUNT(*) as total FROM nwh_komisi', (e, r) => {
  console.log('Total komisi:', r ? r.total : 'error');
});

// Separate subqueries to avoid cartesian product
db.all(
  `SELECT 
     a.nama,
     (SELECT COUNT(*) FROM nwh_jamaah j WHERE j.agen_id = a.id) as jamaah_count,
     (SELECT COUNT(*) FROM nwh_komisi k WHERE k.agen_id = a.id) as komisi_count
   FROM nwh_agents a
   WHERE a.approval_status = 'Approved'
   ORDER BY jamaah_count DESC`,
  (err, rows) => {
    if (err) { console.error(err.message); return db.close(); }
    console.log('\nNama Agen'.padEnd(32) + 'Jamaah'.padEnd(10) + 'Komisi');
    console.log('-'.repeat(55));
    rows.forEach(r => {
      console.log(String(r.nama).padEnd(32) + String(r.jamaah_count).padEnd(10) + r.komisi_count);
    });
    db.close();
  }
);
