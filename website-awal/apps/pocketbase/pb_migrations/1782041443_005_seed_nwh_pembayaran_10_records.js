/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_pembayaran");

  const record0 = new Record(collection);
    const record0_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NUP001'");
    if (!record0_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NUP001'\""); }
    record0.set("jamaah_id", record0_jamaah_idLookup.id);
    record0.set("nominal", 7500000);
    record0.set("metode", "Transfer Bank");
    record0.set("status", "Terverifikasi");
    record0.set("tanggal_pembayaran", "2024-01-16");
    record0.set("catatan", "DP 50% untuk Umrah Standar");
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
    const record1_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NUP001'");
    if (!record1_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NUP001'\""); }
    record1.set("jamaah_id", record1_jamaah_idLookup.id);
    record1.set("nominal", 7500000);
    record1.set("metode", "Transfer Bank");
    record1.set("status", "Terverifikasi");
    record1.set("tanggal_pembayaran", "2024-02-16");
    record1.set("catatan", "Cicilan 50% untuk Umrah Standar");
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
    const record2_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NUP002'");
    if (!record2_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NUP002'\""); }
    record2.set("jamaah_id", record2_jamaah_idLookup.id);
    record2.set("nominal", 11000000);
    record2.set("metode", "Transfer Bank");
    record2.set("status", "Terverifikasi");
    record2.set("tanggal_pembayaran", "2024-01-21");
    record2.set("catatan", "DP 50% untuk Umrah Plus");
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
    const record3_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NUP002'");
    if (!record3_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NUP002'\""); }
    record3.set("jamaah_id", record3_jamaah_idLookup.id);
    record3.set("nominal", 11000000);
    record3.set("metode", "Transfer Bank");
    record3.set("status", "Terverifikasi");
    record3.set("tanggal_pembayaran", "2024-02-21");
    record3.set("catatan", "Cicilan 50% untuk Umrah Plus");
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
    const record4_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NUP003'");
    if (!record4_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NUP003'\""); }
    record4.set("jamaah_id", record4_jamaah_idLookup.id);
    record4.set("nominal", 22500000);
    record4.set("metode", "Transfer Bank");
    record4.set("status", "Terverifikasi");
    record4.set("tanggal_pembayaran", "2024-01-11");
    record4.set("catatan", "DP 50% untuk Haji Furoda");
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
    const record5_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NUP003'");
    if (!record5_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NUP003'\""); }
    record5.set("jamaah_id", record5_jamaah_idLookup.id);
    record5.set("nominal", 22500000);
    record5.set("metode", "Transfer Bank");
    record5.set("status", "Terverifikasi");
    record5.set("tanggal_pembayaran", "2024-02-11");
    record5.set("catatan", "Cicilan 50% untuk Haji Furoda");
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
    const record6_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NUP004'");
    if (!record6_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NUP004'\""); }
    record6.set("jamaah_id", record6_jamaah_idLookup.id);
    record6.set("nominal", 6000000);
    record6.set("metode", "Transfer Bank");
    record6.set("status", "Pending");
    record6.set("tanggal_pembayaran", "2024-02-02");
    record6.set("catatan", "DP 50% untuk Umrah Hemat");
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
    const record7_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NUP005'");
    if (!record7_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NUP005'\""); }
    record7.set("jamaah_id", record7_jamaah_idLookup.id);
    record7.set("nominal", 15000000);
    record7.set("metode", "Transfer Bank");
    record7.set("status", "Terverifikasi");
    record7.set("tanggal_pembayaran", "2024-02-06");
    record7.set("catatan", "DP 50% untuk Umrah Eksklusif");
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
    const record8_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NUP005'");
    if (!record8_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NUP005'\""); }
    record8.set("jamaah_id", record8_jamaah_idLookup.id);
    record8.set("nominal", 15000000);
    record8.set("metode", "Transfer Bank");
    record8.set("status", "Terverifikasi");
    record8.set("tanggal_pembayaran", "2024-03-06");
    record8.set("catatan", "Cicilan 50% untuk Umrah Eksklusif");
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
    const record9_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NUP006'");
    if (!record9_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NUP006'\""); }
    record9.set("jamaah_id", record9_jamaah_idLookup.id);
    record9.set("nominal", 7500000);
    record9.set("metode", "Transfer Bank");
    record9.set("status", "Pending");
    record9.set("tanggal_pembayaran", "2024-02-11");
    record9.set("catatan", "DP 50% untuk Umrah Standar");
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