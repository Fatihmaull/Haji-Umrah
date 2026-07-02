/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_paket");

  const record0 = new Record(collection);
    record0.set("nama_paket", "EKSLUSIF (B) - Best Seller");
    record0.set("brand", "Badar");
    record0.set("harga", 36500000);
    record0.set("durasi_hari", 9);
    record0.set("deskripsi", "Paket umrah eksklusif dengan fasilitas bintang lima");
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
    record1.set("nama_paket", "EKSLUSIF (A) - 5 Stars");
    record1.set("brand", "Badar");
    record1.set("harga", 42000000);
    record1.set("durasi_hari", 9);
    record1.set("deskripsi", "Paket premium dengan layanan terbaik");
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
    record2.set("nama_paket", "UMROH PROMO");
    record2.set("brand", "Badar");
    record2.set("harga", 29884000);
    record2.set("durasi_hari", 12);
    record2.set("deskripsi", "Paket promo hemat untuk umrah");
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
    record3.set("nama_paket", "Umrah Spesial Promo Plus City Tour Thoif - PAKET 9 DAY'S");
    record3.set("brand", "NWH");
    record3.set("harga", 27884000);
    record3.set("durasi_hari", 9);
    record3.set("deskripsi", "Paket spesial dengan city tour Thoif");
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
    record4.set("nama_paket", "Umrah Spesial Promo Plus City Tour Thoif - PAKET 12 DAY'S");
    record4.set("brand", "NWH");
    record4.set("harga", 29684000);
    record4.set("durasi_hari", 12);
    record4.set("deskripsi", "Paket spesial 12 hari dengan city tour Thoif");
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
}, (app) => {
  // Rollback: record IDs not known, manual cleanup needed
})