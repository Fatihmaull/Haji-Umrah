/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const records = app.findRecordsByFilter("nwh_jamaah", "nama = 'Budi Santoso' || nama = 'Siti Aminah' || nama = 'Andi Wijaya' || nama = 'Rini Kusuma' || nama = 'Hendra Gunawan' || nama = 'Dewi Lestari' || nama = 'Bambang Sutrisno' || nama = 'Yuni Handayani'");
  for (const record of records) {
    app.delete(record);
  }
}, (app) => {
  // Rollback: record data not stored, manual restore needed
})