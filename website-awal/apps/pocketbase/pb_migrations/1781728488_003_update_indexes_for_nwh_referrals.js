/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_referrals");
  collection.indexes.push("CREATE UNIQUE INDEX idx_nwh_referrals_referral_code ON nwh_referrals (referral_code)");
  return app.save(collection);
}, (app) => {
  try {
  const collection = app.findCollectionByNameOrId("nwh_referrals");
  collection.indexes = collection.indexes.filter(idx => !idx.includes("idx_nwh_referrals_referral_code"));
  return app.save(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})