/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_jamaah");
  const field = collection.fields.getByName("status");
  field.type = "select";
  field.values = ["Lead", "Prospek", "Booking", "Akad", "Berangkat", "Pulang", "Selesai"];
  return app.save(collection);
}, (app) => {
  try {
  const collection = app.findCollectionByNameOrId("nwh_jamaah");
  const field = collection.fields.getByName("status");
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