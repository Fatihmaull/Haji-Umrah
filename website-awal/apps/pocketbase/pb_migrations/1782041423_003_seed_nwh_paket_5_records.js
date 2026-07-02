/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_paket");

  const record0 = new Record(collection);
    record0.set("nama_paket", "Umrah Standar");
    record0.set("brand", "NWH");
    record0.set("harga", 15000000);
    record0.set("deskripsi", "Paket umrah standar dengan fasilitas dasar untuk pengalaman ibadah yang nyaman");
    record0.set("kategori", "Umrah");
    record0.set("durasi_hari", 10);
    record0.set("fasilitas", "Hotel bintang 3, Transportasi, Makan 3x sehari, Pemandu ibadah");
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
    record1.set("nama_paket", "Umrah Plus");
    record1.set("brand", "NWH");
    record1.set("harga", 22000000);
    record1.set("deskripsi", "Paket umrah plus dengan fasilitas premium dan layanan eksklusif");
    record1.set("kategori", "Umrah");
    record1.set("durasi_hari", 14);
    record1.set("fasilitas", "Hotel bintang 4, Transportasi premium, Makan 3x sehari, Pemandu berpengalaman, Asuransi perjalanan");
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
    record2.set("nama_paket", "Haji Furoda");
    record2.set("brand", "NWH");
    record2.set("harga", 45000000);
    record2.set("deskripsi", "Paket haji furoda dengan fasilitas lengkap dan layanan terbaik");
    record2.set("kategori", "Haji");
    record2.set("durasi_hari", 30);
    record2.set("fasilitas", "Hotel bintang 5, Transportasi VIP, Makan 3x sehari, Pemandu profesional, Asuransi lengkap, Visa assistance");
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
    record3.set("nama_paket", "Umrah Hemat");
    record3.set("brand", "Badar");
    record3.set("harga", 12000000);
    record3.set("deskripsi", "Paket umrah hemat untuk yang mencari harga terjangkau");
    record3.set("kategori", "Umrah");
    record3.set("durasi_hari", 9);
    record3.set("fasilitas", "Hotel bintang 2, Transportasi, Makan 2x sehari, Pemandu dasar");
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
    record4.set("nama_paket", "Umrah Eksklusif");
    record4.set("brand", "NWH");
    record4.set("harga", 30000000);
    record4.set("deskripsi", "Paket umrah eksklusif dengan layanan personal dan fasilitas mewah");
    record4.set("kategori", "Umrah");
    record4.set("durasi_hari", 16);
    record4.set("fasilitas", "Hotel bintang 5, Transportasi private, Makan 3x sehari, Personal guide, Asuransi premium, Spa & wellness");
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