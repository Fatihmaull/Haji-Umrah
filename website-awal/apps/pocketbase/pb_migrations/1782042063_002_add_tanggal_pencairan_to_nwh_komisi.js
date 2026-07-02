/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_komisi");

  const existing = collection.fields.getByName("tanggal_pencairan");
  if (existing) {
    if (existing.type === "date") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("tanggal_pencairan"); // exists with wrong type, remove first
  }

  collection.fields.add(new DateField({
    name: "tanggal_pencairan",
    required: false
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_komisi");
    collection.fields.removeByName("tanggal_pencairan");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})