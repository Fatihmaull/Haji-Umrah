/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_komisi_pencairan_history");

  const existing = collection.fields.getByName("nama_agent");
  if (existing) {
    if (existing.type === "text") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("nama_agent"); // exists with wrong type, remove first
  }

  collection.fields.add(new TextField({
    name: "nama_agent",
    required: false
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_komisi_pencairan_history");
    collection.fields.removeByName("nama_agent");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})