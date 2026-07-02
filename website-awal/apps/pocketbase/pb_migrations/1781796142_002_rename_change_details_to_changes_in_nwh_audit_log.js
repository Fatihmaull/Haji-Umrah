/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_audit_log");
  const field = collection.fields.getByName("change_details");
  field.name = "changes";
  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_audit_log");
    const field = collection.fields.getByName("changes");
    if (!field) { console.log("Field not found, skipping revert"); return; }
    field.name = "change_details";
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection or field not found, skipping revert");
      return;
    }
    throw e;
  }
})