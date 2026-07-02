/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("prospek_akad");

  const existing = collection.fields.getByName("status_pipeline");
  if (existing) {
    if (existing.type === "select") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("status_pipeline"); // exists with wrong type, remove first
  }

  collection.fields.add(new SelectField({
    name: "status_pipeline",
    values: ["Prospek", "Negosiasi", "Akad", "DP", "Lunas"]
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("prospek_akad");
    collection.fields.removeByName("status_pipeline");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})