/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_invoice");
  collection.indexes.push("CREATE UNIQUE INDEX idx_nwh_invoice_nomor_invoice ON nwh_invoice (nomor_invoice)");
  return app.save(collection);
}, (app) => {
  try {
  const collection = app.findCollectionByNameOrId("nwh_invoice");
  collection.indexes = collection.indexes.filter(idx => !idx.includes("idx_nwh_invoice_nomor_invoice"));
  return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})