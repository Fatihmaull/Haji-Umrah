/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_pembayaran");

  const record0 = new Record(collection);
    const record0_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nama='Haji Mahmud'");
    if (!record0_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nama='Haji Mahmud'\""); }
    record0.set("jamaah_id", record0_jamaah_idLookup.id);
    record0.set("nominal", 12500000);
    record0.set("metode", "Transfer Bank");
    record0.set("status", "Terverifikasi");
    record0.set("tanggal_pembayaran", "2024-01-16");
    record0.set("catatan", "DP 50%");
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
    const record1_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nama='Haji Mahmud'");
    if (!record1_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nama='Haji Mahmud'\""); }
    record1.set("jamaah_id", record1_jamaah_idLookup.id);
    record1.set("nominal", 12500000);
    record1.set("metode", "Transfer Bank");
    record1.set("status", "Terverifikasi");
    record1.set("tanggal_pembayaran", "2024-02-15");
    record1.set("catatan", "Pelunasan");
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
    const record2_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nama='Ibu Fatimah'");
    if (!record2_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nama='Ibu Fatimah'\""); }
    record2.set("jamaah_id", record2_jamaah_idLookup.id);
    record2.set("nominal", 9000000);
    record2.set("metode", "Transfer Bank");
    record2.set("status", "Pending");
    record2.set("tanggal_pembayaran", "2024-01-21");
    record2.set("catatan", "DP 50%");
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
    const record3_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nama='Pak Rahmat'");
    if (!record3_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nama='Pak Rahmat'\""); }
    record3.set("jamaah_id", record3_jamaah_idLookup.id);
    record3.set("nominal", 14000000);
    record3.set("metode", "Transfer Bank");
    record3.set("status", "Terverifikasi");
    record3.set("tanggal_pembayaran", "2024-01-26");
    record3.set("catatan", "Pembayaran penuh");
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
    const record4_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nama='Nyonya Salmah'");
    if (!record4_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nama='Nyonya Salmah'\""); }
    record4.set("jamaah_id", record4_jamaah_idLookup.id);
    record4.set("nominal", 17500000);
    record4.set("metode", "Transfer Bank");
    record4.set("status", "Terverifikasi");
    record4.set("tanggal_pembayaran", "2024-02-02");
    record4.set("catatan", "DP 50%");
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
    const record5_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nama='Nyonya Salmah'");
    if (!record5_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nama='Nyonya Salmah'\""); }
    record5.set("jamaah_id", record5_jamaah_idLookup.id);
    record5.set("nominal", 17500000);
    record5.set("metode", "Transfer Bank");
    record5.set("status", "Terverifikasi");
    record5.set("tanggal_pembayaran", "2024-03-01");
    record5.set("catatan", "Pelunasan");
  try {
    app.save(record5);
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