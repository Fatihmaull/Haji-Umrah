/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_jamaah");

  const existing = collection.fields.getByName("tanggal_pendaftaran");
  if (existing) {
    if (existing.type === "date") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("tanggal_pendaftaran"); // exists with wrong type, remove first
  }

  collection.fields.add(new DateField({
    name: "tanggal_pendaftaran",
    required: false
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_jamaah");
    collection.fields.removeByName("tanggal_pendaftaran");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})