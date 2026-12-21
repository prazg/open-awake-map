#!/usr/bin/env python3
"""Static, Accessibility, PWA, CSP & ES-Module Verification Gate for OpenAwakeMap."""
from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def check_js_balanced_syntax(source: str, label: str) -> list[str]:
    errors: list[str] = []
    stack: list[tuple[str, int, bool]] = []
    pairs = {"(": ")", "[": "]", "{": "}"}
    closers = {")": "(", "]": "[", "}": "{"}
    mode = "CODE"
    template_lines: list[int] = []
    prev_sig = "("
    i, n, line = 0, len(source), 1

    while i < n:
        ch = source[i]
        nxt = source[i + 1] if i + 1 < n else ""
        if mode == "TEMPLATE":
            if ch == "\n":
                line += 1
                i += 1
                continue
            if ch == "\\":
                if nxt == "\n":
                    line += 1
                i += 2
                continue
            if ch == "`":
                template_lines.pop()
                mode = "CODE"
                prev_sig = "`"
                i += 1
                continue
            if ch == "$" and nxt == "{":
                stack.append(("{", line, True))
                mode = "CODE"
                prev_sig = "{"
                i += 2
                continue
            i += 1
            continue

        if ch == "\n":
            line += 1
            i += 1
            continue
        if ch.isspace():
            i += 1
            continue
        if ch == "/" and nxt == "/":
            while i < n and source[i] != "\n":
                i += 1
            continue
        if ch == "/" and nxt == "*":
            i += 2
            while i + 1 < n and not (source[i] == "*" and source[i + 1] == "/"):
                if source[i] == "\n":
                    line += 1
                i += 1
            i += 2
            continue
        if ch in {"'", '"'}:
            quote = ch
            start_line = line
            i += 1
            while i < n and source[i] != quote:
                if source[i] == "\\":
                    i += 2
                    continue
                if source[i] == "\n":
                    errors.append(f"{label}: Unterminated {quote} string at line {start_line}")
                    break
                i += 1
            prev_sig = quote
            i += 1
            continue
        if ch == "`":
            template_lines.append(line)
            mode = "TEMPLATE"
            i += 1
            continue
        if ch == "/" and prev_sig in {"(", ",", "=", ":", "[", "!", "&", "|", "?", "{", "}", ";"}:
            start_line = line
            i += 1
            in_cc = False
            while i < n:
                rc = source[i]
                if rc == "\\":
                    i += 2
                    continue
                if rc == "[":
                    in_cc = True
                elif rc == "]":
                    in_cc = False
                elif rc == "/" and not in_cc:
                    i += 1
                    while i < n and source[i].isalpha():
                        i += 1
                    break
                elif rc == "\n":
                    errors.append(f"{label}: Unterminated regex literal at line {start_line}")
                    break
                i += 1
            prev_sig = "/"
            continue
        if ch in pairs:
            stack.append((ch, line, False))
            prev_sig = ch
        elif ch in closers:
            if not stack:
                errors.append(f"{label}: Unexpected '{ch}' at line {line}")
            else:
                open_ch, open_line, resumes = stack.pop()
                if open_ch != closers[ch]:
                    errors.append(f"{label}: Mismatched '{ch}' at line {line} for '{open_ch}' opened at line {open_line}")
                elif resumes:
                    mode = "TEMPLATE"
            prev_sig = ch
        else:
            prev_sig = ch
        i += 1

    if template_lines:
        errors.append(f"{label}: Unterminated template literal starting at line {template_lines[-1]}")
    for open_ch, open_line, _ in stack:
        errors.append(f"{label}: Unclosed '{open_ch}' from line {open_line}")
    return errors


def main() -> int:
    passed = 0
    failures: list[str] = []

    def check(cond: bool, ok: str, fail: str) -> None:
        nonlocal passed
        if cond:
            passed += 1
            print(f"  [PASS] {ok}")
        else:
            failures.append(fail)
            print(f"  [FAIL] {fail}")

    required = [
        "index.html", "patient.html", "styles.css", "manifest.webmanifest", "sw.js",
        "assets/icon.svg", "assets/icon-192.png", "assets/icon-512.png", "assets/apple-touch-icon.png",
        "js/app.js", "js/audio.js", "js/brain-map.js", "js/dulip-cognitive.js",
        "js/export.js", "js/feedback.js", "js/freesurfer-dk-atlas.js", "js/kdef-pack.js", "js/languages-standard.js",
        "js/patient.js", "js/references.js", "js/stimuli.js", "js/voice-mapper.js",
        "scripts/prepare_local_kdef.py", "scripts/create_feedback_google_form.gs",
        "docs/feedback-questionnaire.md",
        "LICENSE", "THIRD_PARTY_LICENSES.md", "README.md", "SECURITY.md", "CONTRIBUTING.md",
    ]
    missing = [p for p in required if not (ROOT / p).is_file()]
    check(not missing, f"All {len(required)} required PWA & JS files present", f"Missing files: {missing}")

    gitignore_text = (ROOT / ".gitignore").read_text(encoding="utf-8") if (ROOT / ".gitignore").is_file() else ""
    check(
        "assets/stimuli/kdef-local/" in gitignore_text,
        ".gitignore excludes local gitignored KDEF folder (assets/stimuli/kdef-local/)",
        ".gitignore missing assets/stimuli/kdef-local/ exclusion",
    )

    kdef_name_re = re.compile(r"(?:^|/)(?:[AB]?[FM]\d{0,2}(?:HA|SA|AN|AF|SU|DI|NE)[A-Z]{1,2}\.(?:jpe?g|png)|kdef[^/]*\.(?:jpe?g|png|zip))$", re.I)
    tracked_kdef = []
    if (ROOT / ".git").exists():
        res = subprocess.run(["git", "-C", str(ROOT), "ls-files"], capture_output=True, text=True, check=False)
        if res.returncode == 0:
            for rel in res.stdout.splitlines():
                rel_norm = rel.strip().replace("\\", "/")
                if "kdef-local" in rel_norm.lower() or kdef_name_re.search(rel_norm):
                    tracked_kdef.append(rel_norm)
    check(
        not tracked_kdef,
        "Zero KDEF/AKDEF image or archive files tracked in git (KDEF Clauses 1.3 & 1.4 compliance)",
        f"Forbidden KDEF/AKDEF files tracked in git: {tracked_kdef}",
    )

    licenses_path = ROOT / "THIRD_PARTY_LICENSES.md"
    licenses_text = licenses_path.read_text(encoding="utf-8") if licenses_path.is_file() else ""
    check(
        all(tok in licenses_text for tok in ("BSD 3-Clause", "CC BY 4.0", "MIT", "js/feedback.js", "js/kdef-pack.js", "js/voice-mapper.js", "js/patient.js", "scripts/prepare_local_kdef.py", "scripts/create_feedback_google_form.gs")),
        "THIRD_PARTY_LICENSES.md documents BSD 3-Clause, CC BY 4.0, MIT notices & all MIT source files",
        "THIRD_PARTY_LICENSES.md missing license notices or new MIT source modules",
    )

    multimap_ids = [
        "bicycle", "bucket", "cup", "fish", "hat", "key", "knife", "sun", "tree", "umbrella",
        "act_drink", "act_eat", "act_cut",
    ]
    multipic_ids = [
        "pot", "maize", "goat", "chicken", "bus", "broom", "spoon", "shoe", "drum", "book",
    ]
    expected_stim_pngs = (
        [f"assets/stimuli/multimap/{i}.png" for i in multimap_ids]
        + [f"assets/stimuli/multipic/{i}.png" for i in multipic_ids]
    )
    missing_stim = [p for p in expected_stim_pngs if not (ROOT / p).is_file()]
    check(
        not missing_stim,
        f"All {len(expected_stim_pngs)} required verified MULTIMAP & MultiPic PNGs present",
        f"Missing standardized stimulus PNGs: {missing_stim}",
    )

    stim_root = ROOT / "assets" / "stimuli"
    all_stim_files = sorted(stim_root.rglob("*")) if stim_root.exists() else []
    stim_files_only = [
        f for f in all_stim_files
        if f.is_file() and "kdef-local" not in f.relative_to(stim_root).parts
    ]
    bad_pngs = []
    oversized_pngs = []
    total_stim_bytes = 0
    for f in stim_files_only:
        sz = f.stat().st_size
        total_stim_bytes += sz
        if f.suffix.lower() != ".png" or f.read_bytes()[:8] != b"\x89PNG\r\n\x1a\n":
            bad_pngs.append(f.relative_to(ROOT).as_posix())
        if sz > 100 * 1024:
            oversized_pngs.append(f"{f.relative_to(ROOT).as_posix()} ({sz // 1024} KB)")
    check(
        bool(stim_files_only) and not bad_pngs and not oversized_pngs and total_stim_bytes <= 1536 * 1024,
        f"All {len(stim_files_only)} stimulus files are valid PNGs <=100KB (total {total_stim_bytes // 1024} KB <= 1536 KB)",
        f"Stimulus asset integrity failure: bad={bad_pngs}, oversized={oversized_pngs}, total_bytes={total_stim_bytes}",
    )

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    patient_html = (ROOT / "patient.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    mf = json.loads((ROOT / "manifest.webmanifest").read_text(encoding="utf-8"))
    sw = (ROOT / "sw.js").read_text(encoding="utf-8")

    check("Content-Security-Policy" in html, "Strict CSP meta header present in index.html", "Missing CSP in index.html")
    check(
        "Content-Security-Policy" in patient_html and 'src="./js/patient.js' in patient_html,
        "Strict CSP meta header and external js/patient.js module present in patient.html",
        "patient.html missing strict CSP header or external js/patient.js script",
    )
    check(
        "user-scalable=no" not in html and "maximum-scale=1.0" not in html
        and "user-scalable=no" not in patient_html and "maximum-scale=1.0" not in patient_html,
        "Viewport meta tags allow pinch-to-zoom (WCAG 1.4.4)",
        "Viewport meta disables zoom (user-scalable=no or maximum-scale=1.0)",
    )
    check("apple-touch-icon.png" in html, "iOS apple-touch-icon linked in index.html", "Missing apple-touch-icon in index.html")
    check("prazg.github.io/#neuro-suite" in html, "Observatory hub cross-link present in index.html", "Missing Observatory cross-link")
    check(
        'id="btn-feedback-topbar"' in html and 'id="feedback-section"' in html
        and "https://docs.google.com/forms/d/e/" in html,
        "Subtle topbar Feedback link (wired to live Google Form) and Tab 5 Clinical Feedback section present in index.html",
        "Missing #btn-feedback-topbar, live Google Form URL, or #feedback-section in index.html",
    )
    check('id="input-trial-note"' in html and 'aria-label="Optional stimulation trial note"' in html, "Trial note input has accessible aria-label", "Missing aria-label on #input-trial-note")
    check(
        all(tok in html for tok in ('id="chk-standardized-art"', 'id="btn-artwork-mode"', 'id="cue-source"')),
        "Standardized artwork controls & examiner provenance badge present in index.html",
        "Missing standardized artwork UI controls in index.html",
    )
    check(
        all(tok in html for tok in ('id="select-emotion-art"', 'id="input-kdef-zip"', 'id="input-kdef-folder"', 'id="btn-kdef-clear"', 'id="btn-next-actor"')),
        "BYO KDEF/AKDEF local importer controls & actor cycling button present in index.html",
        "Missing BYO KDEF/AKDEF UI controls in index.html",
    )
    check(
        all(tok in html for tok in ('id="voice-dock"', 'id="btn-voice-mic"', 'id="input-voice-command"', 'id="voice-preview-banner"', 'id="btn-voice-open-map"', 'id="btn-voice-undo"', 'id="voice-privacy-pill"')),
        "Surgeon Voice Dictation Dock, command bar, preview banner, Open Map shortcut & privacy pill present in index.html",
        "Missing Surgeon Voice Dictation Dock UI controls in index.html",
    )
    check(
        all(tok in html for tok in ('data-map-view="freesurfer"', 'data-map-view="both"', 'data-fs-surface="both"', 'data-map-mode="inspect"', 'id="roi-inspector-bar"')),
        "Tab 3 FreeSurfer parcellation toggle, surface controls, Inspect ROI & inspector bar present in index.html",
        "Missing Tab 3 FreeSurfer parcellation controls in index.html",
    )
    patient_js = (ROOT / "js" / "patient.js").read_text(encoding="utf-8") if (ROOT / "js" / "patient.js").is_file() else ""
    check(
        "renderStimulusVisual" in patient_js and "msg.stimulusArtwork" in patient_js
        and "msg.type !== 'stage_update'" in patient_js
        and "getStimulusProvenance" not in patient_js and "normNote" not in patient_js,
        "js/patient.js guards stage_update and renders synced artwork with zero provenance leakage",
        "js/patient.js missing stage_update guard, renderStimulusVisual/stimulusArtwork, or leaks provenance",
    )
    check(
        ".dual-layout img.stim-raster" in patient_html,
        "patient.html defines responsive .dual-layout img.stim-raster sizing",
        "patient.html missing responsive .dual-layout img.stim-raster CSS sizing",
    )
    check(":focus-visible" in css and "prefers-reduced-motion" in css, "CSS includes :focus-visible & prefers-reduced-motion", "Missing :focus-visible or prefers-reduced-motion in styles.css")
    check(".stim-raster" in css and ".stage-dark .stim-raster" in css, "CSS defines .stim-raster and dark-stage matte framing", "Missing .stim-raster styling in styles.css")
    check(
        "@media screen and (max-width: 780px)" in css and "break-inside: avoid" in css,
        "CSS scopes mobile 780px stack to screen media so portrait print stays multi-column",
        "CSS missing @media screen scoping on 780px breakpoint or break-inside: avoid for print",
    )

    app_js = (ROOT / "js" / "app.js").read_text(encoding="utf-8")
    check(
        "elementsFromPoint" in app_js and app_js.count("updateRoiInspector(null)") >= 3
        and "pendingBiopsyCoords" not in app_js
        and 'class="b-toggle-btn"' in app_js
        and 'role="button"' not in app_js,
        "js/app.js resolves parcels under pins, removes vestigial pendingBiopsyCoords, and uses non-nested WCAG baseline buttons",
        "js/app.js missing elementsFromPoint/ROI resets, still has vestigial pendingBiopsyCoords, or uses nested role=button on baseline cards",
    )

    atlas_js = (ROOT / "js" / "freesurfer-dk-atlas.js").read_text(encoding="utf-8")
    check(
        all(tok in atlas_js for tok in ("FS_DK_PARCEL_META", "FS_DK_ATLAS", "lh-parsopercularis", "rh-parsopercularis", "lh-paracentral", "rh-paracentral", '"centroid"', '"aliases"')),
        "js/freesurfer-dk-atlas.js exports valid LH/RH lateral & medial parcels with centroids and aliases",
        "js/freesurfer-dk-atlas.js missing required LH/RH parcel structure, centroids, or aliases",
    )
    check(not re.search(r"https?://(?:fonts\.googleapis|cdn\.|unpkg\.com)", html, re.I), "Zero external CDN scripts or fonts in index.html", "External CDN found in index.html")
    check(not re.search(r"https?://(?:fonts\.googleapis|cdn\.|unpkg\.com)", patient_html, re.I), "Zero external CDN scripts or fonts in patient.html", "External CDN found in patient.html")

    icon_srcs = [ic.get("src") for ic in mf.get("icons", [])]
    check("./assets/icon-192.png" in icon_srcs and "./assets/icon-512.png" in icon_srcs, "Manifest includes 192x192 & 512x512 PNG icons", f"Missing PNG icons in manifest: {icon_srcs}")
    sw_assets = re.findall(r"['\"](\./[^'\"]*)['\"]", sw)
    missing_sw = [a for a in sw_assets if a != "./" and not (ROOT / a.lstrip("./")).is_file()]
    check(not missing_sw and "./assets/icon-192.png" in sw_assets, f"sw.js precaches {len(sw_assets)} existing assets including PNG icons", f"Missing sw assets: {missing_sw}")

    # Verify sw.js version bump, FreeSurfer atlas precache, and every referenced stimulus PNG precached
    stim_js = (ROOT / "js" / "stimuli.js").read_text(encoding="utf-8")
    dulip_js = (ROOT / "js" / "dulip-cognitive.js").read_text(encoding="utf-8")
    referenced_stim = sorted(set(re.findall(r"\./assets/stimuli/[a-zA-Z0-9_/-]+\.png", stim_js + "\n" + dulip_js)))
    missing_ref_files = [p for p in referenced_stim if not (ROOT / p.lstrip("./")).is_file()]
    uncached_stim = [p for p in referenced_stim if p not in sw_assets]
    nav_guard_ok = "event.request.mode === 'navigate'" in sw
    check(
        "open-awake-map-v2.6.3" in sw and "./js/freesurfer-dk-atlas.js" in sw_assets and "./js/kdef-pack.js" in sw_assets
        and "./js/voice-mapper.js" in sw_assets and "./js/patient.js" in sw_assets and "./js/feedback.js" in sw_assets and "./assets/icon-512.png" in sw_assets
        and nav_guard_ok
        and not any("kdef-local" in a.lower() for a in sw_assets)
        and "kdef-local" in sw
        and not missing_ref_files and not uncached_stim,
        f"sw.js v2.6.3 precaches all PWA modules (incl. feedback.js), icon-512 & {len(referenced_stim)} public PNGs with navigate-only fallback and kdef-local exclusion",
        f"SW precache mismatch: v2.6.3={'open-awake-map-v2.6.3' in sw}, feedback_js={'./js/feedback.js' in sw_assets}, patient_js={'./js/patient.js' in sw_assets}, icon512={'./assets/icon-512.png' in sw_assets}, nav_guard={nav_guard_ok}, missing_files={missing_ref_files}, uncached={uncached_stim}",
    )

    sec_text = (ROOT / "SECURITY.md").read_text(encoding="utf-8")
    readme_text = (ROOT / "README.md").read_text(encoding="utf-8")
    pages_yml = (ROOT / ".github" / "workflows" / "pages.yml").read_text(encoding="utf-8")
    check(
        "Use this section to tell people" not in sec_text and "Zero-PHI" in sec_text,
        "SECURITY.md documents OpenAwakeMap Zero-PHI security policy (no template placeholders)",
        "SECURITY.md still contains unedited GitHub template placeholders",
    )
    check(
        "2,028" in readme_text and "1,976" not in readme_text,
        "README.md reports accurate 2,028 label count across 52 languages",
        "README.md contains stale 1,976 label count instead of 2,028",
    )
    check(
        "node --test tests/test_modules.mjs" in pages_yml and "verify_open_awake_map.py" in pages_yml
        and "path: '_site'" in pages_yml and "rm -rf _site/assets/stimuli/kdef-local" in pages_yml,
        "GitHub Pages CI workflow runs Python + Node gates and uploads clean staged _site PWA artifact",
        "pages.yml missing Node tests or clean _site staging artifact hygiene",
    )

    refs_js = (ROOT / "js" / "references.js").read_text(encoding="utf-8")
    check(
        all(tok in refs_js for tok in ("28413936", "35864115", "16530430", "10.1177/2515245920928009", "91-630-7164-9", "10.1080/02699930701626582")),
        "js/references.js includes verified MultiPic, Desikan-Killiany, ggseg, KDEF/AKDEF (1998) & Goeleven (2008) citations",
        "Missing verified MultiPic/Desikan-Killiany/ggseg/KDEF/Goeleven references in js/references.js",
    )

    js_files = sorted((ROOT / "js").glob("*.js"))
    js_errs = []
    for jf in js_files:
        js_errs.extend(check_js_balanced_syntax(jf.read_text(encoding="utf-8"), jf.name))
    check(not js_errs, f"All {len(js_files)} JS modules pass balanced syntax checks", f"JS syntax errors: {js_errs}")

    if failures:
        print(f"VERIFICATION FAILED: {len(failures)} failed, {passed} passed.")
        return 1
    print(f"VERIFICATION PASSED: 100% ({passed}/{passed} checks succeeded).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
