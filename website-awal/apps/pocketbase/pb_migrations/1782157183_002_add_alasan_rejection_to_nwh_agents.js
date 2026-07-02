/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_agents");

  const existing = collection.fields.getByName("alasan_rejection");
  if (existing) {
    if (existing.type === "text") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("alasan_rejection"); // exists with wrong type, remove first
  }

  collection.fields.add(new TextField({
    name: "alasan_rejection",
    required: false
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_agents");
    collection.fields.removeByName("alasan_rejection");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})