/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_jamaah");

  const existing = collection.fields.getByName("status_jamaah");
  if (existing) {
    if (existing.type === "select") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("status_jamaah"); // exists with wrong type, remove first
  }

  collection.fields.add(new SelectField({
    name: "status_jamaah",
    required: false,
    values: ["aktif", "selesai", "batal"]
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_jamaah");
    collection.fields.removeByName("status_jamaah");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})