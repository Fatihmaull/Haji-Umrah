/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_paket");

  const record0 = new Record(collection);
    record0.set("nama_paket", "Umrah Plus Madinah");
    record0.set("brand", "NWH");
    record0.set("harga", 25000000);
    record0.set("deskripsi", "Paket umrah dengan tambahan kunjungan ke Madinah");
    record0.set("durasi_hari", 10);
    record0.set("fasilitas", "Hotel bintang 4, Makan 3x sehari, Transportasi, Visa");
    record0.set("kategori", "Premium");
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
    record1.set("nama_paket", "Umrah Standar");
    record1.set("brand", "NWH");
    record1.set("harga", 18000000);
    record1.set("deskripsi", "Paket umrah standar dengan fasilitas lengkap");
    record1.set("durasi_hari", 8);
    record1.set("fasilitas", "Hotel bintang 3, Makan 2x sehari, Transportasi, Visa");
    record1.set("kategori", "Standard");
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
    record2.set("nama_paket", "Umrah Ekonomi");
    record2.set("brand", "Badar");
    record2.set("harga", 14000000);
    record2.set("deskripsi", "Paket umrah ekonomis untuk keluarga");
    record2.set("durasi_hari", 7);
    record2.set("fasilitas", "Hotel bintang 2, Makan 1x sehari, Transportasi, Visa");
    record2.set("kategori", "Economy");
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
    record3.set("nama_paket", "Umrah VIP");
    record3.set("brand", "NWH");
    record3.set("harga", 35000000);
    record3.set("deskripsi", "Paket umrah VIP dengan layanan premium");
    record3.set("durasi_hari", 12);
    record3.set("fasilitas", "Hotel bintang 5, Makan 3x sehari, Private guide, Transportasi, Visa");
    record3.set("kategori", "VIP");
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
}, (app) => {
  // Rollback: record IDs not known, manual cleanup needed
})