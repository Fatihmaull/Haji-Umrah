/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_paket");

  const record0 = new Record(collection);
    record0.set("nama_paket", "Umrah Plus 10 Hari");
    record0.set("brand", "Badar");
    record0.set("harga", 45000000);
    record0.set("deskripsi", "Paket umrah eksklusif dengan durasi 10 hari penuh, mencakup ziarah ke Masjidil Haram, Masjid Nabawi, dan berbagai tempat bersejarah Islam lainnya. Fasilitas premium dengan hotel bintang 4 dan transportasi nyaman.");
    record0.set("durasi_hari", 10);
    record0.set("fasilitas", "Hotel bintang 4, Transportasi AC, Makan 3x sehari, Pemandu wisata berpengalaman, Asuransi perjalanan, Visa umrah");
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
    record1.set("nama_paket", "Haji Khusus Premium");
    record1.set("brand", "Badar");
    record1.set("harga", 85000000);
    record1.set("deskripsi", "Paket haji premium dengan layanan VIP, akomodasi mewah, dan pendampingan intensif dari awal hingga akhir. Termasuk pelatihan haji komprehensif dan konsultasi kesehatan.");
    record1.set("durasi_hari", 45);
    record1.set("fasilitas", "Hotel bintang 5, Transportasi eksklusif, Makan 3x sehari premium, Pemandu haji profesional, Asuransi haji lengkap, Visa haji, Pelatihan haji");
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
    record2.set("nama_paket", "Umrah Keluarga 12 Hari");
    record2.set("brand", "Badar");
    record2.set("harga", 52000000);
    record2.set("deskripsi", "Paket umrah khusus untuk keluarga dengan fasilitas lengkap dan harga terjangkau. Cocok untuk keluarga yang ingin beribadah bersama dengan kenyamanan maksimal.");
    record2.set("durasi_hari", 12);
    record2.set("fasilitas", "Hotel bintang 4, Transportasi keluarga, Makan 3x sehari, Pemandu wisata, Asuransi perjalanan, Visa umrah, Kamar keluarga");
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
    record3.set("nama_paket", "Umrah Standar 8 Hari");
    record3.set("brand", "NWH");
    record3.set("harga", 28000000);
    record3.set("deskripsi", "Paket umrah standar dengan harga ekonomis namun tetap nyaman. Ideal untuk yang ingin menunaikan umrah dengan biaya terjangkau tanpa mengorbankan kualitas layanan.");
    record3.set("durasi_hari", 8);
    record3.set("fasilitas", "Hotel bintang 3, Transportasi AC, Makan 2x sehari, Pemandu wisata, Asuransi dasar, Visa umrah");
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
    record4.set("nama_paket", "Umrah Ramadan Spesial");
    record4.set("brand", "NWH");
    record4.set("harga", 38000000);
    record4.set("deskripsi", "Paket umrah khusus bulan Ramadan dengan suasana spiritual yang luar biasa. Sempurna untuk menunaikan umrah dan beribadat di bulan yang mulia dengan jamaah dari berbagai daerah.");
    record4.set("durasi_hari", 15);
    record4.set("fasilitas", "Hotel bintang 3, Transportasi AC, Makan 2x sehari, Pemandu wisata, Asuransi perjalanan, Visa umrah, Tarawih berjamaah");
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
    record5.set("nama_paket", "Umrah Grup Hemat 7 Hari");
    record5.set("brand", "NWH");
    record5.set("harga", 22000000);
    record5.set("deskripsi", "Paket umrah paling ekonomis dengan sistem grup besar untuk menekan biaya. Cocok untuk yang mencari harga terbaik dengan layanan dasar yang memadai.");
    record5.set("durasi_hari", 7);
    record5.set("fasilitas", "Hotel bintang 2-3, Transportasi AC, Makan 2x sehari, Pemandu wisata, Asuransi dasar, Visa umrah");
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