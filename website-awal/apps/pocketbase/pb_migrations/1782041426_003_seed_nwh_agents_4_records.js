/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_agents");

  const record0 = new Record(collection);
    record0.set("nama", "Ahmad Wijaya");
    record0.set("email", "ahmad.wijaya@nwh.com");
    record0.set("phone", "081234567890");
    record0.set("alamat", "Jl. Merdeka No. 123, Jakarta Pusat");
    record0.set("kota", "Jakarta");
    record0.set("ktp", "3173051234567890");
    record0.set("rekening", "1234567890");
    record0.set("nama_bank", "BCA");
    record0.set("atas_nama", "Ahmad Wijaya");
    record0.set("target_penjualan", 500000000);
    record0.set("komisi_rate", 5);
    record0.set("status", "Active");
    record0.set("pengalaman", "10 tahun di industri travel");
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
    record1.set("alamat", "Jl. Sudirman No. 456, Bandung");
    record1.set("kota", "Bandung");
    record1.set("ktp", "3273051234567891");
    record1.set("rekening", "0987654321");
    record1.set("nama_bank", "Mandiri");
    record1.set("atas_nama", "Siti Nurhaliza");
    record1.set("target_penjualan", 400000000);
    record1.set("komisi_rate", 4.5);
    record1.set("status", "Active");
    record1.set("pengalaman", "8 tahun di industri travel");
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
    record2.set("alamat", "Jl. Ahmad Yani No. 789, Surabaya");
    record2.set("kota", "Surabaya");
    record2.set("ktp", "3573051234567892");
    record2.set("rekening", "1122334455");
    record2.set("nama_bank", "BNI");
    record2.set("atas_nama", "Budi Santoso");
    record2.set("target_penjualan", 450000000);
    record2.set("komisi_rate", 5);
    record2.set("status", "Active");
    record2.set("pengalaman", "12 tahun di industri travel");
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
    record3.set("nama", "Rina Kusuma");
    record3.set("email", "rina.kusuma@nwh.com");
    record3.set("phone", "084567890123");
    record3.set("alamat", "Jl. Gatot Subroto No. 321, Medan");
    record3.set("kota", "Medan");
    record3.set("ktp", "1273051234567893");
    record3.set("rekening", "5566778899");
    record3.set("nama_bank", "BRI");
    record3.set("atas_nama", "Rina Kusuma");
    record3.set("target_penjualan", 350000000);
    record3.set("komisi_rate", 4);
    record3.set("status", "Active");
    record3.set("pengalaman", "6 tahun di industri travel");
  try {
    app.save(record3);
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