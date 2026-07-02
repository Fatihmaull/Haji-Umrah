/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_invoice");

  const record0 = new Record(collection);
    record0.set("nomor_invoice", "INV-NWH-2026-0001");
    const record0_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-001'");
    if (!record0_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-001'\""); }
    record0.set("jamaah_id", record0_jamaah_idLookup.id);
    record0.set("tagihan", 28000000);
    record0.set("dibayar", 10000000);
    record0.set("status", "Sebagian Dibayar");
    record0.set("tanggal_invoice", "2026-01-01");
    record0.set("tanggal_jatuh_tempo", "2026-02-01");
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
    record1.set("nomor_invoice", "INV-NWH-2026-0002");
    const record1_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-002'");
    if (!record1_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-002'\""); }
    record1.set("jamaah_id", record1_jamaah_idLookup.id);
    record1.set("tagihan", 35000000);
    record1.set("dibayar", 35000000);
    record1.set("status", "Lunas");
    record1.set("tanggal_invoice", "2026-01-05");
    record1.set("tanggal_jatuh_tempo", "2026-02-05");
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
    record2.set("nomor_invoice", "INV-NWH-2026-0003");
    const record2_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-003'");
    if (!record2_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-003'\""); }
    record2.set("jamaah_id", record2_jamaah_idLookup.id);
    record2.set("tagihan", 50000000);
    record2.set("dibayar", 0);
    record2.set("status", "Belum Dibayar");
    record2.set("tanggal_invoice", "2026-01-10");
    record2.set("tanggal_jatuh_tempo", "2026-02-10");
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
    record3.set("nomor_invoice", "INV-NWH-2026-0004");
    const record3_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-004'");
    if (!record3_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-004'\""); }
    record3.set("jamaah_id", record3_jamaah_idLookup.id);
    record3.set("tagihan", 28000000);
    record3.set("dibayar", 28000000);
    record3.set("status", "Lunas");
    record3.set("tanggal_invoice", "2026-01-08");
    record3.set("tanggal_jatuh_tempo", "2026-02-08");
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
    record4.set("nomor_invoice", "INV-NWH-2026-0005");
    const record4_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-005'");
    if (!record4_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-005'\""); }
    record4.set("jamaah_id", record4_jamaah_idLookup.id);
    record4.set("tagihan", 35000000);
    record4.set("dibayar", 15000000);
    record4.set("status", "Sebagian Dibayar");
    record4.set("tanggal_invoice", "2026-01-12");
    record4.set("tanggal_jatuh_tempo", "2026-02-12");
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
    record5.set("nomor_invoice", "INV-NWH-2026-0006");
    const record5_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-006'");
    if (!record5_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-006'\""); }
    record5.set("jamaah_id", record5_jamaah_idLookup.id);
    record5.set("tagihan", 50000000);
    record5.set("dibayar", 25000000);
    record5.set("status", "Sebagian Dibayar");
    record5.set("tanggal_invoice", "2026-01-15");
    record5.set("tanggal_jatuh_tempo", "2026-02-15");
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
    record6.set("nomor_invoice", "INV-NWH-2026-0007");
    const record6_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-007'");
    if (!record6_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-007'\""); }
    record6.set("jamaah_id", record6_jamaah_idLookup.id);
    record6.set("tagihan", 28000000);
    record6.set("dibayar", 0);
    record6.set("status", "Belum Dibayar");
    record6.set("tanggal_invoice", "2026-01-20");
    record6.set("tanggal_jatuh_tempo", "2026-02-20");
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
    record7.set("nomor_invoice", "INV-NWH-2026-0008");
    const record7_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-008'");
    if (!record7_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-008'\""); }
    record7.set("jamaah_id", record7_jamaah_idLookup.id);
    record7.set("tagihan", 35000000);
    record7.set("dibayar", 35000000);
    record7.set("status", "Lunas");
    record7.set("tanggal_invoice", "2026-01-22");
    record7.set("tanggal_jatuh_tempo", "2026-02-22");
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
    record8.set("nomor_invoice", "INV-NWH-2026-0009");
    const record8_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-009'");
    if (!record8_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-009'\""); }
    record8.set("jamaah_id", record8_jamaah_idLookup.id);
    record8.set("tagihan", 50000000);
    record8.set("dibayar", 50000000);
    record8.set("status", "Lunas");
    record8.set("tanggal_invoice", "2026-01-25");
    record8.set("tanggal_jatuh_tempo", "2026-02-25");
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
    record9.set("nomor_invoice", "INV-NWH-2026-0010");
    const record9_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-010'");
    if (!record9_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-010'\""); }
    record9.set("jamaah_id", record9_jamaah_idLookup.id);
    record9.set("tagihan", 28000000);
    record9.set("dibayar", 8000000);
    record9.set("status", "Sebagian Dibayar");
    record9.set("tanggal_invoice", "2026-02-01");
    record9.set("tanggal_jatuh_tempo", "2026-03-01");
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
    record10.set("nomor_invoice", "INV-NWH-2026-0011");
    const record10_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-011'");
    if (!record10_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-011'\""); }
    record10.set("jamaah_id", record10_jamaah_idLookup.id);
    record10.set("tagihan", 35000000);
    record10.set("dibayar", 0);
    record10.set("status", "Belum Dibayar");
    record10.set("tanggal_invoice", "2026-02-05");
    record10.set("tanggal_jatuh_tempo", "2026-03-05");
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
    record11.set("nomor_invoice", "INV-NWH-2026-0012");
    const record11_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-012'");
    if (!record11_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-012'\""); }
    record11.set("jamaah_id", record11_jamaah_idLookup.id);
    record11.set("tagihan", 50000000);
    record11.set("dibayar", 30000000);
    record11.set("status", "Sebagian Dibayar");
    record11.set("tanggal_invoice", "2026-02-08");
    record11.set("tanggal_jatuh_tempo", "2026-03-08");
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
    record12.set("nomor_invoice", "INV-NWH-2026-0013");
    const record12_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-013'");
    if (!record12_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-013'\""); }
    record12.set("jamaah_id", record12_jamaah_idLookup.id);
    record12.set("tagihan", 28000000);
    record12.set("dibayar", 28000000);
    record12.set("status", "Lunas");
    record12.set("tanggal_invoice", "2026-02-10");
    record12.set("tanggal_jatuh_tempo", "2026-03-10");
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
    record13.set("nomor_invoice", "INV-NWH-2026-0014");
    const record13_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-014'");
    if (!record13_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-014'\""); }
    record13.set("jamaah_id", record13_jamaah_idLookup.id);
    record13.set("tagihan", 35000000);
    record13.set("dibayar", 20000000);
    record13.set("status", "Sebagian Dibayar");
    record13.set("tanggal_invoice", "2026-02-12");
    record13.set("tanggal_jatuh_tempo", "2026-03-12");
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
    record14.set("nomor_invoice", "INV-NWH-2026-0015");
    const record14_jamaah_idLookup = app.findFirstRecordByFilter("nwh_jamaah", "nup='NWH-015'");
    if (!record14_jamaah_idLookup) { throw new Error("Lookup failed for jamaah_id: no record in 'nwh_jamaah' matching \"nup='NWH-015'\""); }
    record14.set("jamaah_id", record14_jamaah_idLookup.id);
    record14.set("tagihan", 50000000);
    record14.set("dibayar", 0);
    record14.set("status", "Belum Dibayar");
    record14.set("tanggal_invoice", "2026-02-15");
    record14.set("tanggal_jatuh_tempo", "2026-03-15");
  try {
    app.save(record14);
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