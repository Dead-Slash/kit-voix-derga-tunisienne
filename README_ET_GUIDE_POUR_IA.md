# Kit Voix & Langue — Darja Tunisienne (الدارجة التونسية) · NuvaGest

Ce dossier contient **toute la configuration, les règles phonétiques validées, les scripts réutilisables et les audios de référence** utilisés pour générer les voix off professionnelles en **pure دارجة تونسية** des vidéos **NuvaGest** (publicité 103 s et démo complète chapitrée 3 min 55 s).

> **Pour une autre IA (Claude, ChatGPT, Gemini, Cursor, Antigravity, etc.) :**
> Lis ce fichier + `voice_config.json`, puis utilise **strictement** le même modèle (`gemini-3.8-flash-tts`), le même endpoint (`POST /v1beta/interactions`), la même voix (`voice_0tungh3f255h`) et les règles phonétiques ci-dessous. Ne change jamais l'orthographe des termes techniques listés dans le lexique validé.

---

## 1. Configuration Technique Exacte

| Paramètre | Valeur exacte |
|---|---|
| **Fournisseur** | Google Gemini API (v1beta Interactions API) |
| **Endpoint TTS** | `POST https://generativelanguage.googleapis.com/v1beta/interactions` |
| **Modèle TTS** | `gemini-3.8-flash-tts` |
| **Voix personnalisée (Tunis)** | `voice_0tungh3f255h` *(créée sur ce compte Gemini via `POST /v1beta/voices`)* |
| **Voix stock de secours** | `ar-001-commercial-3` *(si utilisée sur un autre compte avant recréation)* |
| **Clé API** | Variable d'environnement `GEMINI_API_KEY` (lue automatiquement depuis `C:\Users\slash\.env` — **ne jamais coder la clé en dur**) |
| **Format audio retourné** | WAV PCM 16-bit mono 24 kHz (encodé en base64 dans la réponse JSON) |
| **Limite API (Tier 1)** | **10 requêtes / minute maximum** → grouper par lots de 5–6 clips ou espacer de 65 s |

### Requête JSON minimale (`POST /v1beta/interactions`)
```json
{
  "model": "gemini-3.8-flash-tts",
  "input": [
    {
      "type": "user_input",
      "content": [
        {
          "type": "text",
          "text": "مَرْحْبَا بِيكْ فِي تَقْدِيمْ NuvaGest الكَامِلْ!",
          "annotations": [
            {
              "type": "speech_metadata",
              "style": "Calm, clear, unhurried software walkthrough narrator in authentic Tunis Derja. Pronounce \"NuvaGest\" cleanly in natural French."
            }
          ]
        }
      ]
    }
  ],
  "response_format": { "type": "audio" },
  "generation_config": {
    "speech_config": [{ "voice": "voice_0tungh3f255h" }]
  }
}
```

### Prompt de création de la voix (`POST /v1beta/voices`)
Si vous changez un jour de compte/clé API Gemini, lancez simplement `node create_tunisian_voice.mjs` pour recréer exactement le même profil vocal :
- `model`: `"gemini-3.8-flash-tts"`
- `type`: `"prompted"`
- `gender`: `"male"`
- `language_code`: `"ar-001"`
- `prompted.input`:
  > *"A charismatic Tunisian male commercial voice actor in his 30s from Tunis, speaking authentic Tunisian Arabic dialect (Derja Tounsia) with natural crisp French business loanwords, warm baritone timbre, and upbeat broadcast clarity."*

---

## 2. Règles d'Or de la Darja Tunisienne & Prononciation (Zéro Faute)

### A. Vocabulaire & Diacritiques (التشكيل)
1. **Toujours vocaliser (Tashkil / التشكيل) l'arabe tunisien** : cela empêche le modèle de basculer en arabe littéraire (Fusha) ou en dialecte moyen-oriental.
2. **Utiliser de vrais mots tunisiens**, jamais du Fusha :
   - `فَاتُورَاتْ` *(jamais `فواتير`)*
   - `تْجِيبْلِكْ` *(jamais `جابتلك` ou `تجلب لك`)*
   - `بَاشْ تْتَبَّعْ` *(jamais `لتتبع`)*
   - `بَرْشَا` *(jamais `كثير من`)*
   - `وِإنْتِي مِرْتَاحْ` / `قْبَلْ مَا تُوفَا السَّلْعَة` / `فِي كْلِيكْ وَحْدَة` / `بْلَا تَعْقِيدْ` / `بْلَا حَتَّى غَلْطَة`
3. **Rythme & Pauses :**
   - Pour une **démo produit**, utiliser **toujours** un style posé : `Calm, clear, unhurried, moderate-paced software walkthrough narrator in authentic Tunis Derja — never rushed`.
   - **Éviter le mot `"Fast"`** dans `style` pour les démos (cela accélère trop le débit).
   - Insérer `<short pause>` entre deux blocs d'idées importantes ou avant le slogan final pour une respiration naturelle.

### B. Lexique Phonétique Validé (Termes Français / Techniques)
Ces règles ont toutes été testées et validées à l'oreille :

| Mot / Notion | À ÉVITER (erreur de prononciation) | À ÉCRIRE EXACTEMENT DANS `text` | Consigne obligatoire dans `style` |
|---|---|---|---|
| **Caisse POS** | `كاس الـ POS` / `لِـ la caisse` (fusionne en *el-kess* ou « verre ») | `لِقِسِمْ la caisse POS` · `تَبْقَى la caisse تِخْدِمْ` · `فِي la caisse` | `Pronounce "la caisse" clearly with BOTH French words (/la kɛs/, open French è like in "laisse") and "POS" cleanly in French.` |
| **Fournisseurs** | `الفورنيسورات` / `الفورنيسور` | `les fournisseurs` · `الـ fournisseur` | `Pronounce "les fournisseurs" and "fournisseur" cleanly in natural French.` |
| **Chèques & Kémbyélét** | `les traites` · `الكُمْبِيَالَاتْ` (damma = *kombyalat*) | `les chèques وِالكَمْبِيَالَاتْ` *(fatha sur le كَمْ)* | `Pronounce "les chèques" in crisp French, and pronounce "الكَمْبِيَالَاتْ" in authentic Tunis Derja as "el-kémbyélét" (front vowel kém, NOT kom).` |
| **En retard** | sans guidage (syllabes mangées) | `الكْلِيُونَاتْ اللِّي en retard` | `Pronounce "en retard" (/ɑ̃ ʁə.taʁ/) very clearly in natural French, articulating both syllables.` |
| **Plateforme TEJ** | `TEJ` (épelé T-E-J) · `ملفات Tège` isolé après arabe (risque de glitch) | `les fichiers XML Tège` *(contexte lexical français juste avant `Tège` !)* | `Pronounce "les fichiers XML Tège" with "Tège" as one French syllable /tɛʒ/ rhyming with "neige".` |
| **Messagerie / Chat** | `chat` (lu « chat » animal) / `شات` | `messagerie interne وْ les tickets` | `Pronounce "messagerie interne" and "les tickets" cleanly in natural French.` |
| **Devis / WhatsApp / Portail** | `الواتساب والإيمايل` | `les devis` · `WhatsApp وِالـ email` · `un portail client` · `devis en ligne` | `Pronounce "les devis", "WhatsApp", "email", "un portail client", "PDF", and "devis en ligne" cleanly in natural French.` |
| **Termes métier stables** | translittération arabe | `NuvaGest`, `Tableau de bord`, `Mode Clair`, `Mode Sombre`, `Stock`, `Transferts`, `Inventaire`, `Assistant IA`, `clients Pro`, `Fidélité`, `Relevé`, `rapprochement`, `TVA`, `Équipe`, `Web`, `PC` | Mentionner les mots français présents dans la phrase dans `style`. |

---

## 3. Mixage Audio Studio Recommandé (Montage Vidéo)

Réglages exacts utilisés sur les vidéos finales NuvaGest :
- **Piste Voix off :** Gain `+2.4 dB`, fade-in `2 frames` (~0,07 s), fade-out `3 frames` (~0,10 s)
- **EQ Voix (`voice_eq`) :** Coupe-bas / `reduce_rumble: 55%`, clarté / `clarity: 32%`, chaleur / `warmth: 10%`
- **Piste Musique :** Gain de base `-5.0 dB` + **Auto-ducking** `-11.5 dB` sous la voix (`attack: 7 frames`, `release: 14 frames`)
- **Normalisation finale export :** `-14 LUFS` (standard YouTube / Facebook / Web)

---

## 4. Utilisation Rapide (Node.js 18+ requis, 0 dépendance npm)

### Générer une seule phrase
```powershell
node generate_derja_tts.mjs --text "مَرْحْبَا بِيكْ فِي NuvaGest، تَسْيِيرْ شَرْكْتِكْ بِبَسَاطَة." --out "test.wav" --preset walkthrough_calm
```

### Générer tout un script JSON en lot (avec gestion auto du rate-limit)
```powershell
node generate_derja_tts.mjs --batch ".\scripts\demo_complete_15_clips.json" --outdir ".\sortie_audio"
```

### Recréer la voix sur un nouveau compte Gemini
```powershell
node create_tunisian_voice.mjs
```

---

## 5. Contenu de ce dossier

- `README_ET_GUIDE_POUR_IA.md` — Ce guide complet (pour vous et pour toute autre IA).
- `voice_config.json` — Configuration structurée JSON (modèle, ID voix, presets de style, dictionnaire phonétique, mixage).
- `generate_derja_tts.mjs` — Script Node.js prêt à l'emploi (unitaire ou par lot JSON, anti-429 intégré).
- `create_tunisian_voice.mjs` — Script pour recréer la voix tunisienne personnalisée si besoin.
- `scripts/demo_complete_15_clips.json` — Les 15 textes + styles validés de la démo complète (`3 min 55 s`).
- `scripts/pub_nuvagest_8_clips.json` — Les 8 textes + styles validés de la publicité (`103,5 s`).
- `audio_references/` — Les 15 fichiers `.wav` finaux validés de la démo + l'aperçu d'origine de la voix `voice_0tungh3f255h`.
