/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const nwh_jamaahCollection = app.findCollectionByNameOrId("nwh_jamaah");
  const collection = app.findCollectionByNameOrId("refund_requests");

  const existing = collection.fields.getByName("jamaah_id");
  if (existing) {
    if (existing.type === "relation") {
      return; // field already exists with correct type, skip
    }
    collection.fields.removeByName("jamaah_id"); // exists with wrong type, remove first
  }

  collection.fields.add(new RelationField({
    name: "jamaah_id",
    required: true,
    collectionId: nwh_jamaahCollection.id
  }));

  return app.save(collection);
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("refund_requests");
    collection.fields.removeByName("jamaah_id");
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})