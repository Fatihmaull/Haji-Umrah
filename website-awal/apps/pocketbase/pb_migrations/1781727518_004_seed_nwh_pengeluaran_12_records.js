/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_pengeluaran");

  const record0 = new Record(collection);
    record0.set("kategori", "Hotel");
    record0.set("nominal", 50000000);
    record0.set("deskripsi", "Hotel Makkah - Akomodasi Jamaah");
    record0.set("tanggal_pengeluaran", "2026-01-10");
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
    record1.set("kategori", "Transportasi");
    record1.set("nominal", 30000000);
    record1.set("deskripsi", "Transportasi Umrah - Bus dan Pesawat");
    record1.set("tanggal_pengeluaran", "2026-01-12");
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
    record2.set("kategori", "Makanan");
    record2.set("nominal", 15000000);
    record2.set("deskripsi", "Catering Jamaah Selama Umrah");
    record2.set("tanggal_pengeluaran", "2026-01-14");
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
    record3.set("kategori", "Operasional");
    record3.set("nominal", 8000000);
    record3.set("deskripsi", "Biaya Administrasi dan Perizinan");
    record3.set("tanggal_pengeluaran", "2026-01-16");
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
    record4.set("kategori", "Hotel");
    record4.set("nominal", 45000000);
    record4.set("deskripsi", "Hotel Madinah - Akomodasi Jamaah");
    record4.set("tanggal_pengeluaran", "2026-01-18");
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
    record5.set("kategori", "Transportasi");
    record5.set("nominal", 25000000);
    record5.set("deskripsi", "Transportasi Lokal Makkah-Madinah");
    record5.set("tanggal_pengeluaran", "2026-01-20");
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
    record6.set("kategori", "Makanan");
    record6.set("nominal", 12000000);
    record6.set("deskripsi", "Makanan Tambahan dan Snack");
    record6.set("tanggal_pengeluaran", "2026-01-22");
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
    record7.set("kategori", "Operasional");
    record7.set("nominal", 5000000);
    record7.set("deskripsi", "Biaya Visa dan Dokumen");
    record7.set("tanggal_pengeluaran", "2026-01-24");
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
    record8.set("kategori", "Asuransi");
    record8.set("nominal", 20000000);
    record8.set("deskripsi", "Asuransi Perjalanan Jamaah");
    record8.set("tanggal_pengeluaran", "2026-01-26");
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
    record9.set("kategori", "Kesehatan");
    record9.set("nominal", 8000000);
    record9.set("deskripsi", "Vaksin dan Pemeriksaan Kesehatan");
    record9.set("tanggal_pengeluaran", "2026-01-28");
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
    record10.set("kategori", "Operasional");
    record10.set("nominal", 6000000);
    record10.set("deskripsi", "Biaya Koordinator dan Guide");
    record10.set("tanggal_pengeluaran", "2026-02-01");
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
    record11.set("kategori", "Transportasi");
    record11.set("nominal", 20000000);
    record11.set("deskripsi", "Transportasi Pulang Jamaah");
    record11.set("tanggal_pengeluaran", "2026-02-05");
  try {
    app.save(record11);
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