/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_jamaah");
  collection.fields.removeByName("tagihan");
  return app.save(collection);
}, (app) => {
  try {

  const collection = app.findCollectionByNameOrId("nwh_jamaah");
  collection.fields.add(new NumberField({
    name: "tagihan",
    required: true
  }));
  return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})