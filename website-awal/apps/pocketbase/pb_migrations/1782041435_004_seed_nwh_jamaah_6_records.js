/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_jamaah");

  const record0 = new Record(collection);
    record0.set("nama", "Muhammad Hasan");
    record0.set("nup", "NUP001");
    record0.set("paket", "Umrah Standar");
    record0.set("status", "Aktif");
    record0.set("email", "hasan@email.com");
    record0.set("telepon", "081234567890");
    record0.set("alamat", "Jl. Merdeka No. 100, Jakarta");
    record0.set("kota", "Jakarta");
    record0.set("harga_paket", 15000000);
    record0.set("tanggal_pendaftaran", "2024-01-15");
    record0.set("status_pembayaran", "Terverifikasi");
    record0.set("agen_id", "ahmad_wijaya_001");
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
    record1.set("nama", "Fatimah Zahra");
    record1.set("nup", "NUP002");
    record1.set("paket", "Umrah Plus");
    record1.set("status", "Aktif");
    record1.set("email", "fatimah@email.com");
    record1.set("telepon", "082345678901");
    record1.set("alamat", "Jl. Sudirman No. 200, Bandung");
    record1.set("kota", "Bandung");
    record1.set("harga_paket", 22000000);
    record1.set("tanggal_pendaftaran", "2024-01-20");
    record1.set("status_pembayaran", "Terverifikasi");
    record1.set("agen_id", "siti_nurhaliza_001");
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
    record2.set("nama", "Ali Ridho");
    record2.set("nup", "NUP003");
    record2.set("paket", "Haji Furoda");
    record2.set("status", "Aktif");
    record2.set("email", "ali.ridho@email.com");
    record2.set("telepon", "083456789012");
    record2.set("alamat", "Jl. Ahmad Yani No. 300, Surabaya");
    record2.set("kota", "Surabaya");
    record2.set("harga_paket", 45000000);
    record2.set("tanggal_pendaftaran", "2024-01-10");
    record2.set("status_pembayaran", "Terverifikasi");
    record2.set("agen_id", "budi_santoso_001");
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
    record3.set("nama", "Nur Azizah");
    record3.set("nup", "NUP004");
    record3.set("paket", "Umrah Hemat");
    record3.set("status", "Aktif");
    record3.set("email", "nur.azizah@email.com");
    record3.set("telepon", "084567890123");
    record3.set("alamat", "Jl. Gatot Subroto No. 400, Medan");
    record3.set("kota", "Medan");
    record3.set("harga_paket", 12000000);
    record3.set("tanggal_pendaftaran", "2024-02-01");
    record3.set("status_pembayaran", "Pending");
    record3.set("agen_id", "rina_kusuma_001");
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
    record4.set("nama", "Ismail Maulana");
    record4.set("nup", "NUP005");
    record4.set("paket", "Umrah Eksklusif");
    record4.set("status", "Aktif");
    record4.set("email", "ismail.maulana@email.com");
    record4.set("telepon", "085678901234");
    record4.set("alamat", "Jl. Diponegoro No. 500, Jakarta");
    record4.set("kota", "Jakarta");
    record4.set("harga_paket", 30000000);
    record4.set("tanggal_pendaftaran", "2024-02-05");
    record4.set("status_pembayaran", "Terverifikasi");
    record4.set("agen_id", "ahmad_wijaya_001");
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
    record5.set("nama", "Siti Mariam");
    record5.set("nup", "NUP006");
    record5.set("paket", "Umrah Standar");
    record5.set("status", "Aktif");
    record5.set("email", "siti.mariam@email.com");
    record5.set("telepon", "086789012345");
    record5.set("alamat", "Jl. Imam Bonjol No. 600, Bandung");
    record5.set("kota", "Bandung");
    record5.set("harga_paket", 15000000);
    record5.set("tanggal_pendaftaran", "2024-02-10");
    record5.set("status_pembayaran", "Pending");
    record5.set("agen_id", "siti_nurhaliza_001");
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