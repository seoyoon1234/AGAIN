# Narration audio

Drop `<place-id>.mp3` files here (for example `n-seoul-tower.mp3`) and run `node build.mjs`.
The build adds `audioUrl` for each place that has a file, so the player uses the real recording
instead of the demo progress bar. Generate them with `scripts/generate-audio.mjs` (needs an
ElevenLabs API key in the environment; no key is ever shipped to the browser).
