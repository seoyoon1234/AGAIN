#!/usr/bin/env node
/**
 * Generates the "Hidden Frame Voice" narrations for AGAIN with ElevenLabs.
 *
 * The API key is read from the environment and used only by this local script.
 * It is never written into the repository or into any client-side file, so the
 * browser never sees it. Generated MP3 files are ordinary static assets and can
 * be committed for deployment.
 *
 * Usage:
 *   ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=... node scripts/generate-audio.mjs
 *   ELEVENLABS_API_KEY=... node scripts/generate-audio.mjs --place=n-seoul-tower --force
 *
 * Environment:
 *   ELEVENLABS_API_KEY    required, from https://elevenlabs.io/app/settings/api-keys
 *   ELEVENLABS_VOICE_ID   optional, defaults to the public "Rachel" voice
 *   ELEVENLABS_MODEL_ID   optional, defaults to eleven_multilingual_v2
 *
 * Output:
 *   src/audio/<place-id>.mp3  ->  build.mjs copies these to dist/audio/ and adds
 *   the audioUrl to places.json at build time, so the player only tries a real
 *   file when one exists.
 */
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = new URL('../', import.meta.url);
const placesPath = new URL('src/data/places.json', root);
const audioDir = new URL('src/audio/', root);
const apiKey = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM';
const modelId = process.env.ELEVENLABS_MODEL_ID || 'eleven_multilingual_v2';
const args = process.argv.slice(2);
const force = args.includes('--force');
const only = args.find(arg => arg.startsWith('--place='))?.split('=')[1];

if (!apiKey) {
  console.error('ELEVENLABS_API_KEY is not set.\n' +
    'Generate a key at https://elevenlabs.io/app/settings/api-keys, then run:\n' +
    '  ELEVENLABS_API_KEY=... node scripts/generate-audio.mjs\n' +
    'No key is stored in this repository and none is needed for the rest of the app.');
  process.exit(1);
}

const places = JSON.parse(await readFile(placesPath, 'utf8'));
const targets = places.filter(place => !only || place.id === only);
if (!targets.length) {
  console.error(`No place matched ${only ? '--place=' + only : 'the places file'}.`);
  process.exit(1);
}

await mkdir(audioDir, { recursive: true });
let generated = 0, skipped = 0, failed = 0;

for (const place of targets) {
  const target = new URL(place.id + '.mp3', audioDir);
  if (!force) {
    try {
      await access(target);
      console.log(`skip  ${place.id} (exists, use --force to regenerate)`);
      skipped += 1;
      continue;
    } catch {}
  }
  const text = place.narration || place.voiceCaption;
  if (!text) {
    console.warn(`warn  ${place.id} has no narration text`);
    continue;
  }
  const response = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(voiceId) + '?output_format=mp3_44100_128', {
    method: 'POST',
    headers: { 'xi-api-key': apiKey, 'content-type': 'application/json', accept: 'audio/mpeg' },
    body: JSON.stringify({
      text,
      model_id: modelId,
      voice_settings: { stability: 0.45, similarity_boost: 0.75, style: 0.2, use_speaker_boost: true }
    })
  });
  if (!response.ok) {
    failed += 1;
    const detail = await response.text().catch(() => '');
    console.error(`fail  ${place.id}: HTTP ${response.status} ${detail.slice(0, 300)}`);
    continue;
  }
  const audio = Buffer.from(await response.arrayBuffer());
  await writeFile(target, audio);
  generated += 1;
  console.log(`write ${place.id}.mp3 (${Math.round(audio.length / 1024)} KB)`);
}

console.log(`\nDone. Generated ${generated}, skipped ${skipped}, failed ${failed}.`);
console.log('Run `node build.mjs` and the player uses these narrations automatically.');
if (failed) process.exit(1);
