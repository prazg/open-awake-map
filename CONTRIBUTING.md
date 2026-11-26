# Contributing Regional Languages & Cultural Stimulus Packs

OpenAwakeMap is designed so neurosurgery, speech-language pathology, and global neuro-oncology teams can contribute new languages and culturally adapted visual objects via lightweight GitHub Pull Requests—with **zero build tooling**.

## 1. Adding a New Language (e.g., Amharic, Hausa, Tagalog, Quechua, Tamil, Burmese)

Edit `js/stimuli.js`:

1. Add your language metadata to `LANGUAGES`:
   ```js
   am: {
     code: 'am',
     name: 'Amharic',
     native: 'አማርኛ',
     region: 'East Africa',
     carrier: 'ይህ ... ነው (Yih ... new)'
   }
   ```
2. Add the translation and Latin phonetic pronunciation guide for each object in `STIMULUS_ITEMS`:
   ```js
   am: { text: 'ድስት', phonetic: 'dist' }
   ```
   > **Tip:** Include a plain Latin phonetic guide so bilingual or visiting examiners can verify oral answers even if they do not read the local script.

## 2. Adding a Culturally Adapted Visual Stimulus

When designing new illustrations for low-resource operating rooms:
- Use an inline `<svg viewBox="0 0 240 240">` with **thick dark outlines (`stroke="#111827"`, width `6–8`)** and high-contrast fills.
- Avoid fine textures, text inside the drawing, or culturally ambiguous silhouettes.
- Test readability on a tablet from **50 cm away in dim lighting**.
- Keep each SVG under **2 KB** so the entire PWA stays fast over 3G/4G connections.

## 3. Clinical Review Checklist for PRs
- [ ] All objects are unambiguous everyday items in the target region (≥90% healthy adult baseline naming agreement).
- [ ] No text appears inside the SVG artwork itself (maintains literacy-free patient viewing).
- [ ] Phonetic guide verified by a native speaker.
- [ ] `CACHE_NAME` version bumped in `sw.js` when adding new files.
