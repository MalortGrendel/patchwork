// server.js — a tiny web server so you can open the app in a browser.
// It uses only what comes with Node.js; nothing to install.
//
// Start it:   node server.js
// Then open:  http://localhost:3000
// Stop it:    press Ctrl + C in the terminal
//
// It does two jobs:
//   1. Sends the app's files (index.html, style.css, app.js, photos...).
//   2. Answers the app's questions about patches (the "API"):
//        GET  /api/patches   → the list of saved patches
//        POST /api/patches   → save a new patch

const http = require("http");
const fs = require("fs");
const path = require("path");
const database = require("./database");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname; // this project folder
const UPLOADS = path.join(database.DATA_DIR, "uploads"); // where photos are kept
fs.mkdirSync(UPLOADS, { recursive: true }); // make the folder if it isn't there yet

const MAX_UPLOAD = 5 * 1024 * 1024; // refuse anything bigger than 5 MB

// Tells the browser what kind of file each one is.
// Only these kinds of files are ever sent, so the database file
// (patchwork.db) can never be downloaded by a visitor.
const FILE_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

http
  .createServer(async (request, response) => {
    const urlPath = decodeURIComponent(new URL(request.url, "http://localhost").pathname);

    try {
      if (urlPath === "/api/patches" && request.method === "GET") {
        return sendJson(response, 200, database.listPatches());
      }
      if (urlPath === "/api/patches" && request.method === "POST") {
        return await savePatch(request, response);
      }
      if (urlPath.startsWith("/uploads/")) {
        return sendFile(response, path.join(UPLOADS, path.basename(urlPath)), UPLOADS);
      }
      return sendFile(response, path.join(ROOT, urlPath === "/" ? "/index.html" : urlPath), ROOT);
    } catch (error) {
      console.error(error);
      sendJson(response, 500, { error: "Something went wrong on the server." });
    }
  })
  .listen(PORT, () => {
    console.log(`Patchwork is running at http://localhost:${PORT}`);
    console.log(`Saving patches and photos in: ${database.DATA_DIR}`);
  });


// Save a new patch sent by the app.
async function savePatch(request, response) {
  let body;
  try {
    body = JSON.parse(await readBody(request));
  } catch {
    return sendJson(response, 400, { error: "That upload was too big or not readable." });
  }

  const lat = Number(body.lat);
  const lng = Number(body.lng);
  if (!(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)) {
    return sendJson(response, 400, { error: "The location doesn't look right." });
  }
  if (body.type !== "planted" && body.type !== "wild") {
    return sendJson(response, 400, { error: "Choose 'I planted this' or 'Found wild'." });
  }

  // The photo arrives as text ("data:image/jpeg;base64,...."). Turn it back
  // into a picture and make sure it really is a JPEG before keeping it.
  let photoBytes = null;
  if (body.photo) {
    const match = /^data:image\/jpeg;base64,(.+)$/.exec(body.photo);
    photoBytes = match && Buffer.from(match[1], "base64");
    const isJpeg = photoBytes && photoBytes[0] === 0xff && photoBytes[1] === 0xd8;
    if (!isJpeg) return sendJson(response, 400, { error: "The photo must be a JPEG picture." });
  }

  const id = database.addPatch({
    // PRIVACY: round again here, so an exact spot is never stored,
    // even if someone sends one without using the app.
    lat: roundForPrivacy(lat),
    lng: roundForPrivacy(lng),
    type: body.type,
    addedBy: "Anonymous", // no accounts yet
  });

  if (photoBytes) {
    const fileName = `patch-${id}.jpg`;
    fs.writeFileSync(path.join(UPLOADS, fileName), photoBytes);
    database.setPhoto(id, fileName);
  }

  sendJson(response, 201, database.getPatch(id));
}

// Rounds to the nearest 0.002 degrees, about 200 meters (650 ft).
function roundForPrivacy(degrees) {
  return Math.round(degrees * 500) / 500;
}


// ================= SMALL HELPERS =================
// Collect everything the browser sent, refusing anything too big.
function readBody(request) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > MAX_UPLOAD) {
        reject(new Error("too big"));
        request.destroy();
      } else {
        chunks.push(chunk);
      }
    });
    request.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    request.on("error", reject);
  });
}

function sendJson(response, status, data) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(data));
}

// Send one file, but only if it's inside the allowed folder and is a
// kind of file listed in FILE_TYPES. Hidden folders (like .git) are off limits.
function sendFile(response, filePath, allowedFolder) {
  const type = FILE_TYPES[path.extname(filePath).toLowerCase()];
  const inside = filePath.startsWith(allowedFolder + path.sep);
  const hidden = path.relative(allowedFolder, filePath).split(path.sep).some((part) => part.startsWith("."));
  if (!type || !inside || hidden) {
    response.writeHead(404);
    return response.end("Not found");
  }
  fs.readFile(filePath, (error, contents) => {
    if (error) {
      response.writeHead(404);
      return response.end("Not found");
    }
    response.writeHead(200, { "Content-Type": type });
    response.end(contents);
  });
}
