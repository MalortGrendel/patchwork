// app.js — what the app DOES: draws the map, switches screens,
// and handles taps on buttons.
//
// No database yet: patches you add live only in this browser tab's memory,
// so they disappear when you refresh the page. That's the next step.

const HAMPSHIRE_IL = [42.0978, -88.5306];
const PIN_COLORS = { planted: "#4B3FA6", wild: "#B5651D" };
const TYPE_LABELS = { planted: "Planted", wild: "Found wild" };

// Free map pictures ("tiles") from OpenStreetMap.
const TILE_URL = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_CREDIT = "&copy; OpenStreetMap contributors";

// All the patches the app knows about. Starts with the test data,
// and each sample gets a placeholder picture.
const patches = SAMPLE_PATCHES.map((p) => ({ ...p, photo: placeholderPhoto(p.type) }));

let currentFilter = "all"; // "all", "planted" or "wild"

// A shortcut: $("id") finds the element with that id in index.html.
const $ = (id) => document.getElementById(id);


// ================= SWITCHING SCREENS =================
// Show one screen ("map", "add" or "details") and hide the others.
function showScreen(name) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.hidden = screen.id !== "screen-" + name;
  });
}


// ================= SCREEN 1: THE MAP =================
const map = L.map("map", { zoomControl: false }).setView(HAMPSHIRE_IL, 12);
L.tileLayer(TILE_URL, { maxZoom: 19, attribution: TILE_CREDIT }).addTo(map);

const pinLayer = L.layerGroup().addTo(map); // holds all the colored pins
let youAreHere = null;                      // the blue "you are here" dot

// Patches that match the chosen filter chip.
function filteredPatches() {
  return patches.filter((p) => currentFilter === "all" || p.type === currentFilter);
}

// Clear the pins and draw them again (after filtering or adding a patch).
function drawPins() {
  pinLayer.clearLayers();
  filteredPatches().forEach((p) => {
    L.circleMarker([p.lat, p.lng], {
      radius: 11,
      color: "#fff",
      weight: 3,
      fillColor: PIN_COLORS[p.type],
      fillOpacity: 1,
    })
      .on("click", () => openDetails(p.id))
      .addTo(pinLayer);
  });
  updateCount();
}

// "[N] lupine patches in view": count the pins inside the visible area.
function updateCount() {
  const visibleArea = map.getBounds();
  const n = filteredPatches().filter((p) => visibleArea.contains([p.lat, p.lng])).length;
  $("patch-count").textContent = `${n} lupine ${n === 1 ? "patch" : "patches"} in view`;
}
map.on("moveend", updateCount); // recount whenever the map stops moving

// Filter chips: All / Planted / Found wild.
document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    currentFilter = chip.dataset.filter;
    document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === chip));
    drawPins();
  });
});

// "Center on my location" button.
$("locate-btn").addEventListener("click", () => {
  if (!navigator.geolocation) return showToast("Your browser can't share its location.");
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const here = [pos.coords.latitude, pos.coords.longitude];
      map.setView(here, 14);
      if (youAreHere) youAreHere.remove();
      youAreHere = L.marker(here, {
        icon: L.divIcon({ className: "", html: '<div class="you-are-here"></div>', iconSize: [22, 22] }),
        interactive: false,
      }).addTo(map);
    },
    () => showToast("Couldn't get your location. Check your browser's location permission.")
  );
});

// Search box: look up a place name with OpenStreetMap's free search service.
$("search-form").addEventListener("submit", async (event) => {
  event.preventDefault(); // stop the page from reloading
  const query = $("search-input").value.trim();
  if (!query) return;
  try {
    const url = "https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(query);
    const results = await (await fetch(url)).json();
    if (results.length === 0) return showToast(`No place found for "${query}".`);
    map.setView([Number(results[0].lat), Number(results[0].lon)], 13);
    $("search-input").blur(); // closes the phone keyboard
  } catch {
    showToast("Search isn't working right now. Check your internet connection.");
  }
});

$("add-btn").addEventListener("click", openAdd);


// ================= SCREEN 2: ADD A PATCH =================
let addMap = null;    // the small map on this screen (created the first time)
let addPin = null;    // the draggable pin on it
let draft = {};       // what the person has filled in so far

function openAdd() {
  // Start with a blank form.
  draft = { photo: null, type: null };
  $("photo-preview").hidden = true;
  $("photo-empty").hidden = false;
  $("photo-camera").value = "";
  $("photo-library").value = "";
  document.querySelectorAll(".type-btn").forEach((b) => b.classList.remove("selected"));
  updateSaveButton();

  showScreen("add");

  if (!addMap) {
    addMap = L.map("add-map", { zoomControl: false, attributionControl: false });
    L.tileLayer(TILE_URL, { maxZoom: 19 }).addTo(addMap);
    addPin = L.marker(map.getCenter(), {
      draggable: true,
      icon: L.divIcon({ className: "", html: '<div class="drag-pin"></div>', iconSize: [28, 28] }),
    }).addTo(addMap);
    addMap.on("click", (e) => addPin.setLatLng(e.latlng)); // tapping the map moves the pin too
  }
  // Maps need to re-measure themselves after their screen becomes visible.
  addMap.invalidateSize();

  // Start at the main map's center, then try to use the phone's real location.
  placeAddPin(map.getCenter(), "Using the map's center · drag the pin to adjust");
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (pos) => placeAddPin([pos.coords.latitude, pos.coords.longitude], "Using your current location · drag the pin to adjust"),
      () => {},            // if location is blocked, just keep the map center
      { timeout: 8000 }
    );
  }
}

function placeAddPin(where, message) {
  addPin.setLatLng(where);
  addMap.setView(where, 15);
  $("location-hint").textContent = message;
}

// Photo: either input (camera or library) shows a preview of the chosen picture.
["photo-camera", "photo-library"].forEach((id) => {
  $(id).addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      draft.photo = reader.result; // the picture, stored as text the browser can display
      $("photo-preview").src = draft.photo;
      $("photo-preview").hidden = false;
      $("photo-empty").hidden = true;
    };
    reader.readAsDataURL(file);
  });
});
// Tapping the preview lets you pick a different photo.
$("photo-preview").addEventListener("click", () => $("photo-library").click());

// "I planted this" / "Found wild"
document.querySelectorAll(".type-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    draft.type = btn.dataset.type;
    document.querySelectorAll(".type-btn").forEach((b) => b.classList.toggle("selected", b === btn));
    updateSaveButton();
  });
});

// The Save button only works once a type is chosen.
function updateSaveButton() {
  $("save-btn").disabled = !draft.type;
  $("save-hint").hidden = Boolean(draft.type);
}

$("add-close").addEventListener("click", () => showScreen("map"));

$("save-btn").addEventListener("click", () => {
  const spot = addPin.getLatLng();
  const patch = {
    id: "p" + Date.now(),
    // PRIVACY: we round the location so we never store someone's exact spot.
    lat: roundForPrivacy(spot.lat),
    lng: roundForPrivacy(spot.lng),
    type: draft.type,
    date: new Date().toISOString().slice(0, 10), // today, as year-month-day
    addedBy: "You",
    photo: draft.photo || placeholderPhoto(draft.type),
    isSample: false,
  };
  patches.push(patch);
  drawPins();
  openDetails(patch.id);
  showToast("Patch saved! (It'll disappear on refresh until we add a database.)");
});

// Rounds to the nearest 0.002 degrees, about 200 meters (650 ft).
function roundForPrivacy(degrees) {
  return Math.round(degrees * 500) / 500;
}


// ================= SCREEN 3: PATCH DETAILS =================
let detailsMap = null;
let detailsArea = null;

function openDetails(id) {
  const p = patches.find((patch) => patch.id === id);
  if (!p) return;

  $("details-img").src = p.photo;
  $("details-tag").textContent = TYPE_LABELS[p.type];
  $("details-tag").className = "tag " + p.type;
  $("details-sample").hidden = !p.isSample;
  $("details-meta").textContent = `Added by ${p.addedBy} · ${formatDate(p.date)}`;

  // Put the patch in the web address so it can be shared (e.g. ...#patch=s3).
  history.replaceState(null, "", "#patch=" + p.id);

  showScreen("details");

  if (!detailsMap) {
    // A map you can look at but not drag or zoom.
    detailsMap = L.map("details-map", {
      zoomControl: false, attributionControl: false, dragging: false,
      scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, boxZoom: false, keyboard: false,
    });
    L.tileLayer(TILE_URL, { maxZoom: 19 }).addTo(detailsMap);
  }
  detailsMap.invalidateSize();
  detailsMap.setView([p.lat, p.lng], 14);

  // PRIVACY: show a shaded circle (about 250 m across), not an exact pin.
  if (detailsArea) detailsArea.remove();
  detailsArea = L.circle([p.lat, p.lng], {
    radius: 250, color: PIN_COLORS[p.type], weight: 2, fillOpacity: 0.25,
  }).addTo(detailsMap);
}

$("details-back").addEventListener("click", () => {
  history.replaceState(null, "", location.pathname); // remove "#patch=..." from the address
  showScreen("map");
});

$("share-btn").addEventListener("click", async () => {
  const shareInfo = { title: "Wild lupine patch · Patchwork", text: "A lupine patch for the Karner blue butterfly", url: location.href };
  if (navigator.share) {
    try { await navigator.share(shareInfo); } catch { /* person cancelled the share */ }
  } else {
    await navigator.clipboard.writeText(location.href);
    showToast("Link copied!");
  }
});

$("report-btn").addEventListener("click", () => {
  showToast("Thanks! Reporting will start working once we add a database.");
});


// ================= SMALL HELPERS =================
// "2026-05-14" → "May 14, 2026"
function formatDate(isoDate) {
  return new Date(isoDate + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

// A short message that pops up at the bottom for a few seconds.
let toastTimer = null;
function showToast(message) {
  $("toast").textContent = message;
  $("toast").hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("toast").hidden = true), 3500);
}

// A drawn stand-in picture of a lupine flower spike, labeled "Placeholder photo".
function placeholderPhoto(type) {
  const background = type === "planted" ? "#DCD8F0" : "#F2E1D2";
  let flowers = "";
  for (let i = 0; i < 8; i++) {
    const y = 45 + i * 18;
    const spread = 5 + i * 1.6;
    flowers += `<ellipse cx="${200 - spread}" cy="${y}" rx="${spread}" ry="7"/><ellipse cx="${200 + spread}" cy="${y}" rx="${spread}" ry="7"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 260">
    <rect width="400" height="260" fill="${background}"/>
    <rect x="198" y="40" width="4" height="185" fill="#5E8C4A"/>
    <g fill="#6A5ACD">${flowers}</g>
    <text x="200" y="26" text-anchor="middle" font-family="sans-serif" font-size="15" fill="#555">Placeholder photo</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}


// ================= START THE APP =================
drawPins();

// If the address already says "#patch=s3" (a shared link), open that patch.
const sharedId = location.hash.match(/^#patch=(.+)$/);
if (sharedId) openDetails(sharedId[1]);
