/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = app.findCollectionByNameOrId("nwh_referrals");

  const record0 = new Record(collection);
    const record0_agent_idLookup = app.findFirstRecordByFilter("nwh_agents", "nama='Ahmad Hidayat'");
    if (!record0_agent_idLookup) { throw new Error("Lookup failed for agent_id: no record in 'nwh_agents' matching \"nama='Ahmad Hidayat'\""); }
    record0.set("agent_id", record0_agent_idLookup.id);
    record0.set("referral_code", "PRO642AHMAD");
    record0.set("referral_link", "https://nwh.id/ref/PRO642AHMAD");
    record0.set("total_referrals", 45);
    record0.set("total_conversions", 28);
    record0.set("total_earnings", 125000000);
  try {
    app.save(record0);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record1 = new Record(collection);
    const record1_agent_idLookup = app.findFirstRecordByFilter("nwh_agents", "nama='Siti Nurhaliza'");
    if (!record1_agent_idLookup) { throw new Error("Lookup failed for agent_id: no record in 'nwh_agents' matching \"nama='Siti Nurhaliza'\""); }
    record1.set("agent_id", record1_agent_idLookup.id);
    record1.set("referral_code", "PRO643SITI");
    record1.set("referral_link", "https://nwh.id/ref/PRO643SITI");
    record1.set("total_referrals", 38);
    record1.set("total_conversions", 22);
    record1.set("total_earnings", 98000000);
  try {
    app.save(record1);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record2 = new Record(collection);
    const record2_agent_idLookup = app.findFirstRecordByFilter("nwh_agents", "nama='Budi Santoso'");
    if (!record2_agent_idLookup) { throw new Error("Lookup failed for agent_id: no record in 'nwh_agents' matching \"nama='Budi Santoso'\""); }
    record2.set("agent_id", record2_agent_idLookup.id);
    record2.set("referral_code", "PRO644BUDI");
    record2.set("referral_link", "https://nwh.id/ref/PRO644BUDI");
    record2.set("total_referrals", 32);
    record2.set("total_conversions", 18);
    record2.set("total_earnings", 72000000);
  try {
    app.save(record2);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record3 = new Record(collection);
    const record3_agent_idLookup = app.findFirstRecordByFilter("nwh_agents", "nama='Rini Wijaya'");
    if (!record3_agent_idLookup) { throw new Error("Lookup failed for agent_id: no record in 'nwh_agents' matching \"nama='Rini Wijaya'\""); }
    record3.set("agent_id", record3_agent_idLookup.id);
    record3.set("referral_code", "PRO645RINI");
    record3.set("referral_link", "https://nwh.id/ref/PRO645RINI");
    record3.set("total_referrals", 28);
    record3.set("total_conversions", 15);
    record3.set("total_earnings", 57000000);
  try {
    app.save(record3);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record4 = new Record(collection);
    const record4_agent_idLookup = app.findFirstRecordByFilter("nwh_agents", "nama='Hendra Kusuma'");
    if (!record4_agent_idLookup) { throw new Error("Lookup failed for agent_id: no record in 'nwh_agents' matching \"nama='Hendra Kusuma'\""); }
    record4.set("agent_id", record4_agent_idLookup.id);
    record4.set("referral_code", "PRO646HENDRA");
    record4.set("referral_link", "https://nwh.id/ref/PRO646HENDRA");
    record4.set("total_referrals", 24);
    record4.set("total_conversions", 12);
    record4.set("total_earnings", 36000000);
  try {
    app.save(record4);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record5 = new Record(collection);
    const record5_agent_idLookup = app.findFirstRecordByFilter("nwh_agents", "nama='Eka Putri'");
    if (!record5_agent_idLookup) { throw new Error("Lookup failed for agent_id: no record in 'nwh_agents' matching \"nama='Eka Putri'\""); }
    record5.set("agent_id", record5_agent_idLookup.id);
    record5.set("referral_code", "PRO647EKA");
    record5.set("referral_link", "https://nwh.id/ref/PRO647EKA");
    record5.set("total_referrals", 20);
    record5.set("total_conversions", 10);
    record5.set("total_earnings", 30000000);
  try {
    app.save(record5);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record6 = new Record(collection);
    const record6_agent_idLookup = app.findFirstRecordByFilter("nwh_agents", "nama='Fajar Rahman'");
    if (!record6_agent_idLookup) { throw new Error("Lookup failed for agent_id: no record in 'nwh_agents' matching \"nama='Fajar Rahman'\""); }
    record6.set("agent_id", record6_agent_idLookup.id);
    record6.set("referral_code", "PRO648FAJAR");
    record6.set("referral_link", "https://nwh.id/ref/PRO648FAJAR");
    record6.set("total_referrals", 18);
    record6.set("total_conversions", 9);
    record6.set("total_earnings", 27000000);
  try {
    app.save(record6);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record7 = new Record(collection);
    const record7_agent_idLookup = app.findFirstRecordByFilter("nwh_agents", "nama='Gita Sari'");
    if (!record7_agent_idLookup) { throw new Error("Lookup failed for agent_id: no record in 'nwh_agents' matching \"nama='Gita Sari'\""); }
    record7.set("agent_id", record7_agent_idLookup.id);
    record7.set("referral_code", "PRO649GITA");
    record7.set("referral_link", "https://nwh.id/ref/PRO649GITA");
    record7.set("total_referrals", 15);
    record7.set("total_conversions", 7);
    record7.set("total_earnings", 14000000);
  try {
    app.save(record7);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record8 = new Record(collection);
    const record8_agent_idLookup = app.findFirstRecordByFilter("nwh_agents", "nama='Haris Gunawan'");
    if (!record8_agent_idLookup) { throw new Error("Lookup failed for agent_id: no record in 'nwh_agents' matching \"nama='Haris Gunawan'\""); }
    record8.set("agent_id", record8_agent_idLookup.id);
    record8.set("referral_code", "PRO650HARIS");
    record8.set("referral_link", "https://nwh.id/ref/PRO650HARIS");
    record8.set("total_referrals", 12);
    record8.set("total_conversions", 5);
    record8.set("total_earnings", 10000000);
  try {
    app.save(record8);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }

  const record9 = new Record(collection);
    const record9_agent_idLookup = app.findFirstRecordByFilter("nwh_agents", "nama='Indah Lestari'");
    if (!record9_agent_idLookup) { throw new Error("Lookup failed for agent_id: no record in 'nwh_agents' matching \"nama='Indah Lestari'\""); }
    record9.set("agent_id", record9_agent_idLookup.id);
    record9.set("referral_code", "PRO651INDAH");
    record9.set("referral_link", "https://nwh.id/ref/PRO651INDAH");
    record9.set("total_referrals", 8);
    record9.set("total_conversions", 3);
    record9.set("total_earnings", 6000000);
  try {
    app.save(record9);
  } catch (e) {
    if (e.message.includes("Value must be unique")) {
      console.log("Record with unique value already exists, skipping");
    } else {
      throw e;
    }
  }
}, (app) => {
  // Rollback: record IDs not known, manual cleanup needed
})