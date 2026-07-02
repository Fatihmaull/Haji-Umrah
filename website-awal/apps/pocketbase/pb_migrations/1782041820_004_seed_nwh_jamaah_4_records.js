/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_jamaah");

  const record0 = new Record(collection);
    record0.set("nama", "Haji Mahmud");
    record0.set("nup", "NUP001");
    record0.set("paket", "Umrah Plus Madinah");
    record0.set("status", "Aktif");
    record0.set("email", "haji.mahmud@email.com");
    record0.set("telepon", "081234567890");
    record0.set("alamat", "Jl. Merdeka No. 123");
    record0.set("kota", "Jakarta");
    record0.set("harga_paket", 25000000);
    record0.set("tanggal_pendaftaran", "2024-01-15");
    record0.set("status_pembayaran", "Terverifikasi");
    record0.set("agen_id", "ahmad.wijaya@nwh.com");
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
    record1.set("nama", "Ibu Fatimah");
    record1.set("nup", "NUP002");
    record1.set("paket", "Umrah Standar");
    record1.set("status", "Aktif");
    record1.set("email", "ibu.fatimah@email.com");
    record1.set("telepon", "082345678901");
    record1.set("alamat", "Jl. Sudirman No. 456");
    record1.set("kota", "Surabaya");
    record1.set("harga_paket", 18000000);
    record1.set("tanggal_pendaftaran", "2024-01-20");
    record1.set("status_pembayaran", "Pending");
    record1.set("agen_id", "siti.nurhaliza@nwh.com");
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
    record2.set("nama", "Pak Rahmat");
    record2.set("nup", "NUP003");
    record2.set("paket", "Umrah Ekonomi");
    record2.set("status", "Aktif");
    record2.set("email", "pak.rahmat@email.com");
    record2.set("telepon", "083456789012");
    record2.set("alamat", "Jl. Ahmad Yani No. 789");
    record2.set("kota", "Bandung");
    record2.set("harga_paket", 14000000);
    record2.set("tanggal_pendaftaran", "2024-01-25");
    record2.set("status_pembayaran", "Terverifikasi");
    record2.set("agen_id", "budi.santoso@nwh.com");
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
    record3.set("nama", "Nyonya Salmah");
    record3.set("nup", "NUP004");
    record3.set("paket", "Umrah VIP");
    record3.set("status", "Aktif");
    record3.set("email", "nyonya.salmah@email.com");
    record3.set("telepon", "084567890123");
    record3.set("alamat", "Jl. Gatot Subroto No. 321");
    record3.set("kota", "Jakarta");
    record3.set("harga_paket", 35000000);
    record3.set("tanggal_pendaftaran", "2024-02-01");
    record3.set("status_pembayaran", "Terverifikasi");
    record3.set("agen_id", "ahmad.wijaya@nwh.com");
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