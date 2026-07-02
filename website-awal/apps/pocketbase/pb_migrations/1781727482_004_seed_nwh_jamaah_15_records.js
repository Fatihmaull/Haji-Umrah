/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_jamaah");

  const record0 = new Record(collection);
    record0.set("nama", "Ahmad Fauzi");
    record0.set("nup", "NWH-001");
    record0.set("paket", "Umrah Ekonomi");
    record0.set("tagihan", 28000000);
    record0.set("dibayar", 10000000);
    record0.set("status", "Cicilan");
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
    record1.set("nama", "Siti Nurhaliza");
    record1.set("nup", "NWH-002");
    record1.set("paket", "Umrah Plus");
    record1.set("tagihan", 35000000);
    record1.set("dibayar", 35000000);
    record1.set("status", "Lunas");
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
    record2.set("nama", "Budi Santoso");
    record2.set("nup", "NWH-003");
    record2.set("paket", "Haji Plus");
    record2.set("tagihan", 50000000);
    record2.set("dibayar", 0);
    record2.set("status", "Belum Bayar");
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
    record3.set("nama", "Rina Wijaya");
    record3.set("nup", "NWH-004");
    record3.set("paket", "Umrah Ekonomi");
    record3.set("tagihan", 28000000);
    record3.set("dibayar", 28000000);
    record3.set("status", "Lunas");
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
    record4.set("nama", "Hendra Kusuma");
    record4.set("nup", "NWH-005");
    record4.set("paket", "Umrah Plus");
    record4.set("tagihan", 35000000);
    record4.set("dibayar", 15000000);
    record4.set("status", "Cicilan");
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
    record5.set("nama", "Dewi Lestari");
    record5.set("nup", "NWH-006");
    record5.set("paket", "Haji Plus");
    record5.set("tagihan", 50000000);
    record5.set("dibayar", 25000000);
    record5.set("status", "Cicilan");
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
    record6.set("nama", "Rudi Hermawan");
    record6.set("nup", "NWH-007");
    record6.set("paket", "Umrah Ekonomi");
    record6.set("tagihan", 28000000);
    record6.set("dibayar", 0);
    record6.set("status", "Belum Bayar");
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
    record7.set("nama", "Sinta Wijaya");
    record7.set("nup", "NWH-008");
    record7.set("paket", "Umrah Plus");
    record7.set("tagihan", 35000000);
    record7.set("dibayar", 35000000);
    record7.set("status", "Lunas");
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
    record8.set("nama", "Bambang Irawan");
    record8.set("nup", "NWH-009");
    record8.set("paket", "Haji Plus");
    record8.set("tagihan", 50000000);
    record8.set("dibayar", 50000000);
    record8.set("status", "Lunas");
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
    record9.set("nama", "Eka Putri");
    record9.set("nup", "NWH-010");
    record9.set("paket", "Umrah Ekonomi");
    record9.set("tagihan", 28000000);
    record9.set("dibayar", 8000000);
    record9.set("status", "Cicilan");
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
    record10.set("nama", "Fajar Nugroho");
    record10.set("nup", "NWH-011");
    record10.set("paket", "Umrah Plus");
    record10.set("tagihan", 35000000);
    record10.set("dibayar", 0);
    record10.set("status", "Belum Bayar");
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
    record11.set("nama", "Gita Handoko");
    record11.set("nup", "NWH-012");
    record11.set("paket", "Haji Plus");
    record11.set("tagihan", 50000000);
    record11.set("dibayar", 30000000);
    record11.set("status", "Cicilan");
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
    record12.set("nama", "Haris Wijaya");
    record12.set("nup", "NWH-013");
    record12.set("paket", "Umrah Ekonomi");
    record12.set("tagihan", 28000000);
    record12.set("dibayar", 28000000);
    record12.set("status", "Lunas");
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
    record13.set("nama", "Indah Kusuma");
    record13.set("nup", "NWH-014");
    record13.set("paket", "Umrah Plus");
    record13.set("tagihan", 35000000);
    record13.set("dibayar", 20000000);
    record13.set("status", "Cicilan");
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
    record14.set("nama", "Joko Santoso");
    record14.set("nup", "NWH-015");
    record14.set("paket", "Haji Plus");
    record14.set("tagihan", 50000000);
    record14.set("dibayar", 0);
    record14.set("status", "Belum Bayar");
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