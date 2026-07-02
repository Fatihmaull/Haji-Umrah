/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_messages");
  const field = collection.fields.getByName("message_type");
  field.values = ["text", "image", "file", "link", "emoji"];
  return app.save(collection);
}, (app) => {
  try {
  const collection = app.findCollectionByNameOrId("nwh_messages");
  const field = collection.fields.getByName("message_type");
  if (!field) { console.log("Field not found, skipping revert"); return; }
  field.values = ["text", "image", "file", "link"];
  return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection or field not found, skipping revert");
      return;
    }
    throw e;
  }
})