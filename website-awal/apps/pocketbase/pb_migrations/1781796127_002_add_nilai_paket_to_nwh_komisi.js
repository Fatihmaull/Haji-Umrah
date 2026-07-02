/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_komisi");

  const existing = collection.fields.getByName("nilai_paket");
  if (existing) {
    if (existing.type === "number") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("nilai_paket"); // exists with wrong type, remove first
  }

  collection.fields.add(new NumberField({
    name: "nilai_paket",
    required: false
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_komisi");
    collection.fields.removeByName("nilai_paket");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})