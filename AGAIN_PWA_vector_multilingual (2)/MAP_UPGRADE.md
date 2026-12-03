# AGAIN map upgrade

- Replaced Leaflet raster tiles with MapLibre GL JS and OpenFreeMap Bright vector basemap.
- MapLibre GL JS 5.15.0 and Lucide 0.468.0 are now bundled in `src/vendor/` and loaded from `/vendor/`, so the interface no longer depends on a CDN. The service worker precaches them with the app shell.
- Map labels try the chosen app language, then English, then native names, where source data supports it. Some roads/places may not have translations.
- Brand pins show AGAIN imagery instead of A/B letters.
- Layer button toggles Bright/Liberty themes; the active style is tracked in state rather than guessed from the sprite URL.
- Current location, external place search, filtering and favorite map pins adapted to MapLibre. Pressing the location button also makes walking times start from the user's position for the session (not stored).
- Walking routes use the OpenStreetMap foot profile (`routing.openstreetmap.de/routed-foot`), so times and distances are real walks, and the route geometry is drawn and fitted on the map. The old `router.project-osrm.org` demo host was not usable for this: it answers the foot profile with car times.
- Vector maps, tiles, external search and routing require connectivity; the app shell, place data, photos and previously viewed tiles remain available offline (`again-media-v1` cache, 400 entries, oldest trimmed).
- Keep required OpenFreeMap/OSM/FOSSGIS attribution.
- No API keys required for this prototype. Review OpenFreeMap, Nominatim, Photon and FOSSGIS routing usage policies before scaling traffic.

## GitHub deployment update

Existing Cloudflare Worker Git integration already points to `AGAIN_PWA_branded (1)/new-chat/outputs/again-prototype` on GitHub. To avoid changing root directory now, replace the files inside that directory with contents of this folder. After GitHub Push, Cloudflare should rebuild on the same URL. For long-term maintainability, move the app to repository root in a separate change and update Cloudflare root configuration.
