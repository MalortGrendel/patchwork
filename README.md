# Patchwork

*Grow habitat, one yard at a time.*

A community map of wild lupine patches, the only host plant of the endangered Karner blue butterfly.

> **This is an early version.** The 12 patches on the map are **made-up test data** near Hampshire, IL. Patches you add disappear when you refresh, because there's no database yet.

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
| `server.js` | A tiny web server so the browser can open the app |
| `docs/mockups/` | The design mockups |

Maps use [Leaflet](https://leafletjs.com) and [OpenStreetMap](https://www.openstreetmap.org).
