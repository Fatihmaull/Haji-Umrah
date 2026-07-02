/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_agents");
  collection.listRule = "@request.auth.id != ''";
  collection.viewRule = "@request.auth.id = id";
  collection.updateRule = "@request.auth.id = id";
  collection.deleteRule = "@request.auth.id = id";
  return app.save(collection);
}, (app) => {
  try {
  const collection = app.findCollectionByNameOrId("nwh_agents");
  collection.listRule = "@request.auth.id != ''";
  collection.viewRule = "@request.auth.id != ''";
  collection.updateRule = "@request.auth.id != ''";
  collection.deleteRule = "@request.auth.id != ''";
  return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})