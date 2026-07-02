/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("kunjungan_site");

  const existing = collection.fields.getByName("tgl_kunjungan");
  if (existing) {
    if (existing.type === "date") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("tgl_kunjungan"); // exists with wrong type, remove first
  }

  collection.fields.add(new DateField({
    name: "tgl_kunjungan",
    required: true
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("kunjungan_site");
    collection.fields.removeByName("tgl_kunjungan");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})