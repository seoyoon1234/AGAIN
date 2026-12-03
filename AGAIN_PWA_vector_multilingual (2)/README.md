# AGAIN prototype

Map-first mobile PWA for discovering Korean Hidden Frames, listening to short voice stories, and adding a viewpoint to an existing route.

## Run locally

```bash
node build.mjs      # src/ + data/ -> dist/
node preview.mjs    # http://127.0.0.1:4173/
```

Open `http://127.0.0.1:4173/` (not the `file://` path: the service worker and geolocation need `localhost` or HTTPS).
No login, no API key and no build step beyond `node build.mjs`; there are no npm dependencies.

## What works in this build

- **Map**: MapLibre GL JS with the OpenFreeMap `bright` / `liberty` vector styles, brand pins, place popups, filters, saved scenes, and a walked route line drawn from real routing geometry.
- **Walking routes**: real foot-profile times and distances from OpenStreetMap routing (FOSSGIS `routed-foot`). When the service is unreachable the panel falls back to a clearly labelled demo estimate.
- **Search**: featured places and their aliases first, then OpenStreetMap Nominatim (top 5 results, shown as a pick list) with Photon as a fallback. Results are cached on the device for 7 days.
- **Languages**: 17 interface and speech-recognition locales; the map also tries translated `name:*` labels.
- **Offline**: the app shell, MapLibre, Lucide, icons and data are precached; map tiles, style, glyphs and Wikimedia photos that were viewed once are cached opportunistically (capped at 400 entries). Offline the app still opens, lists places, shows their details and saved scenes.
- **Narration**: if `<place-id>.mp3` exists in `src/audio/`, the detail screen plays the real recording and follows its duration. Otherwise the play button shows labelled demo progress only.

## Narration (ElevenLabs)

The ElevenLabs key stays in your shell, never in the repository or the page:

```bash
ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=... node scripts/generate-audio.mjs
node build.mjs
```

- The script narrates each place's `narration` (or `voiceCaption`) text and writes `src/audio/<place-id>.mp3`.
- `build.mjs` copies the MP3s to `dist/audio/` and adds `audioUrl` to the matching place, so the player only tries a file that exists.
- Generated MP3s are ordinary static assets and should be committed if the deployment is built from this repository.
- `--place=<id>` regenerates one place and `--force` overwrites existing files.

## Data and prices

`src/data/places.json` holds the verified visitor information. Each entry carries the official `source`, and `source.verifiedAt` is the date it was last checked:

- N Seoul Tower: hours and admission fees re-checked on the official site (2026-12-03) — observatory ₩29,000 adult / ₩23,000 child-senior, 10:00–22:30 weekdays, 10:00–23:00 weekends; Namsan Ormi elevator free, suspended Mondays 09:00–14:00.
- Bukchon Hanok Village: Seoul Metropolitan Government notice re-checked (2026-12-03) — visits 10:00–17:00, red zone 17:00–10:00, ₩100,000 fine, Sunday alley rest day.
- Cheonggyecheon Stream and Seoullo 7017 still carry the 2026-11-21 check.

Map, search and routing are public community services with fair-use policies; review quotas before scaling traffic.

## Third-party assets

- `src/vendor/maplibre-gl.js`, `maplibre-gl.css` — MapLibre GL JS 5.15.0, BSD-3-Clause (`maplibre-gl.LICENSE.txt`).
- `src/vendor/lucide.min.js` — Lucide 0.468.0, ISC (`lucide.LICENSE.txt`).
- Basemap © OpenFreeMap / OpenStreetMap contributors; photos from Wikimedia Commons under the licences shown in each place.

## Deploy

The build output is plain static files in `dist/`. Per `MAP_UPGRADE.md`, the existing Cloudflare Worker Git integration points at `AGAIN_PWA_branded (1)/new-chat/outputs/again-prototype`, so deploying this folder means either syncing it there or changing the Worker's root directory.
