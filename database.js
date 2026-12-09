// database.js — where patches are saved for good.
//
// We use SQLite, a database that keeps everything in ONE file
// (patchwork.db, in this folder). It's built into Node.js, so there's
// nothing to install. Think of it as a spreadsheet the server can read
// and write: one table called "patches", one row per patch.
//
// To start over with an empty map, stop the server and delete
// patchwork.db and the uploads folder. They're created again on start.

const { DatabaseSync } = require("node:sqlite");
const path = require("path");

// Where to keep the data. Online, Railway tells us where its permanent
// disk (a "volume") is. On your computer, it's just this project folder.
const DATA_DIR = process.env.RAILWAY_VOLUME_MOUNT_PATH || __dirname;
const DB_FILE = path.join(DATA_DIR, "patchwork.db");
const db = new DatabaseSync(DB_FILE);

// Create the "patches" table the first time (does nothing if it exists).
// Each line is one column:
//   id          a number the database hands out: 1, 2, 3, ...
//   lat, lng    the ROUNDED location (never the exact spot)
//   type        "planted" or "wild"
//   photo       the photo's file name in the uploads folder, or empty
//   added_by    who added it
//   created_at  the day it was added (year-month-day)
db.exec(`
  CREATE TABLE IF NOT EXISTS patches (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    lat        REAL NOT NULL,
    lng        REAL NOT NULL,
    type       TEXT NOT NULL CHECK (type IN ('planted', 'wild')),
    photo      TEXT,
    added_by   TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`);

// Turn a database row into the shape the app (app.js) expects.
function toPatch(row) {
  return {
    id: "p" + row.id,
    lat: row.lat,
    lng: row.lng,
    type: row.type,
    photo: row.photo ? "/uploads/" + row.photo : null,
    addedBy: row.added_by,
    date: row.created_at,
    isSample: false,
  };
}

// Every saved patch, oldest first.
function listPatches() {
  return db.prepare("SELECT * FROM patches ORDER BY id").all().map(toPatch);
}

// Save a new patch and give back the saved version.
// (The "?" marks are filled in safely by the database, so odd text
// typed by someone can never be mistaken for a database command.)
function addPatch({ lat, lng, type, addedBy }) {
  const today = new Date().toISOString().slice(0, 10);
  const result = db
    .prepare("INSERT INTO patches (lat, lng, type, added_by, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(lat, lng, type, addedBy, today);
  return Number(result.lastInsertRowid);
}

// Remember which photo file belongs to a patch.
function setPhoto(id, fileName) {
  db.prepare("UPDATE patches SET photo = ? WHERE id = ?").run(fileName, id);
}

function getPatch(id) {
  return toPatch(db.prepare("SELECT * FROM patches WHERE id = ?").get(id));
}

module.exports = { DATA_DIR, listPatches, addPatch, setPhoto, getPatch };
