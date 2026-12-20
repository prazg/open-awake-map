# Contributing Regional Languages & Cultural Stimulus Packs

OpenAwakeMap is designed so neurosurgery, speech-language pathology, and global neuro-oncology teams can contribute new languages and culturally adapted visual objects via lightweight GitHub Pull Requests—with **zero build tooling**.

## 1. Adding a New Language (e.g., Quechua, Tibetan, Mongolian, Wolof, Maithili)

OpenAwakeMap currently ships with **52 languages** (26 base South Asian/Himalayan/LMIC languages in `js/stimuli.js` + 26 global standard languages in `js/languages-standard.js`). Every language must provide **100% coverage** across all **24 objects**, **8 DuLIP actions**, and **7 facial emotions** (verified automatically by `node --test tests/test_modules.mjs`).

To add a new language cleanly:

1. Add language metadata to `STANDARD_LANGUAGES` in `js/languages-standard.js` (including `group`, `name`, `native`, `region`, `carrier`, and optional `rtl: true` or `dialectReview: true`):
   ```js
   qu: {
     code: 'qu',
     group: 'europe_americas',
     name: 'Quechua',
     native: 'Runasimi',
     region: 'Andes (Peru / Bolivia / Ecuador)',
     carrier: 'Kayqa ... (Kay-qa ...)',
     dialectReview: true
   }
   ```
2. Add the matching `objects` (24 items), `actions` (8 DuLIP verbs), and `emotions` (7 Ekman emotions: `emo_happy`, `emo_sad`, `emo_angry`, `emo_fear`, `emo_surprised`, `emo_disgust`, `emo_calm`) entry in `STANDARD_LEXICONS` in `js/languages-standard.js`.
   > **Tip:** Include a plain Latin phonetic guide so bilingual or visiting examiners can verify oral answers even if they do not read the local script. You can also edit words pre-operatively in Tab 1 (`✎`) and click **⬇ Dialect Pack JSON** to export overrides.

## 2. Adding a Culturally Adapted Visual Stimulus

When designing new illustrations for low-resource operating rooms:
- Use an inline `<svg viewBox="0 0 240 240">` with **thick dark outlines (`stroke="#111827"`, width `6–8`)** and flat high-contrast fills (avoid `<linearGradient>` IDs that can collide across tabs).
- Avoid fine textures, text inside the drawing, or culturally ambiguous silhouettes.
- Test readability on a tablet from **50 cm away in dim lighting**.
- Keep each SVG under **2 KB** so the entire PWA stays fast over 3G/4G connections.
- **Third-Party Licensing:** Never commit restricted/non-redistribution databases (e.g., KDEF/AKDEF). Only verified open-license assets (BSD / MIT / CC BY 4.0) with attribution in `THIRD_PARTY_LICENSES.md` may be bundled.

## 3. Clinical Review & Verification Checklist for PRs
- [ ] All objects are unambiguous everyday items in the target region (≥90% healthy adult baseline naming agreement).
- [ ] No text appears inside the SVG artwork itself (maintains literacy-free patient viewing).
- [ ] Phonetic guide verified by a native speaker.
- [ ] `CACHE_NAME` version bumped in `sw.js` when adding new files.
- [ ] Both `python tests/verify_open_awake_map.py` and `node --test tests/test_modules.mjs` pass 100%.
