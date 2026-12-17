/**
 * Recréer la voix personnalisée Tunisienne (Darja Tounsia) sur un autre compte Gemini API.
 * Usage : node create_tunisian_voice.mjs
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'voice_config.json'), 'utf8'));

function loadApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const envPath = path.join(process.env.USERPROFILE || process.env.HOME || '', '.env');
  if (fs.existsSync(envPath)) {
    const m = fs.readFileSync(envPath, 'utf8').match(/^\s*GEMINI_API_KEY\s*=\s*(.+?)\s*$/m);
    if (m) return m[1].replace(/^['"]|['"]$/g, '').trim();
  }
  throw new Error('GEMINI_API_KEY introuvable.');
}

const apiKey = loadApiKey();
const res = await fetch(config.tts_api.voices_endpoint, {
  method: 'POST',
  headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
  body: JSON.stringify(config.voice.voice_design_payload),
});

const txt = await res.text();
if (!res.ok) throw new Error(`HTTP ${res.status}: ${txt.slice(0, 400)}`);

const json = JSON.parse(txt);
const voiceId = json.id || json.name;
console.log('NOUVELLE VOIX CRÉÉE :', voiceId);
if (json.sample_audio?.data) {
  const previewPath = path.join(__dirname, 'nouvelle_voix_apercu.wav');
  fs.writeFileSync(previewPath, Buffer.from(json.sample_audio.data, 'base64'));
  console.log('Aperçu sauvegardé :', previewPath);
}
console.log('\nCopiez cet ID dans voice_config.json -> voice.custom_voice_id pour l\'utiliser partout.');
