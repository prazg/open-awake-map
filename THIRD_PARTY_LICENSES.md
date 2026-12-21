# Third-Party Licenses & Open-Access Attributions

OpenAwakeMap's application source code (`*.html`, `*.css`, `js/app.js`, `js/audio.js`, `js/brain-map.js`, `js/dulip-cognitive.js`, `js/export.js`, `js/feedback.js`, `js/kdef-pack.js`, `js/languages-standard.js`, `js/patient.js`, `js/references.js`, `js/stimuli.js`, `js/voice-mapper.js`, `scripts/prepare_local_kdef.py`, `scripts/create_feedback_google_form.gs`, `sw.js`) is licensed under the **MIT License** (see [LICENSE](./LICENSE)).

This repository additionally bundles verified, peer-reviewed open-access scientific stimulus artwork and cortical parcellation vector geometry under their respective upstream open licenses listed below.

---

## 1. MULTIMAP — Multilingual Picture Naming Test for Awake Surgeries

- **Assets covered:** `assets/stimuli/multimap/*.png` (`bicycle`, `bucket`, `cup`, `fish`, `hat`, `key`, `knife`, `sun`, `tree`, `umbrella`, `act_drink`, `act_eat`, `act_cut`)
- **Upstream Source:** Basque Center on Cognition, Brain and Language (BCBL) — `https://git.bcbl.eu/sgisbert/multimap2/`
- **Citation:** Gisbert-Muñoz S, Quiñones I, Amoruso L, Timofeeva P, Geng S, Boudelaa S, Pomposo I, Gil-Robles S, Carreiras M. *MULTIMAP: Multilingual picture naming test for mapping eloquent areas during awake surgeries.* Behavior Research Methods. 2021;53(2):918–927. PMID: `32901346` | DOI: `10.3758/s13428-020-01467-4`
- **Modifications:** Original uncompressed `.bmp` drawings trimmed of blank outer margins and saved as web-optimized square PNGs for offline PWA caching.
- **License:** **BSD 3-Clause License**

```text
BSD 3-Clause License

Copyright (c) 2020, ASOCIACIÓN BASQUE CENTER ON COGNITION, BRAIN AND LANGUAGE (BCBL)
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the name of the copyright holder nor the names of its
  contributors may be used to endorse or promote products derived from
  this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

---

## 2. MultiPic — Multilingual Picture Database

- **Assets covered:** `assets/stimuli/multipic/*.png` (`pot` `#369`, `maize` `#587`, `goat` `#354`, `chicken` `#454`, `bus` `#273`, `broom` `#590`, `spoon` `#564`, `shoe` `#541`, `drum` `#278`, `book` `#505`)
- **Upstream Source:** Figshare Dataset DOI `10.6084/m9.figshare.19328939.v9` (`https://doi.org/10.6084/m9.figshare.19328939.v9`)
- **Citations:**
  - Duñabeitia JA, Crepaldi D, Meyer AS, New B, Pliatsikas C, Smolka E, Brysbaert M. *MultiPic: A standardized set of 750 drawings with norms for six European languages.* Quarterly Journal of Experimental Psychology. 2018;71(4):808–816. PMID: `28413936` | DOI: `10.1080/17470218.2017.1310261`
  - Duñabeitia JA, Baciero A, Antoniou K, et al. *The Multilingual Picture Database.* Scientific Data. 2022;9:431. PMID: `35864115` | DOI: `10.1038/s41597-022-01552-7`
- **Modifications:** Selected PNG drawings included locally (with size normalization where needed) for air-gapped offline PWA precaching.
- **License:** **Creative Commons Attribution 4.0 International (CC BY 4.0)** — `https://creativecommons.org/licenses/by/4.0/`

---

## 3. FreeSurfer Desikan-Killiany (`aparc`) 2D Cortical Parcellation Polygons (`ggseg` / `python-ggseg`)

- **Assets covered:** `js/freesurfer-dk-atlas.js` (2D `fsaverage` lateral & medial Desikan-Killiany cortical parcellation SVG paths)
- **Upstream Geometry Source:** `ggsegverse/python-ggseg` (`https://github.com/ggsegverse/python-ggseg`, `ggseg/data/dk/*`), derived from `ggseg` (Center for Lifespan Changes in Brain and Cognition [LCBC], University of Oslo) and FreeSurfer `fsaverage`.
- **Citations:**
  - Desikan RS, Ségonne F, Fischl B, Quinn BT, Dickerson BC, Blacker D, Buckner RL, Dale AM, Maguire RP, Hyman BT, Albert MS, Killiany RJ. *An automated labeling system for subdividing the human cerebral cortex on MRI scans into gyral based regions of interest.* NeuroImage. 2006;31(3):968–980. PMID: `16530430` | DOI: `10.1016/j.neuroimage.2006.01.021`
  - Mowinckel AM, Vidal-Piñeiro D. *Visualization of Brain Statistics With R Packages ggseg and ggseg3d.* Advances in Methods and Practices in Psychological Science. 2020;3(4):466–483. DOI: `10.1177/2515245920928009`
- **Modifications:** SVG `<path>` Bezier curves split by lateral/medial surface and affine-transformed into normalized `640×420` viewBox coordinates with interior label centroids.
- **License:** **MIT License**

```text
MIT License

Copyright (c) Center for Lifespan Changes in Brain and Cognition (LCBC), University of Oslo / python-ggseg contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES
OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER
DEALINGS IN THE SOFTWARE.
```
