# Patchwork

## About me

- I have **no programming experience**. This is my first project.
- I love nature, and that's why I'm building this.
- When working with me:
  - Explain things in plain language and define any jargon the first time it comes up.
  - Take small steps and say what each step does and why.
  - Prefer simple, beginner-friendly tools over clever or advanced ones.
  - Before running anything that's hard to undo (deleting files, force-pushing, publishing), tell me what it does and ask first.

## Goal

Build my first thing: a working version of Patchwork, starting with the simplest version that's actually useful. Learning how it works matters as much as finishing it.

## Current status (updated 2026-12-09)

**Built: v1 web app with a database**, a plain HTML/CSS/JavaScript app with no build tools, matching the three mockup screens.
- Files: `index.html` (structure), `style.css` (looks), `app.js` (behavior), `data.js` (test data), `server.js` (tiny Node.js server and API), `database.js` (saving patches).
- Maps use Leaflet with OpenStreetMap tiles, loaded from the web.
- Run it with `node server.js`, then open http://localhost:3000. The preview pane uses the `patchwork` entry in `.claude/launch.json`.
- **Database:** SQLite, built into Node.js (`node:sqlite`), so there's nothing to install. Everything is in one file, `patchwork.db`, created on start. The app loads patches with `GET /api/patches` and saves with `POST /api/patches`. Saved patches survive a refresh (tested at phone size).
- **Photos:** the app shrinks each photo to at most 1200 px and re-saves it as a JPEG before upload. That keeps uploads small and removes hidden GPS data. The server checks that it's a JPEG and stores it as `uploads/patch-<id>.jpg`. The database stores only the file name.
- `patchwork.db` and `uploads/` are in `.gitignore` because they hold real people's data and never go to GitHub. To start over, stop the server and delete both.
- 12 made-up sample patches near Hampshire, IL (`isSample: true`), labeled "Test data" in the app. They live only in `data.js`, **not** in the database. To remove them, delete `data.js` and its `<script>` line, then start the `patches` list in `app.js` empty.
- Privacy: locations are rounded to ~200 m in the app **and again on the server** before storing. The details screen shows a ~250 m circle. The server only sends public file types and never the database file.
- **Live online:** https://patchwork-production.up.railway.app, hosted on **Railway** (project "efficient-strength", service `patchwork`). Every push to `main` on GitHub redeploys it automatically.
  - `package.json` has the start command (`npm start` runs `node server.js`). Railway sets the port (8080).
  - A Railway **volume** (permanent disk) is mounted at `/data`. The app saves `patchwork.db` and `uploads/` in `RAILWAY_VOLUME_MOUNT_PATH` when Railway sets it, otherwise in the project folder. The server log line "Saving patches and photos in: ..." shows which (should say `/data` online).
  - Saving + refresh tested on the live site at phone size (2026-12-09). Not yet tested on a real phone.
  - Railway account is on the free **trial** (30 days or $5). Upgrade to the Hobby plan (~$5/month) before it runs out, or the site stops.

**Limits right now:** no accounts, so saved patches say "Added by Anonymous." The Report button is a placeholder. No way to delete a patch. No spam protection: anyone with the link can add patches, so share it only with people you trust for now.

**Next steps:** test on a real phone (real photo + location); upgrade Railway to Hobby before the trial ends; add spam protection and a way to remove patches before sharing widely; remove the test data when ready.

## What Patchwork is

**Open-sourcing habitat continuity for nature's prettiest bugs.**

Patchwork is a community map of native host plants for endangered butterflies. People pin plants they've planted or found growing wild. Together, those patches stitch fragmented habitat back into a connected path butterflies can travel.

- Tagline: *"Grow habitat, one yard at a time."*
- First focus: **wild lupine** (*Lupinus perennis*), the only host plant of the endangered **Karner blue** butterfly. Each patch is a stepping stone for it.
- It's open source.

## Mockups

The mockups are in [`docs/mockups/`](docs/mockups/).

### `name-concepts.png`: welcome screen name options

Three concepts were explored: **Patchwork** (chosen), Habitat Hop, and flutterpath. Each has a **Get started** button and an **Explore the map first** link.

The Patchwork welcome screen:
- Cream background with a 3×3 grid of green "patches" and a purple butterfly in the center.
- Title "Patchwork" and the tagline "Grow habitat, one yard at a time."
- Body text: pin the native plants you grow; together, every patch stitches endangered butterfly habitat back together.

### `core-screens.png`: the three core screens

1. **Map ("Lupine Map")**
   - A map with a place search box.
   - Filter chips: **All**, **Planted** (purple pins), **Found wild** (orange pins).
   - A button that centers the map on your current location.
   - A bottom sheet that says "[N] lupine patches in view. Every patch is a stepping stone for the Karner blue," with an **Add a lupine patch** button.
2. **Add a patch**
   - Take a photo, or choose one from your library.
   - Location defaults to where you are now; you can drag the pin to adjust it.
   - "What is it?": choose **I planted this** or **Found wild**.
   - An ID helper: wild lupine has 7–11 leaflets and stands 1–2 ft tall. Bigleaf garden lupine has more leaflets, grows taller, and won't feed Karner blue caterpillars.
   - Note: the public map shows an approximate location, not your exact address.
   - **Save to map** button.
3. **Pin details**
   - The patch photo, a Planted/Found wild tag, the title (e.g. "Wild lupine patch"), and "Added by [Name] · [Date]."
   - Approximate location, shown as a circle rather than an exact point to protect the owner's privacy.
   - **Share** and **Report** buttons.

## Important principles

- **Privacy first:** never show a contributor's exact location publicly, only an approximate area.
- **Accuracy matters:** help people tell real wild lupine from look-alikes, because the wrong plant doesn't help the butterfly.
