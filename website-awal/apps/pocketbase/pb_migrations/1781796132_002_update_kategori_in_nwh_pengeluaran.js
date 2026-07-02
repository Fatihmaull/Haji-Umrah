/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_pengeluaran");
  const field = collection.fields.getByName("kategori");
  field.type = "select";
  field.values = ["Hotel", "Transportasi", "Visa", "Asuransi", "Gaji", "Operasional"];
  return app.save(collection);
}, (app) => {
  try {
  const collection = app.findCollectionByNameOrId("nwh_pengeluaran");
  const field = collection.fields.getByName("kategori");
  if (!field) { console.log("Field not found, skipping revert"); return; }
  field.type = "text";
  return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection or field not found, skipping revert");
      return;
    }
    throw e;
  }
})