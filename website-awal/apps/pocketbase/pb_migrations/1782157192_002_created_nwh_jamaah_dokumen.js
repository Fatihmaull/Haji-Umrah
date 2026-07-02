/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  // Fetch related collections to get their IDs
  const nwh_jamaahCollection = app.findCollectionByNameOrId("nwh_jamaah");

  const collection = new Collection({
    "createRule": "@request.auth.id != ''",
    "deleteRule": "jamaah_id.agen_id = @request.auth.id || @request.auth.role = 'admin'",
    "fields":     [
          {
                "autogeneratePattern": "[a-z0-9]{15}",
                "hidden": false,
                "id": "text6571891386",
                "max": 15,
                "min": 15,
                "name": "id",
                "pattern": "^[a-z0-9]+$",
                "presentable": false,
                "primaryKey": true,
                "required": true,
                "system": true,
                "type": "text"
          },
          {
                "hidden": false,
                "id": "relation9543913044",
                "name": "jamaah_id",
                "presentable": false,
                "primaryKey": false,
                "required": true,
                "system": false,
                "type": "relation",
                "cascadeDelete": false,
                "collectionId": nwh_jamaahCollection.id,
                "displayFields": [],
                "maxSelect": 1,
                "minSelect": 0
          },
          {
                "hidden": false,
                "id": "select2423141845",
                "name": "tipe_dokumen",
                "presentable": false,
                "primaryKey": false,
                "required": false,
                "system": false,
                "type": "select",
                "maxSelect": 1,
                "values": [
                      "Formulir Kesehatan",
                      "Surat Keterangan Sehat",
                      "Hasil Lab",
                      "Vaksin",
                      "Dokumen Lainnya"
                ]
          },
          {
                "hidden": false,
                "id": "file0541423051",
                "name": "file",
                "presentable": false,
                "primaryKey": false,
                "required": false,
                "system": false,
                "type": "file",
                "maxSelect": 1,
                "maxSize": 5242880,
                "mimeTypes": [],
                "thumbs": []
          },
          {
                "hidden": false,
                "id": "date3493510241",
                "name": "tanggal_upload",
                "presentable": false,
                "primaryKey": false,
                "required": false,
                "system": false,
                "type": "date",
                "max": "",
                "min": ""
          },
          {
                "hidden": false,
                "id": "select1566952076",
                "name": "status",
                "presentable": false,
                "primaryKey": false,
                "required": false,
                "system": false,
                "type": "select",
                "maxSelect": 1,
                "values": [
                      "Pending Review",
                      "Approved",
                      "Rejected"
                ]
          },
          {
                "hidden": false,
                "id": "text0439189200",
                "name": "catatan_review",
                "presentable": false,
                "primaryKey": false,
                "required": false,
                "system": false,
                "type": "text",
                "autogeneratePattern": "",
                "max": 0,
                "min": 0,
                "pattern": ""
          },
          {
                "hidden": false,
                "id": "autodate1904293562",
                "name": "created",
                "onCreate": true,
                "onUpdate": false,
                "presentable": false,
                "system": false,
                "type": "autodate"
          },
          {
                "hidden": false,
                "id": "autodate2708247985",
                "name": "updated",
                "onCreate": true,
                "onUpdate": true,
                "presentable": false,
                "system": false,
                "type": "autodate"
          }
    ],
    "id": "pbc_2774127465",
    "indexes": [],
    "listRule": "jamaah_id.agen_id = @request.auth.id || @request.auth.role = 'admin'",
    "name": "nwh_jamaah_dokumen",
    "system": false,
    "type": "base",
    "updateRule": "jamaah_id.agen_id = @request.auth.id || @request.auth.role = 'admin'",
    "viewRule": "jamaah_id.agen_id = @request.auth.id || @request.auth.role = 'admin'"
  });

  try {
    return app.save(collection);
  } catch (e) {
    if (e.message.includes("Collection name must be unique")) {
      console.log("Collection already exists, skipping");
      return;
    }
    throw e;
  }
}, (app) => {
  try {
    const collection = app.findCollectionByNameOrId("pbc_2774127465");
    return app.delete(collection);
  } catch (e) {
    if (e.message.includes("no rows in result set")) {
      console.log("Collection not found, skipping revert");
      return;
    }
    throw e;
  }
})