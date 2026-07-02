/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_paket");

  const record0 = new Record(collection);
    record0.set("nama_paket", "Paket Umrah Plus 10 Hari");
    record0.set("brand", "Badar");
    record0.set("harga", 45000000);
    record0.set("deskripsi", "Paket umrah premium dengan fasilitas lengkap");
    record0.set("durasi_hari", 10);
    record0.set("fasilitas", "premium facilities");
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
    record1.set("nama_paket", "Paket Haji Khusus Premium");
    record1.set("brand", "Badar");
    record1.set("harga", 85000000);
    record1.set("deskripsi", "Paket haji eksklusif dengan layanan VIP");
    record1.set("durasi_hari", 25);
    record1.set("fasilitas", "VIP services");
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
    record2.set("nama_paket", "Paket Umrah Keluarga 12 Hari");
    record2.set("brand", "Badar");
    record2.set("harga", 52000000);
    record2.set("deskripsi", "Paket umrah khusus untuk keluarga");
    record2.set("durasi_hari", 12);
    record2.set("fasilitas", "family facilities");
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
    record3.set("nama_paket", "Paket Umrah Standar 8 Hari");
    record3.set("brand", "NWH");
    record3.set("harga", 28000000);
    record3.set("deskripsi", "Paket umrah standar dengan harga terjangkau");
    record3.set("durasi_hari", 8);
    record3.set("fasilitas", "standard facilities");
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
    record4.set("nama_paket", "Paket Umrah Ramadan Spesial");
    record4.set("brand", "NWH");
    record4.set("harga", 38000000);
    record4.set("deskripsi", "Paket umrah khusus bulan Ramadan");
    record4.set("durasi_hari", 10);
    record4.set("fasilitas", "Ramadan special");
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
    record5.set("nama_paket", "Paket Umrah Grup Hemat 7 Hari");
    record5.set("brand", "NWH");
    record5.set("harga", 22000000);
    record5.set("deskripsi", "Paket umrah grup dengan harga hemat");
    record5.set("durasi_hari", 7);
    record5.set("fasilitas", "budget group");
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