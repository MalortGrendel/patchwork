// data.js — TEST DATA ONLY.
//
// These 12 lupine patches are made up. They're scattered within about
// 5 miles of Hampshire, IL so we have something to look at while we build.
// They are NOT in the database: real patches people add are saved by
// the server (see database.js). To remove all test data later, delete
// this file and its <script src="data.js"> line in index.html, and set
// the patches list in app.js to start empty.
//
// Each patch has:
//   id       a unique name so the app can find it
//   lat/lng  where it is on the map (latitude / longitude)
//   type     "planted" (someone planted it) or "wild" (found growing wild)
//   date     when it was added (year-month-day)
//   addedBy  who added it
//   isSample true means "this is fake test data"

const SAMPLE_PATCHES = [
  { id: "s1",  lat: 42.1012, lng: -88.5291, type: "planted", date: "2026-05-02", addedBy: "Sample user", isSample: true },
  { id: "s2",  lat: 42.1105, lng: -88.5450, type: "wild",    date: "2026-05-09", addedBy: "Sample user", isSample: true },
  { id: "s3",  lat: 42.0890, lng: -88.5122, type: "planted", date: "2026-05-11", addedBy: "Sample user", isSample: true },
  { id: "s4",  lat: 42.1230, lng: -88.5185, type: "planted", date: "2026-05-14", addedBy: "Sample user", isSample: true },
  { id: "s5",  lat: 42.0765, lng: -88.5480, type: "wild",    date: "2026-05-18", addedBy: "Sample user", isSample: true },
  { id: "s6",  lat: 42.0950, lng: -88.5620, type: "planted", date: "2026-05-21", addedBy: "Sample user", isSample: true },
  { id: "s7",  lat: 42.1340, lng: -88.5390, type: "wild",    date: "2026-05-24", addedBy: "Sample user", isSample: true },
  { id: "s8",  lat: 42.0680, lng: -88.5205, type: "planted", date: "2026-05-29", addedBy: "Sample user", isSample: true },
  { id: "s9",  lat: 42.1060, lng: -88.4950, type: "wild",    date: "2026-06-03", addedBy: "Sample user", isSample: true },
  { id: "s10", lat: 42.0840, lng: -88.5790, type: "planted", date: "2026-06-06", addedBy: "Sample user", isSample: true },
  { id: "s11", lat: 42.1180, lng: -88.5710, type: "planted", date: "2026-06-10", addedBy: "Sample user", isSample: true },
  { id: "s12", lat: 42.0990, lng: -88.5360, type: "wild",    date: "2026-06-15", addedBy: "Sample user", isSample: true },
];
