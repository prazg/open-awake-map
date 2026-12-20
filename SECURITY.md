# Security & Zero-PHI Privacy Policy

## Supported Versions

OpenAwakeMap is a static, zero-server offline-first Progressive Web App (PWA). Security and clinical-safety fixes are maintained on the active `main` release line:

| Version | Supported |
| ------- | --------- |
| `v2.6.x` (current `main`) | :white_check_mark: |
| `< v2.6` | :x: |

## Zero-PHI Architecture & Browser Security Controls

- **Zero Server / Zero Cloud Storage:** All stimulation logs, cortical/FreeSurfer maps, spatial biopsy records, and optional locally imported KDEF/AKDEF facial stimuli remain strictly inside the local browser (`localStorage` / `IndexedDB`). Never enter patient names, MRNs, or dates of birth into Case IDs or notes.
- **Strict Content Security Policy (CSP):** Both `index.html` and `patient.html` enforce `default-src 'self'; script-src 'self'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'` with zero external CDN scripts or fonts.
- **Voice Dictation Privacy Transparency:** OpenAwakeMap prefers W3C on-device offline speech recognition (`processLocally = true`) when supported by the browser and displays an explicit Zero-PHI notice whenever a browser falls back to vendor cloud-assisted ASR (always offering an offline Command / OS-Dictation Bar).
- **Spreadsheet & Report Safety:** Exported CSVs neutralize formula-injection characters and include UTF-8 BOM encoding; printable reports and SVGs escape all user-supplied strings.

## Reporting a Vulnerability

If you discover a security issue, XSS/escaping bug, CSP bypass, or clinical-safety defect (e.g., timer failure or wrong-side anatomical mapping error):

1. Open a private security advisory via GitHub Security Advisories on `prazg/open-awake-map` (preferred), or file a minimal non-PHI issue describing exact reproduction steps.
2. Please do **not** include any real patient data or clinical PHI in bug reports.
3. Maintainers aim to acknowledge valid security reports within **7 days** and release a verified fix on `main` promptly.
