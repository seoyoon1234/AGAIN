# AGAIN — continuation notes

## 2026-12-03 continuation

### Implemented

- **Local UI dependencies (offline)**: MapLibre GL JS 5.15.0 and its stylesheet, plus Lucide 0.468.0, are now vendored in `src/vendor/` and served from `/vendor/`. No CDN is required for the interface, so the app shell works with no connection. Licences ship beside the files.
- **Service worker**: precaches the app shell including the map library and icons; caches OpenFreeMap style, tiles, glyphs and Wikimedia place photos on first view (separate `again-media-v1` cache, capped at 400 entries, trimmed oldest-first). Offline navigation now serves the cached app instead of the offline page.
- **Walking routes**: replaced the fixed 24-minute demo with the OSM foot profile at `routing.openstreetmap.de/routed-foot`. The route panel shows real minutes and distance for the direct walk and for the walk via the selected Hidden Frame, draws the route geometry on the map, and fits the map to it. If the service fails, the panel says "Demo estimate" rather than presenting a guess as live data. (The `router.project-osrm.org` demo host was rejected for this: it answers the foot profile with car times.)
- **Destination search**: Nominatim with up to five results and a pick list, Photon as a fallback, language-aware `accept-language`, de-duplication, and a 7-day local cache. The chosen point drives the walking route, and voice search goes through the same path.
- **ElevenLabs narration hook**: `scripts/generate-audio.mjs` narrates each place into `src/audio/<place-id>.mp3` using a key from the environment only. `build.mjs` adds `audioUrl` for places that have a file, and the detail player then uses the real recording (play/pause, real duration, progress). Without a file it keeps the labelled demo progress.
- **Bugs fixed**: `map.invalidateSize()` (Leaflet API) crashed every render after the map was created — now `map.resize()`; the layer toggle guessed the active style from the sprite URL — now tracked in state; panel scroll position carried across screens and cut off the route header — now reset per view; the search field placeholder ignored translations; route labels wrapped mid-word; dead Leaflet-era fake-map CSS and markup removed.
- **Verified visitor data**: N Seoul Tower hours/fees and the Bukchon visitor restrictions were re-checked against the official sources and the `verifiedAt` dates updated.

### Verified in a headless Chromium (no page errors)

- `node build.mjs` and `node --check` for build script, preview server, service worker, audio script and the extracted inline app script.
- Explore screen: MapLibre canvas renders OpenFreeMap tiles, brand markers, place photos; filter chips change the marker set.
- Detail screen, demo narration timer, and real-audio path with a temporary MP3 (label switched to "Narrated story", real duration read from the file; test file removed again).
- Route screen: live foot times (Myeongdong → N Seoul Tower ≈ 25 min, 1.9 km; Myeongdong → Gyeongbokgung ≈ 39 min direct, ≈ 84 min via the tower), route line drawn and map fitted.
- Search "Gyeongbokgung Palace" → Nominatim result with address, selection → route panel for the new destination.
- Language switch to Korean updates navigation and labels; layer toggle switches bright/liberty with the canvas alive.
- Service worker registers, caches `again-shell-v5` + `again-media-v1`, and a reload with the network disabled still renders the full explore screen from cache.

### Still open (needs a key or a product decision)

- Real narration audio: requires `ELEVENLABS_API_KEY` (+ voice id). The player and build hook are ready; no key is or should be committed.
- Cheonggyecheon Stream and Seoullo 7017 details still carry the 2026-11-21 check; the Seoullo source link points at a Visit Seoul feature page rather than a dedicated 7017 page and should be replaced.
- Full interface localization: place descriptions, story captions, prices and route panel copy remain English (documented in `UPDATE_MULTILINGUAL.md`).
- Route transport costs remain demonstration figures; only walking time/distance is live.
- Deployment: per `MAP_UPGRADE.md` the Cloudflare Worker still builds `AGAIN_PWA_branded (1)/new-chat/outputs/again-prototype`. This folder is not what that integration deploys yet.
- PWA installability needs HTTPS or localhost; PNG icons 192/512 are present. A browser/device check on the deployed HTTPS URL is still worthwhile (iOS standalone, Android install prompt).

## 2026-11-21 continuation
- Fixed local preview server's Windows/Linux project path handling; the previous server returned 404 on Linux.
- Kept the Leaflet 1.9.4 stylesheet without the incorrect integrity attribute; CSS and script are pinned to the same version.
- Updated the service worker to cache and serve the app shell (`index.html`) for offline navigation rather than always returning the generic offline page. Offline map tiles and CDN-hosted UI dependencies still need bundled local assets to work.
- Escaped the voice-entered destination when inserted into the route form HTML, and escaped map popup place text.
- Added safeguards when restoring a saved selection and using the geolocation button without map initialization.
- Labeled the prototype's progress-only voice controls, Soundscape toggle, and route time estimates as demos, to avoid implying working ElevenLabs integrations or live route data.

## Run
`node build.mjs`
`node preview.mjs`
Open `http://127.0.0.1:4173/`.
