/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_agents");

  const record0 = new Record(collection);
    record0.set("nama", "Ahmad Hidayat");
    record0.set("email", "ahmad.hidayat@nwh.id");
    record0.set("phone", "+62812345001");
    record0.set("target_penjualan", 500000000);
    record0.set("komisi_rate", 5);
    record0.set("status", "Active");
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
    record1.set("email", "siti.nurhaliza@nwh.id");
    record1.set("phone", "+62812345002");
    record1.set("target_penjualan", 450000000);
    record1.set("komisi_rate", 5);
    record1.set("status", "Active");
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
    record2.set("email", "budi.santoso@nwh.id");
    record2.set("phone", "+62812345003");
    record2.set("target_penjualan", 400000000);
    record2.set("komisi_rate", 4);
    record2.set("status", "Active");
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
    record3.set("nama", "Rini Wijaya");
    record3.set("email", "rini.wijaya@nwh.id");
    record3.set("phone", "+62812345004");
    record3.set("target_penjualan", 380000000);
    record3.set("komisi_rate", 4);
    record3.set("status", "Active");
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
    record4.set("email", "hendra.kusuma@nwh.id");
    record4.set("phone", "+62812345005");
    record4.set("target_penjualan", 350000000);
    record4.set("komisi_rate", 3);
    record4.set("status", "Active");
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
    record5.set("nama", "Eka Putri");
    record5.set("email", "eka.putri@nwh.id");
    record5.set("phone", "+62812345006");
    record5.set("target_penjualan", 320000000);
    record5.set("komisi_rate", 3);
    record5.set("status", "Active");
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
    record6.set("nama", "Fajar Rahman");
    record6.set("email", "fajar.rahman@nwh.id");
    record6.set("phone", "+62812345007");
    record6.set("target_penjualan", 300000000);
    record6.set("komisi_rate", 3);
    record6.set("status", "Active");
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
    record7.set("nama", "Gita Sari");
    record7.set("email", "gita.sari@nwh.id");
    record7.set("phone", "+62812345008");
    record7.set("target_penjualan", 280000000);
    record7.set("komisi_rate", 2);
    record7.set("status", "Active");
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
    record8.set("nama", "Haris Gunawan");
    record8.set("email", "haris.gunawan@nwh.id");
    record8.set("phone", "+62812345009");
    record8.set("target_penjualan", 250000000);
    record8.set("komisi_rate", 2);
    record8.set("status", "Active");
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
    record9.set("nama", "Indah Lestari");
    record9.set("email", "indah.lestari@nwh.id");
    record9.set("phone", "+62812345010");
    record9.set("target_penjualan", 200000000);
    record9.set("komisi_rate", 2);
    record9.set("status", "Active");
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