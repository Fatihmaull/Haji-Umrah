/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_komisi");

  const existing = collection.fields.getByName("current_tier");
  if (existing) {
    if (existing.type === "select") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("current_tier"); // exists with wrong type, remove first
  }

  collection.fields.add(new SelectField({
    name: "current_tier",
    required: false,
    values: ["Tier 1", "Tier 2", "Tier 3", "Tier 4"]
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("nwh_komisi");
    collection.fields.removeByName("current_tier");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})