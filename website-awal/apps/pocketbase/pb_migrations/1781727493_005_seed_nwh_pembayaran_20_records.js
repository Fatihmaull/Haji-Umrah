/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_pembayaran");

  const record0 = new Record(collection);
    const record0_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-001'");
    if (!record0_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-001'\""); }
    record0.set("jamaah_id", record0_jamaah_idLookup.id);
    record0.set("nominal", 10000000);
    record0.set("metode", "Transfer Bank");
    record0.set("status", "Terverifikasi");
    record0.set("tanggal_pembayaran", "2026-01-15");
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
    record1.set("nominal", 35000000);
    record1.set("metode", "Transfer Bank");
    record1.set("status", "Terverifikasi");
    record1.set("tanggal_pembayaran", "2026-01-20");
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
    const record2_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-004'");
    if (!record2_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-004'\""); }
    record2.set("jamaah_id", record2_jamaah_idLookup.id);
    record2.set("nominal", 28000000);
    record2.set("metode", "Transfer Bank");
    record2.set("status", "Terverifikasi");
    record2.set("tanggal_pembayaran", "2026-01-18");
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
    const record3_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-005'");
    if (!record3_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-005'\""); }
    record3.set("jamaah_id", record3_jamaah_idLookup.id);
    record3.set("nominal", 10000000);
    record3.set("metode", "Tunai");
    record3.set("status", "Terverifikasi");
    record3.set("tanggal_pembayaran", "2026-02-01");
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
    record4.set("nominal", 5000000);
    record4.set("metode", "Transfer Bank");
    record4.set("status", "Terverifikasi");
    record4.set("tanggal_pembayaran", "2026-02-15");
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
    record5.set("nominal", 15000000);
    record5.set("metode", "Transfer Bank");
    record5.set("status", "Terverifikasi");
    record5.set("tanggal_pembayaran", "2026-02-05");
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
    const record6_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-006'");
    if (!record6_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-006'\""); }
    record6.set("jamaah_id", record6_jamaah_idLookup.id);
    record6.set("nominal", 10000000);
    record6.set("metode", "Cicilan");
    record6.set("status", "Menunggu Verifikasi");
    record6.set("tanggal_pembayaran", "2026-02-20");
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
    const record7_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-008'");
    if (!record7_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-008'\""); }
    record7.set("jamaah_id", record7_jamaah_idLookup.id);
    record7.set("nominal", 35000000);
    record7.set("metode", "Transfer Bank");
    record7.set("status", "Terverifikasi");
    record7.set("tanggal_pembayaran", "2026-01-25");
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
    const record8_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-009'");
    if (!record8_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-009'\""); }
    record8.set("jamaah_id", record8_jamaah_idLookup.id);
    record8.set("nominal", 50000000);
    record8.set("metode", "Transfer Bank");
    record8.set("status", "Terverifikasi");
    record8.set("tanggal_pembayaran", "2026-01-30");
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
    const record9_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-010'");
    if (!record9_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-010'\""); }
    record9.set("jamaah_id", record9_jamaah_idLookup.id);
    record9.set("nominal", 8000000);
    record9.set("metode", "Tunai");
    record9.set("status", "Terverifikasi");
    record9.set("tanggal_pembayaran", "2026-02-10");
  try {
    app.save(record9);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record10 = new Record(collection);
    const record10_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-012'");
    if (!record10_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-012'\""); }
    record10.set("jamaah_id", record10_jamaah_idLookup.id);
    record10.set("nominal", 20000000);
    record10.set("metode", "Transfer Bank");
    record10.set("status", "Terverifikasi");
    record10.set("tanggal_pembayaran", "2026-02-08");
  try {
    app.save(record10);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record11 = new Record(collection);
    const record11_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-012'");
    if (!record11_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-012'\""); }
    record11.set("jamaah_id", record11_jamaah_idLookup.id);
    record11.set("nominal", 10000000);
    record11.set("metode", "Cicilan");
    record11.set("status", "Menunggu Verifikasi");
    record11.set("tanggal_pembayaran", "2026-02-25");
  try {
    app.save(record11);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record12 = new Record(collection);
    const record12_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-013'");
    if (!record12_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-013'\""); }
    record12.set("jamaah_id", record12_jamaah_idLookup.id);
    record12.set("nominal", 28000000);
    record12.set("metode", "Transfer Bank");
    record12.set("status", "Terverifikasi");
    record12.set("tanggal_pembayaran", "2026-02-03");
  try {
    app.save(record12);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record13 = new Record(collection);
    const record13_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-014'");
    if (!record13_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-014'\""); }
    record13.set("jamaah_id", record13_jamaah_idLookup.id);
    record13.set("nominal", 15000000);
    record13.set("metode", "Transfer Bank");
    record13.set("status", "Terverifikasi");
    record13.set("tanggal_pembayaran", "2026-02-12");
  try {
    app.save(record13);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record14 = new Record(collection);
    const record14_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-014'");
    if (!record14_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-014'\""); }
    record14.set("jamaah_id", record14_jamaah_idLookup.id);
    record14.set("nominal", 5000000);
    record14.set("metode", "Tunai");
    record14.set("status", "Menunggu Verifikasi");
    record14.set("tanggal_pembayaran", "2026-02-28");
  try {
    app.save(record14);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record15 = new Record(collection);
    const record15_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-001'");
    if (!record15_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-001'\""); }
    record15.set("jamaah_id", record15_jamaah_idLookup.id);
    record15.set("nominal", 5000000);
    record15.set("metode", "Cicilan");
    record15.set("status", "Menunggu Verifikasi");
    record15.set("tanggal_pembayaran", "2026-03-05");
  try {
    app.save(record15);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record16 = new Record(collection);
    const record16_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-007'");
    if (!record16_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-007'\""); }
    record16.set("jamaah_id", record16_jamaah_idLookup.id);
    record16.set("nominal", 10000000);
    record16.set("metode", "Transfer Bank");
    record16.set("status", "Ditolak");
    record16.set("tanggal_pembayaran", "2026-02-14");
  try {
    app.save(record16);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record17 = new Record(collection);
    const record17_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-011'");
    if (!record17_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-011'\""); }
    record17.set("jamaah_id", record17_jamaah_idLookup.id);
    record17.set("nominal", 15000000);
    record17.set("metode", "Transfer Bank");
    record17.set("status", "Menunggu Verifikasi");
    record17.set("tanggal_pembayaran", "2026-03-01");
  try {
    app.save(record17);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record18 = new Record(collection);
    const record18_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-003'");
    if (!record18_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-003'\""); }
    record18.set("jamaah_id", record18_jamaah_idLookup.id);
    record18.set("nominal", 20000000);
    record18.set("metode", "Cicilan");
    record18.set("status", "Menunggu Verifikasi");
    record18.set("tanggal_pembayaran", "2026-03-10");
  try {
    app.save(record18);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record19 = new Record(collection);
    const record19_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-003'");
    if (!record19_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-003'\""); }
    record19.set("jamaah_id", record19_jamaah_idLookup.id);
    record19.set("nominal", 15000000);
    record19.set("metode", "Transfer Bank");
    record19.set("status", "Terverifikasi");
    record19.set("tanggal_pembayaran", "2026-03-15");
  try {
    app.save(record19);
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