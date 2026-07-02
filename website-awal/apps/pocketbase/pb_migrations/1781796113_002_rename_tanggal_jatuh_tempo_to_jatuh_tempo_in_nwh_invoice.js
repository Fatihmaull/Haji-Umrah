/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_invoice");
  const field = collection.fields.getByName("tanggal_jatuh_tempo");
  field.name = "jatuh_tempo";
  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_invoice");
    const field = collection.fields.getByName("jatuh_tempo");
    if (!field) { console.log("Field not found, skipping revert"); return; }
    field.name = "tanggal_jatuh_tempo";
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection or field not found, skipping revert");
      return;
    }
    throw e;
  }
})