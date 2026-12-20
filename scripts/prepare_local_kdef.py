#!/usr/bin/env python3
"""
Local-Only KDEF / AKDEF Pack Extractor for OpenAwakeMap.

Reads a researcher's licensed local copy of `KDEF_and_AKDEF.zip` and extracts ONLY
the curated straight-gaze multi-actor set (6 balanced Session A actors x 7 emotions = 42 faces)
plus the 14 averaged AKDEF straight-gaze faces (56 total) into the `.gitignore`d folder:
    assets/stimuli/kdef-local/

LICENSE WARNING (Karolinska Institutet KDEF & AKDEF Terms):
  - Non-commercial scientific research use only.
  - Do NOT commit, redistribute, or publish `assets/stimuli/kdef-local/` to public GitHub
    or public web servers without explicit written consent from Karolinska Institutet.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "assets" / "stimuli" / "kdef-local"

CURATED_ACTORS = ["AF01", "AM01", "AF07", "AM10", "AF14", "AM14"]
ACTOR_RANK = {a: i for i, a in enumerate(CURATED_ACTORS)}
CODE_TO_EMOTION = {
    "HA": "emo_happy",
    "SA": "emo_sad",
    "AN": "emo_angry",
    "AF": "emo_fear",
    "SU": "emo_surprised",
    "DI": "emo_disgust",
    "NE": "emo_calm",
}

KDEF_RE = re.compile(r"^([AB])([FM])(\d{2})(HA|SA|AN|AF|SU|DI|NE)S\.(jpe?g|png)$", re.I)
AKDEF_RE = re.compile(r"^([FM])(HA|SA|AN|AF|SU|DI|NE)S\.(jpe?g|png)$", re.I)


def classify_name(zip_path: str) -> dict | None:
    norm = zip_path.replace("\\", "/")
    if norm.endswith("/") or "__MACOSX/" in norm or "kdefmap" in norm.lower() or "akdefmap" in norm.lower():
        return None
    base = norm.rsplit("/", 1)[-1]
    if base.startswith("."):
        return None

    m = KDEF_RE.match(base)
    if m:
        session, gender, num, emo, ext = m.groups()
        actor = f"{session.upper()}{gender.upper()}{num}"
        emo_u = emo.upper()
        ext_l = "png" if ext.lower() == "png" else "jpg"
        fid = f"{actor}{emo_u}S"
        return {
            "id": fid,
            "kind": "kdef",
            "actor": actor,
            "gender": gender.upper(),
            "emotionCode": emo_u,
            "emotionId": CODE_TO_EMOTION[emo_u],
            "file": f"{fid}.{ext_l}",
        }

    m = AKDEF_RE.match(base)
    if m:
        gender, emo, ext = m.groups()
        emo_u = emo.upper()
        ext_l = "png" if ext.lower() == "png" else "jpg"
        fid = f"{gender.upper()}{emo_u}S"
        return {
            "id": fid,
            "kind": "akdef",
            "actor": gender.upper(),
            "gender": gender.upper(),
            "emotionCode": emo_u,
            "emotionId": CODE_TO_EMOTION[emo_u],
            "file": f"{fid}.{ext_l}",
        }
    return None


def is_valid_image_bytes(data: bytes) -> bool:
    if len(data) < 8:
        return False
    if data[:3] == b"\xff\xd8\xff":
        return True
    if data[:8] == b"\x89PNG\r\n\x1a\n":
        return True
    return False


def main() -> int:
    parser = argparse.ArgumentParser(description="Extract curated local-only KDEF & AKDEF faces into assets/stimuli/kdef-local/")
    parser.add_argument("--zip", required=True, help="Path to your licensed local KDEF_and_AKDEF.zip archive")
    parser.add_argument("--out", default=str(OUT_DIR), help="Output directory (default: assets/stimuli/kdef-local)")
    args = parser.parse_args()

    zip_path = Path(args.zip)
    if not zip_path.is_file():
        print(f"ERROR: Archive not found: {zip_path}", file=sys.stderr)
        return 1

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    curated_set = set(CURATED_ACTORS)
    extracted: list[dict] = []
    seen: set[str] = set()
    total_bytes = 0

    with zipfile.ZipFile(zip_path, "r") as zf:
        candidates = []
        for name in zf.namelist():
            meta = classify_name(name)
            if not meta:
                continue
            if meta["kind"] == "kdef" and meta["actor"] not in curated_set:
                continue
            candidates.append((name, meta))

        candidates.sort(key=lambda item: (
            0 if item[1]["kind"] == "kdef" else 1,
            ACTOR_RANK.get(item[1]["actor"], 999),
            item[1]["id"],
        ))

        for name, meta in candidates:
            if meta["id"] in seen:
                continue
            raw = zf.read(name)
            if not is_valid_image_bytes(raw):
                print(f"Skipping invalid image payload: {name}", file=sys.stderr)
                continue
            seen.add(meta["id"])
            dest = out_dir / meta["file"]
            dest.write_bytes(raw)
            total_bytes += len(raw)
            extracted.append(meta)

    manifest = {
        "schema": "OpenAwakeMap-LocalKDEF/1.0",
        "licenseNotice": "Non-commercial scientific research only (Karolinska Institutet KDEF/AKDEF). Local use only; do NOT redistribute or commit to git.",
        "curatedActors": CURATED_ACTORS,
        "count": len(extracted),
        "entries": extracted,
    }
    (out_dir / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

    kdef_n = sum(1 for e in extracted if e["kind"] == "kdef")
    akdef_n = sum(1 for e in extracted if e["kind"] == "akdef")
    print(f"Extracted {len(extracted)} verified faces ({kdef_n} KDEF + {akdef_n} AKDEF, {total_bytes // 1024} KB) into {out_dir}")
    print("REMINDER: assets/stimuli/kdef-local/ is .gitignored for local-only licensed use. Never publish KDEF images publicly.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
