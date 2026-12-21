# OpenAwakeMap

**Offline-first, multilingual DuLIP & cognitive awake craniotomy cortical mapping and spatial biopsy logging PWA for neurosurgery.**

> **Live App:** [https://prazg.github.io/open-awake-map/](https://prazg.github.io/open-awake-map/) · **Observatory Hub:** [https://prazg.github.io/#neuro-suite](https://prazg.github.io/#neuro-suite) · **Clinical Feedback:** [Multidisciplinary Questionnaire (Google Forms)](https://docs.google.com/forms/d/e/1FAIpQLSedG4C89D1ErZAcBf5tg2Ku62uW9WUo5pNRm5G1bLNEHcBmkA/viewform)

OpenAwakeMap turns any standard tablet or laptop into an operating-room cortical stimulation console—**with zero servers, zero recurring hosting cost, zero external CDNs, and zero Protected Health Information (PHI) ever leaving the device**.

---

## Expanded Global & Regional Multilingual Remit (52 Languages)

Designed for **worldwide awake craniotomy centers** as well as deep regional coverage across **Nepal, India, Pakistan, Sri Lanka, Bangladesh, Africa, East/Southeast Asia, Europe, and Latin America** (`2,028` verified object, DuLIP action/verb, and 7-emotion facial labels):

* **Europe & Americas — Standard & DuLIP Languages (16):** `English`, `Dutch (Nederlands — DuLIP origin)`, `German`, `French`, `Spanish`, `Portuguese`, `Italian`, `Russian`, `Polish`, `Ukrainian`, `Turkish`, `Romanian`, `Greek`, `Swedish`, `Czech`, `Hungarian`
* **Nepal & Himalayan Languages (6):** `Nepali (नेपाली)`, `Newari / Nepal Bhasa (नेपाल भाषा)`, `Gurung / Tamu Kyi (तमु क्यी)`, `Sherpa (शर्वा / ཤར་པ)`, `Limbu / Yakthung (याक्थुङ पान)`, `Rai / Bantawa Kiranti (बान्तावा राई)`
* **India (8 + Bangla/Urdu/Nepali):** `Hindi (हिन्दी)`, `Punjabi (ਪੰਜਾਬੀ / پنجابی)`, `Marathi (मराठी)`, `Gujarati (ગુજરાતી)`, `Tamil (தமிழ்)`, `Telugu (తెలుగు)`, `Kannada (ಕನ್ನಡ)`, `Malayalam (മലയാളം)`
* **Pakistan, Sri Lanka & Bangladesh (5 + Punjabi/Tamil):** `Bangla / Bengali (বাংলা)`, `Urdu (اردو)`, `Sinhala (සිංහල)`, `Pashto (پښتو)`, `Sindhi (سنڌي)`
* **East & Southeast Asia (9):** `Mandarin Chinese (中文)`, `Cantonese (粵語)`, `Japanese (日本語)`, `Korean (한국어)`, `Vietnamese (Tiếng Việt)`, `Thai (ภาษาไทย)`, `Indonesian / Malay (Bahasa Indonesia / Melayu)`, `Filipino / Tagalog`, `Burmese (မြန်မာဘာသာ)`
* **Middle East & Africa (8):** `Arabic (العربية)`, `Persian / Farsi / Dari (فارسی)`, `Hebrew (עברית)`, `Swahili (Kiswahili)`, `Amharic (አማርኛ)`, `Hausa`, `Yoruba (Yorùbá)`, `Zulu (isiZulu)`

> **RTL & Pre-Op Dialect Support:** Right-to-left scripts (`Arabic`, `Urdu`, `Pashto`, `Sindhi`, `Persian`, `Hebrew`) render with automatic `dir="rtl"` alignment. For indigenous/regional languages with valley or district dialect variation, every baseline card includes an inline **✎ Edit Word** control to confirm exact local pronunciation with the patient/family pre-operatively, plus 1-click **Export Dialect Pack JSON** for community PRs.

---

## Clinical Modules (DuLIP + Cognitive Awake Assessment)

### 1. DuLIP-Aligned Language & Motor Suite
Aligned with the **Dutch Linguistic Intraoperative Protocol (DuLIP — De Witte et al., 2015, PMID 25526520)** across semantics, phonology, and syntax:
* **Object / Picture Naming:** 24 literacy-free everyday items across 52 languages — featuring **20 verified open-access standardized drawings** from **MULTIMAP** (BCBL, BSD-3-Clause) and **MultiPic** (Duñabeitia et al., CC BY 4.0) with a live **`Standardized ↔ High-Contrast Vector`** toggle, retaining high-contrast vector SVGs for regional LMIC items without standardized equivalents (`jerrycan`, `mango`, `mortar`, `lantern`) and supporting pre-op baseline exclusion.
* **Bilingual Code-Switching (`L1 ↔ L2`):** Alternating colored frame + pitch-distinct start tones to identify language-specific vs. shared hubs.
* **DuLIP Action / Verb Naming & Syntactic Completion:** 8 action stimuli (including verified **MULTIMAP** verb drawings for *Drinking*, *Eating*, and *Cutting*) with verb/sentence completion cues (`Left IFG / Broca / Fronto-striatal`).
* **DuLIP Semantic Association (`IFOF`):** 10 literacy-free visual semantic triplets probing the ventral stream.
* **DuLIP Phonological Repetition:** Structured syllable, pseudoword, and minimal-pair auditory repetition prompts (`STG / SMG / Arcuate / SLF III`).
* **Motor + Language Dual-Tasking:** Pulsing hand-clench metronome paired with naming (`SMA / CST / SLF`).

### 2. Non-Language Cognitive Awake Assessment Suite
* **Interactive Visuospatial Line Bisection (`Right Parietal / SLF II`):** Touch/click directly on variable-offset horizontal lines; computes real-time signed `% deviation` (`> +10%` rightward flags Left Hemispatial Neglect).
* **Social Cognition / Facial Emotion Recognition (`Right AF / Right IFOF / Anterior Insula`):** All 7 Ekman basic emotions (*Happy, Sad, Angry, Afraid, Surprised, Disgusted, Neutral*) across 52 languages with high-contrast fallback vector SVGs **plus a zero-redistribution local Bring-Your-Own (BYO) KDEF / AKDEF importer** (accepts your licensed `KDEF_and_AKDEF.zip` or extracted folder directly into browser IndexedDB with multi-actor rotation, AKDEF averaged preset, exact KDEF ID trial logging, and an optional `.gitignore`d local helper `scripts/prepare_local_kdef.py`).
* **Executive Function & Inhibition (`DLPFC / ACC / FAT`):** Literacy-free **Arrow Flanker & Go/No-Go** inhibition trials (`→ → ← → →` and red stop octagon).
* **Working Memory & Calculation (`Angular Gyrus / Frontoparietal`):** Mental arithmetic and backward digit-span trials.

### 3. OR Safety, Cortical Tagging & Spatial Biopsy-to-Pathology Bridge
* **4.0-Second Penfield 60 Hz Metronome (Offline Web Audio API)** with 1s/2s/3s ticks, 4.0s STOP double-tone, and an **⚡ Afterdischarge / Seizure** stopwatch + iced-saline prompt.
* **10 One-Tap Outcome Buttons (`Keys 1–9, 0`)** + automatic **2-of-3 rule (`★ CONFIRMED ELOQUENT`)**.
* **Interactive Dual-Mode Cortical Map (FreeSurfer Desikan-Killiany Lateral + Medial & Gyral Schematic) + Spatial Biopsy Vial Logger:** Live toggle between **FreeSurfer DK (`aparc`) Parcellation** (`Lateral`, `Medial`, or `Lat + Med` from MIT-licensed `ggseg` `fsaverage` polygons), the simplified **Schematic**, or **Side-by-Side** view — with auto-logged FreeSurfer ROI names (`lh-parsopercularis`, `lh-superiorfrontal`, `rh-supramarginal`, etc.), touch-safe **🔍 Inspect ROI** mode, mid-case wrong-side hemisphere-switch protection, and **Unbuffered Formalin DNA QC warning** for downstream WHO CNS5 / AOSNP-ADAPTR neuropathology and Nanopore methylation.
* **Surgeon OR Voice-Command Dictation & Auto-Mapping Mode (`Tab 2` & `Tab 3`):** Hands-free Push-to-Talk (`V` / foot-pedal) or Wake-Word (`"Map / Tag / Biopsy..."`) dictation with **automatic pause during the 4.0-second Penfield stimulation timer**, **wrong-side hemisphere safety lock**, **Confirm-First preview banner** (plus optional high-confidence Auto-Log & atomic Undo), fuzzy FreeSurfer DK neuroanatomy resolution (*"Tag 2, pars opercularis, 3 mA, speech arrest"*, *"Tag 4, medial SMA, subcortical, motor arrest"*, *"Biopsy vial 2, enhancing core, superior temporal"*), W3C on-device `processLocally` offline ASR preference with transparent privacy status badge, and an always-available OS-dictation (`Win+H` / iPad Mic) command bar.
* **Dual-Screen Patient Display (`patient.html`)** synced offline via `BroadcastChannel` (including artwork mode, with zero examiner text leakage) + **B&W Printable Chart Report**, **CSV** (with trailing `cortical_surface` & `freesurfer_parcel` columns), **SVG** (single or composite multi-panel), and **JSON** exports.
* **Multidisciplinary Clinical Feedback (Google Forms → Google Sheets, Zero-PHI):** Subtle topbar **`Feedback ↗`** link and Tab 5 **Clinical Evaluation & Feedback** section linked directly to the [live role-branched Google Form](https://docs.google.com/forms/d/e/1FAIpQLSedG4C89D1ErZAcBf5tg2Ku62uW9WUo5pNRm5G1bLNEHcBmkA/viewform) for 5 roles (**Consultant Neurosurgeons**, **IONM**, **Speech & Language Therapists**, **Trainee Neurosurgeons**, and **Post-CCT Fellows**) with 5-point Likert batteries and 2 open-text prompts. Blueprint in [`docs/feedback-questionnaire.md`](./docs/feedback-questionnaire.md); Apps Script generator in [`scripts/create_feedback_google_form.gs`](./scripts/create_feedback_google_form.gs).

---

## Verified Peer-Reviewed References

All citations are also embedded offline inside Tab **5. Protocols & Refs** (`js/references.js`):

1. **DuLIP Protocol:** De Witte E, Satoer D, Robert E, et al. *The Dutch Linguistic Intraoperative Protocol: a valid linguistic approach to awake brain surgery.* **Brain and Language** (2015);140:35–48. [PMID: 25526520](https://pubmed.ncbi.nlm.nih.gov/25526520/) | DOI: `10.1016/j.bandl.2014.10.011`
2. **Awake Language Mapping Landmark:** Sanai N, Mirzadeh Z, Berger MS. *Functional outcome after language mapping for glioma resection.* **N Engl J Med** (2008);358(1):18–27. [PMID: 18172171](https://pubmed.ncbi.nlm.nih.gov/18172171/) | DOI: `10.1056/NEJMoa067819`
3. **Intraoperative Line Bisection (`SLF II`):** Thiebaut de Schotten M, Urbanski M, Duffau H, et al. *Direct evidence for a parietal-frontal pathway subserving spatial awareness in humans.* **Science** (2005);309(5744):2226–2228. [PMID: 16195465](https://pubmed.ncbi.nlm.nih.gov/16195465/) | DOI: `10.1126/science.1116251`
4. **Cognitive Awake Monitoring Review:** Ruis C. *Monitoring cognition during awake brain surgery in adults: A systematic review.* **J Clin Exp Neuropsychol** (2018);40(10):1081–1104. [PMID: 30067443](https://pubmed.ncbi.nlm.nih.gov/30067443/) | DOI: `10.1080/13803395.2018.1469602`
5. **Updated Cognitive Awake Tests (2024):** de Zwart L, et al. *An update on tests used for intraoperative monitoring of cognition during awake craniotomy.* **Acta Neurochirurgica** (2024). [PMID: 38713405](https://pubmed.ncbi.nlm.nih.gov/38713405/) | DOI: `10.1007/s00701-024-06062-6`
6. **Social Cognition / Mentalizing (`Right AF`):** Herbet G, Lafargue G, Duffau H. *Neuropsychological evidence for the crucial role of the right arcuate fasciculus in the face-based mentalizing network.* **Neuropsychologia** (2018);113:1–9. [PMID: 29360518](https://pubmed.ncbi.nlm.nih.gov/29360518/) | DOI: `10.1016/j.neuropsychologia.2018.01.024`
7. **Right-Hemisphere Cognitive Protocols:** *Intraoperative mapping of the right hemisphere: a systematic review of protocols that evaluate cognitive and social cognitive functions.* **Frontiers in Psychology** (2024);15:1415523. [PMCID: PMC11222673](https://pmc.ncbi.nlm.nih.gov/articles/PMC11222673/) | DOI: `10.3389/fpsyg.2024.1415523`
8. **Clinical Criteria for Cognitive Tasks:** Mandonnet E, Herbet G, Duffau H. *Introducing New Tasks for Intraoperative Mapping in Awake Glioma Surgery.* **Neurosurgery** (2020);86(2):E256–E257. DOI: `10.1093/neuros/nyz411`
9. **MULTIMAP Cross-Linguistic Battery:** Gisbert-Muñoz S, et al. *MULTIMAP: Multilingual picture naming test for mapping eloquent areas during awake surgeries.* **Behav Res Methods** (2021);53(2):918–927. [PMID: 32901346](https://pubmed.ncbi.nlm.nih.gov/32901346/) | DOI: `10.3758/s13428-020-01467-4`
10. **Multilingual Cortical Mapping Review:** Pascual G, et al. *Cortical mapping in multilinguals undergoing awake brain surgery for brain tumors.* **Neuropsychologia** (2023);179:108450. [PMID: 36529263](https://pubmed.ncbi.nlm.nih.gov/36529263/) | DOI: `10.1016/j.neuropsychologia.2022.108450`
11. **South Asian Bilingual Mapping (Hindi–English):** Jain S, Chan HM, Yeo TT, Teo K. *Language Mapping of Hindi and English in a Bilingual Patient During Resection of a Right Frontal Glioma.* **World Neurosurgery** (2019);125:106–110. [PMID: 30735861](https://pubmed.ncbi.nlm.nih.gov/30735861/) | DOI: `10.1016/j.wneu.2019.01.153`
12. **Bilingual Language Switching (`Left STG`):** Barua A, et al. *Bilingual awake craniotomy... left superior temporal gyrus in language switching.* **Acta Neurochirurgica** (2024). [PMID: 39535621](https://pubmed.ncbi.nlm.nih.gov/39535621/) | DOI: `10.1007/s00701-024-06358-7`
13. **LMIC Sustainability:** Jitawi KE, et al. *Awake Craniotomy in a Low- to Middle-Income Country: A Sustainability Analysis.* **World Neurosurgery** (2018);118:e764–e771. [PMID: 30055366](https://pubmed.ncbi.nlm.nih.gov/30055366/) | DOI: `10.1016/j.wneu.2018.07.149`
14. **Limited-Resource Awake Glioma Mapping:** Benyaich Z, et al. *Awake Craniotomy with Functional Mapping for Glioma Resection in a Limited-Resource-Setting.* **World Neurosurgery** (2020);139:e200–e209. [PMID: 32311556](https://pubmed.ncbi.nlm.nih.gov/32311556/) | DOI: `10.1016/j.wneu.2020.04.039`
15. **WHO CNS5 Taxonomy:** Louis DN, Perry A, Wesseling P, et al. *The 2021 WHO Classification of Tumors of the Central Nervous System: a summary.* **Neuro-Oncology** (2021);23(8):1231–1251. [PMID: 34185076](https://pubmed.ncbi.nlm.nih.gov/34185076/)
16. **AOSNP-ADAPTR Resource-Restrained Neuropathology:** Buckland ME, Sarkar C, Santosh V, et al. *Announcing the AOSNP-ADAPTR guidelines.* **Brain Pathology** (2024);34(2):e13201. [PMID: 37574221](https://pubmed.ncbi.nlm.nih.gov/37574221/)
17. **MultiPic Standardized Drawings (6 European Languages):** Duñabeitia JA, Crepaldi D, Meyer AS, et al. *MultiPic: A standardized set of 750 drawings with norms for six European languages.* **Q J Exp Psychol** (2018);71(4):808–816. [PMID: 28413936](https://pubmed.ncbi.nlm.nih.gov/28413936/) | DOI: `10.1080/17470218.2017.1310261`
18. **MultiPic Global Multilingual Database:** Duñabeitia JA, Baciero A, Antoniou K, et al. *The Multilingual Picture Database.* **Scientific Data** (2022);9:431. [PMID: 35864115](https://pubmed.ncbi.nlm.nih.gov/35864115/) | DOI: `10.1038/s41597-022-01552-7`
19. **FreeSurfer Desikan-Killiany Cortical Parcellation:** Desikan RS, Ségonne F, Fischl B, et al. *An automated labeling system for subdividing the human cerebral cortex on MRI scans into gyral based regions of interest.* **NeuroImage** (2006);31(3):968–980. [PMID: 16530430](https://pubmed.ncbi.nlm.nih.gov/16530430/) | DOI: `10.1016/j.neuroimage.2006.01.021`
20. **`ggseg` 2D Cortical Atlas Geometry:** Mowinckel AM, Vidal-Piñeiro D. *Visualization of Brain Statistics With R Packages ggseg and ggseg3d.* **Adv Methods Pract Psychol Sci** (2020);3(4):466–483. DOI: `10.1177/2515245920928009`
21. **KDEF & AKDEF Facial Emotion Sets (Local BYO Licensed Import Only):** Lundqvist D, Flykt A, Öhman A (1998) *The Karolinska Directed Emotional Faces (KDEF)* & Lundqvist D, Litton JE (1998) *AKDEF*, Karolinska Institutet, ISBN `91-630-7164-9`; validated in Goeleven E, De Raedt R, Leyman L, Verschuere B. **Cognition and Emotion** (2008);22(6):1094–1118. DOI: `10.1080/02699930701626582` *(No KDEF/AKDEF images are bundled or redistributed in this repository; licensed researchers load their own local copy via Tab 1 Setup or `scripts/prepare_local_kdef.py`.)*

> **Third-Party Asset Licenses:** See [THIRD_PARTY_LICENSES.md](./THIRD_PARTY_LICENSES.md) for full BSD 3-Clause (MULTIMAP / BCBL), CC BY 4.0 (MultiPic), and MIT (`ggseg` / `python-ggseg`) attribution notices.

---
Created and maintained by Prajwal Ghimire
CopyRight @Prajwal Ghimire
