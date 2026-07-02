/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_komisi");

  const record0 = new Record(collection);
    const record0_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-001'");
    if (!record0_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-001'\""); }
    record0.set("jamaah_id", record0_jamaah_idLookup.id);
    record0.set("marketing", "Rina Wijaya");
    record0.set("nominal", 1400000);
    record0.set("persentase", 5);
    record0.set("status", "Siap Dibayar");
    record0.set("tanggal_komisi", "2026-01-15");
  try {
    app.save(record0);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record1 = new Record(collection);
    const record1_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-002'");
    if (!record1_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-002'\""); }
    record1.set("jamaah_id", record1_jamaah_idLookup.id);
    record1.set("marketing", "Budi Santoso");
    record1.set("nominal", 1050000);
    record1.set("persentase", 3);
    record1.set("status", "Menunggu Verifikasi");
    record1.set("tanggal_komisi", "2026-01-20");
  try {
    app.save(record1);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record2 = new Record(collection);
    const record2_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-003'");
    if (!record2_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-003'\""); }
    record2.set("jamaah_id", record2_jamaah_idLookup.id);
    record2.set("marketing", "Rina Wijaya");
    record2.set("nominal", 2500000);
    record2.set("persentase", 5);
    record2.set("status", "Siap Dibayar");
    record2.set("tanggal_komisi", "2026-01-25");
  try {
    app.save(record2);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record3 = new Record(collection);
    const record3_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-004'");
    if (!record3_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-004'\""); }
    record3.set("jamaah_id", record3_jamaah_idLookup.id);
    record3.set("marketing", "Hendra Kusuma");
    record3.set("nominal", 1400000);
    record3.set("persentase", 5);
    record3.set("status", "Sudah Dibayar");
    record3.set("tanggal_komisi", "2026-01-18");
  try {
    app.save(record3);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record4 = new Record(collection);
    const record4_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-005'");
    if (!record4_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-005'\""); }
    record4.set("jamaah_id", record4_jamaah_idLookup.id);
    record4.set("marketing", "Dewi Lestari");
    record4.set("nominal", 1050000);
    record4.set("persentase", 3);
    record4.set("status", "Siap Dibayar");
    record4.set("tanggal_komisi", "2026-02-01");
  try {
    app.save(record4);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record5 = new Record(collection);
    const record5_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-006'");
    if (!record5_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-006'\""); }
    record5.set("jamaah_id", record5_jamaah_idLookup.id);
    record5.set("marketing", "Rudi Hermawan");
    record5.set("nominal", 1500000);
    record5.set("persentase", 3);
    record5.set("status", "Menunggu Verifikasi");
    record5.set("tanggal_komisi", "2026-02-05");
  try {
    app.save(record5);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record6 = new Record(collection);
    const record6_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-008'");
    if (!record6_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-008'\""); }
    record6.set("jamaah_id", record6_jamaah_idLookup.id);
    record6.set("marketing", "Eka Putri");
    record6.set("nominal", 1050000);
    record6.set("persentase", 3);
    record6.set("status", "Sudah Dibayar");
    record6.set("tanggal_komisi", "2026-01-25");
  try {
    app.save(record6);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record7 = new Record(collection);
    const record7_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-009'");
    if (!record7_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-009'\""); }
    record7.set("jamaah_id", record7_jamaah_idLookup.id);
    record7.set("marketing", "Fajar Nugroho");
    record7.set("nominal", 2500000);
    record7.set("persentase", 5);
    record7.set("status", "Siap Dibayar");
    record7.set("tanggal_komisi", "2026-01-30");
  try {
    app.save(record7);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record8 = new Record(collection);
    const record8_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-013'");
    if (!record8_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-013'\""); }
    record8.set("jamaah_id", record8_jamaah_idLookup.id);
    record8.set("marketing", "Gita Handoko");
    record8.set("nominal", 1400000);
    record8.set("persentase", 5);
    record8.set("status", "Sudah Dibayar");
    record8.set("tanggal_komisi", "2026-02-03");
  try {
    app.save(record8);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record9 = new Record(collection);
    const record9_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-014'");
    if (!record9_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-014'\""); }
    record9.set("jamaah_id", record9_jamaah_idLookup.id);
    record9.set("marketing", "Joko Santoso");
    record9.set("nominal", 1050000);
    record9.set("persentase", 3);
    record9.set("status", "Menunggu Verifikasi");
    record9.set("tanggal_komisi", "2026-02-12");
  try {
    app.save(record9);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }
}, (app) => {
  // Rollback: record IDs not known, manual cleanup needed
})