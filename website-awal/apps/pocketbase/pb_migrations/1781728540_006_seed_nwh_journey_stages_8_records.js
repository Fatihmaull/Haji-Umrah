/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_journey_stages");

  const record0 = new Record(collection);
    const record0_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "id!=''");
    if (!record0_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"id!=''\""); }
    record0.set("jamaah_id", record0_jamaah_idLookup.id);
    record0.set("stage", "Pendaftaran");
    record0.set("status", "Done");
    record0.set("tanggal_mulai", "2024-01-15");
    record0.set("tanggal_selesai", "2024-01-15");
    record0.set("notes", "Pendaftaran selesai");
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
    const record1_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "id!=''");
    if (!record1_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"id!=''\""); }
    record1.set("jamaah_id", record1_jamaah_idLookup.id);
    record1.set("stage", "Booking");
    record1.set("status", "Done");
    record1.set("tanggal_mulai", "2024-01-16");
    record1.set("tanggal_selesai", "2024-01-20");
    record1.set("notes", "Booking unit selesai");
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
    const record2_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "id!=''");
    if (!record2_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"id!=''\""); }
    record2.set("jamaah_id", record2_jamaah_idLookup.id);
    record2.set("stage", "Cicilan");
    record2.set("status", "In Progress");
    record2.set("tanggal_mulai", "2024-01-21");
    record2.set("notes", "Cicilan berjalan lancar");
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
    const record3_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "id!=''");
    if (!record3_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"id!=''\""); }
    record3.set("jamaah_id", record3_jamaah_idLookup.id);
    record3.set("stage", "Akad");
    record3.set("status", "Pending");
    record3.set("tanggal_mulai", "2024-03-01");
    record3.set("notes", "Menunggu jadwal akad");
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
    const record4_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "id!=''");
    if (!record4_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"id!=''\""); }
    record4.set("jamaah_id", record4_jamaah_idLookup.id);
    record4.set("stage", "Persiapan");
    record4.set("status", "Pending");
    record4.set("tanggal_mulai", "2024-04-01");
    record4.set("notes", "Persiapan dokumen");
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
    const record5_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "id!=''");
    if (!record5_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"id!=''\""); }
    record5.set("jamaah_id", record5_jamaah_idLookup.id);
    record5.set("stage", "Berangkat");
    record5.set("status", "Pending");
    record5.set("tanggal_mulai", "2024-05-01");
    record5.set("notes", "Persiapan keberangkatan");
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
    const record6_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "id!=''");
    if (!record6_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"id!=''\""); }
    record6.set("jamaah_id", record6_jamaah_idLookup.id);
    record6.set("stage", "Ibadah");
    record6.set("status", "Pending");
    record6.set("tanggal_mulai", "2024-05-15");
    record6.set("notes", "Menjalankan ibadah");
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
    const record7_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "id!=''");
    if (!record7_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"id!=''\""); }
    record7.set("jamaah_id", record7_jamaah_idLookup.id);
    record7.set("stage", "Pulang");
    record7.set("status", "Pending");
    record7.set("tanggal_mulai", "2024-06-15");
    record7.set("notes", "Perjalanan pulang");
  try {
    app.save(record7);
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