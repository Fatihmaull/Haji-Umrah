/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_jamaah");

  const existing = collection.fields.getByName("status_kesiapan");
  if (existing) {
    if (existing.type === "number") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("status_kesiapan"); // exists with wrong type, remove first
  }

  collection.fields.add(new NumberField({
    name: "status_kesiapan",
    required: false,
    min: 0,
    max: 100
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_jamaah");
    collection.fields.removeByName("status_kesiapan");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})