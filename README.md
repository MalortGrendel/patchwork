# Patchwork

*Grow habitat, one yard at a time.*

A community map of wild lupine patches, the only host plant of the endangered Karner blue butterfly.

> **This is an early version.** The 12 patches near Hampshire, IL are **made-up test data**. Patches you add are saved in a small database file (`patchwork.db`), and their photos go in the `uploads/` folder. Neither one is put on GitHub.

## Run it on your computer

You need [Node.js](https://nodejs.org) installed. In a terminal, from this folder:

```
node server.js
```

Then open http://localhost:3000 in your browser. Press `Ctrl + C` in the terminal to stop it.

## What's in here

| File | What it does |
|---|---|
| `index.html` | The structure of the three screens: map, add a patch, patch details |
| `style.css` | How it looks: colors, sizes, spacing |
| `app.js` | What it does: the map, buttons, and switching screens |
| `data.js` | The 12 made-up sample patches (test data) |
| `server.js` | A tiny web server: sends the app's files and saves new patches |
| `database.js` | Saves patches in a SQLite database file, `patchwork.db` (built into Node.js) |
| `docs/mockups/` | The design mockups |

Maps use [Leaflet](https://leafletjs.com) and [OpenStreetMap](https://www.openstreetmap.org).
