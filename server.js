// server.js — a tiny web server so you can open the app in a browser.
// It uses only what comes with Node.js; nothing to install.
//
// Start it:   node server.js
// Then open:  http://localhost:3000
// Stop it:    press Ctrl + C in the terminal

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname; // this project folder

// Tells the browser what kind of file each one is.
const FILE_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

http
  .createServer((request, response) => {
    let urlPath = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
    if (urlPath === "/") urlPath = "/index.html";

    const filePath = path.join(ROOT, urlPath);
    // Safety: only ever send files from inside this project folder.
    if (!filePath.startsWith(ROOT + path.sep)) {
      response.writeHead(403);
      return response.end("Not allowed");
    }

    fs.readFile(filePath, (error, contents) => {
      if (error) {
        response.writeHead(404);
        return response.end("Not found");
      }
      response.writeHead(200, { "Content-Type": FILE_TYPES[path.extname(filePath)] || "application/octet-stream" });
      response.end(contents);
    });
  })
  .listen(PORT, () => console.log(`Patchwork is running at http://localhost:${PORT}`));
