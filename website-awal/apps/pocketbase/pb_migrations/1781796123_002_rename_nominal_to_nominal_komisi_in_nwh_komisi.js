/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_komisi");
  const field = collection.fields.getByName("nominal");
  field.name = "nominal_komisi";
  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_komisi");
    const field = collection.fields.getByName("nominal_komisi");
    if (!field) { console.log("Field not found, skipping revert"); return; }
    field.name = "nominal";
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection or field not found, skipping revert");
      return;
    }
    throw e;
  }
})