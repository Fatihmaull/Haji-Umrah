/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_agents");

  const record0 = new Record(collection);
    record0.set("nama", "Ahmad Wijaya");
    record0.set("email", "ahmad.wijaya@nwh.com");
    record0.set("phone", "081234567890");
    record0.set("alamat", "Jl. Merdeka No. 123");
    record0.set("kota", "Jakarta");
    record0.set("ktp", "3201234567890123");
    record0.set("nama_bank", "BCA");
    record0.set("rekening", "1234567890");
    record0.set("atas_nama", "Ahmad Wijaya");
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
    record1.set("email", "siti.nurhaliza@nwh.com");
    record1.set("phone", "082345678901");
    record1.set("alamat", "Jl. Sudirman No. 456");
    record1.set("kota", "Surabaya");
    record1.set("ktp", "3501234567890124");
    record1.set("nama_bank", "Mandiri");
    record1.set("rekening", "2345678901");
    record1.set("atas_nama", "Siti Nurhaliza");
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
    record2.set("email", "budi.santoso@nwh.com");
    record2.set("phone", "083456789012");
    record2.set("alamat", "Jl. Ahmad Yani No. 789");
    record2.set("kota", "Bandung");
    record2.set("ktp", "3201234567890125");
    record2.set("nama_bank", "BNI");
    record2.set("rekening", "3456789012");
    record2.set("atas_nama", "Budi Santoso");
    record2.set("komisi_rate", 5);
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
}, (app) => {
  // Rollback: record IDs not known, manual cleanup needed
})