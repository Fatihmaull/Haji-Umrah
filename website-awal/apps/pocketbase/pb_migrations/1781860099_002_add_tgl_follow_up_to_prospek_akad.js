/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("prospek_akad");

  const existing = collection.fields.getByName("tgl_follow_up");
  if (existing) {
    if (existing.type === "date") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("tgl_follow_up"); // exists with wrong type, remove first
  }

  collection.fields.add(new DateField({
    name: "tgl_follow_up",
    required: false
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("prospek_akad");
    collection.fields.removeByName("tgl_follow_up");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})