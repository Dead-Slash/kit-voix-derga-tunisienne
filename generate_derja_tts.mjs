/**
 * Générateur TTS Darja Tunisienne — NuvaGest (Gemini 3.8 Flash TTS)
 * Zéro dépendance npm (Node.js 18+ requis).
 *
 * Exemples :
 *   1) Unitaire :
 *      node generate_derja_tts.mjs --text "مَرْحْبَا بِيكْ فِي NuvaGest!" --out "bonjour.wav" --preset walkthrough_calm
 *
 *   2) Par lot JSON :
 *      node generate_derja_tts.mjs --batch ".\scripts\demo_complete_15_clips.json" --outdir ".\sortie_audio"
 *
 * La clé GEMINI_API_KEY est lue dans process.env.GEMINI_API_KEY, puis .env local, puis %USERPROFILE%\.env.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const config = JSON.parse(fs.readFileSync(path.join(__dirname, 'voice_config.json'), 'utf8'));

function loadApiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const candidates = [
    path.join(process.cwd(), '.env'),
    path.join(__dirname, '.env'),
    path.join(process.env.USERPROFILE || process.env.HOME || '', '.env'),
  ];
  for (const envPath of candidates) {
    if (envPath && fs.existsSync(envPath)) {
      const m = fs.readFileSync(envPath, 'utf8').match(/^\s*GEMINI_API_KEY\s*=\s*(.+?)\s*$/m);
      if (m) return m[1].replace(/^['"]|['"]$/g, '').trim();
    }
  }
  throw new Error('GEMINI_API_KEY introuvable. Définissez GEMINI_API_KEY dans vos variables d\'environnement ou dans ~/.env.');
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) {
      const key = argv[i].slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : 'true';
      args[key] = val;
    }
  }
  return args;
}

function wavDuration(buf) {
  if (buf.length < 44 || buf.subarray(0, 4).toString('ascii') !== 'RIFF') return 0;
  const byteRate = buf.readUInt32LE(28);
  let off = 12;
  while (off < buf.length - 8) {
    const id = buf.subarray(off, off + 4).toString('ascii');
    const sz = buf.readUInt32LE(off + 4);
    if (id === 'data') return +(sz / byteRate).toFixed(3);
    off += 8 + sz;
  }
  return +((buf.length - 44) / byteRate).toFixed(3);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function synthesizeOne({ apiKey, voice, text, style, outPath, attempt = 1 }) {
  const res = await fetch(config.tts_api.endpoint, {
    method: 'POST',
    headers: { 'x-goog-api-key': apiKey, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: config.tts_api.model,
      input: [{
        type: 'user_input',
        content: [{
          type: 'text',
          text,
          annotations: [{ type: 'speech_metadata', style }],
        }],
      }],
      response_format: { type: 'audio' },
      generation_config: { speech_config: [{ voice }] },
    }),
  });

  if (res.status === 429 && attempt <= 3) {
    console.warn(`[429 Rate Limit] Pause 65s avant nouvel essai (${attempt}/3) pour ${path.basename(outPath)}...`);
    await sleep(65000);
    return synthesizeOne({ apiKey, voice, text, style, outPath, attempt: attempt + 1 });
  }

  if (!res.ok) {
    throw new Error(`${path.basename(outPath)}: HTTP ${res.status} — ${(await res.text()).slice(0, 300)}`);
  }

  const json = await res.json();
  let b64 = null;
  const walk = (node) => {
    if (!node || typeof node !== 'object' || b64) return;
    if (node.type === 'audio' && typeof node.data === 'string') {
      b64 = node.data;
      return;
    }
    for (const v of Object.values(node)) walk(v);
  };
  walk(json);
  if (!b64) throw new Error(`${path.basename(outPath)}: aucune donnée audio retournée par l'API.`);

  const buf = Buffer.from(b64, 'base64');
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, buf);
  const dur = wavDuration(buf);
  console.log(`OK  ${path.basename(outPath).padEnd(36)} | ${dur.toFixed(2)}s | ${buf.length} bytes`);
  return { outPath, duration: dur, bytes: buf.length };
}

const args = parseArgs(process.argv.slice(2));
const apiKey = loadApiKey();
const voice = args.voice || config.voice.custom_voice_id;

if (args.batch) {
  const raw = JSON.parse(fs.readFileSync(args.batch, 'utf8'));
  const segments = Array.isArray(raw) ? raw : raw.segments;
  const outDir = args.outdir || path.join(__dirname, 'sortie_audio');
  fs.mkdirSync(outDir, { recursive: true });

  const batchSize = config.tts_api.recommended_batch_size || 5;
  console.log(`Génération par lot : ${segments.length} clip(s) avec la voix ${voice}...`);
  for (let i = 0; i < segments.length; i += batchSize) {
    const slice = segments.slice(i, i + batchSize);
    await Promise.all(
      slice.map((seg) =>
        synthesizeOne({
          apiKey,
          voice: seg.voice || voice,
          text: seg.text,
          style: seg.style || config.style_presets[seg.preset || 'walkthrough_calm'],
          outPath: path.join(outDir, seg.name),
        })
      )
    );
    if (i + batchSize < segments.length) {
      const waitSec = config.tts_api.batch_cooldown_seconds || 65;
      console.log(`Pause anti-quota Tier 1 (${waitSec}s) avant le lot suivant...`);
      await sleep(waitSec * 1000);
    }
  }
  console.log(`\nTerminé ! Fichiers enregistrés dans : ${path.resolve(outDir)}`);
} else if (args.text) {
  const preset = args.preset || 'walkthrough_calm';
  const style = args.style || config.style_presets[preset] || config.style_presets.walkthrough_calm;
  const outPath = args.out || path.join(__dirname, 'sortie_derja.wav');
  await synthesizeOne({ apiKey, voice, text: args.text, style, outPath });
} else {
  console.log(`Usage :
  Unitaire : node generate_derja_tts.mjs --text "..." --out "clip.wav" [--preset walkthrough_calm] [--style "..."] [--voice voice_0tungh3f255h]
  Par lot  : node generate_derja_tts.mjs --batch ".\\scripts\\demo_complete_15_clips.json" --outdir ".\\sortie_audio"

Presets disponibles : ${Object.keys(config.style_presets).join(', ')}`);
}
