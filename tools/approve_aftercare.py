# -*- coding: utf-8 -*-
"""מעביר לאתר מאמרי הוראות טיפול שכוכבית אישרה, ורק אותם.

    python tools/approve_aftercare.py forward-helix flat

כל המאמרים מחכים בענף piercing-aftercare. כאן ב-content/aftercare יושבים רק המאושרים,
כך שהבנייה לא יכולה להעלות מאמר שעוד לא נקרא."""
import pathlib, subprocess, sys
import build_aftercare as b

DRAFTS = "origin/piercing-aftercare"


def chunks(text):
    return {c.split("|")[0].strip(): "@@ " + c.strip() + "\n" for c in text.split("@@ ")[1:]}


def main(keys):
    known = set()
    folder = b.ROOT / "content/aftercare"
    folder.mkdir(parents=True, exist_ok=True)
    for stem, _ in b.GROUPS:
        src = subprocess.run(["git", "show", "%s:content/aftercare/%s.txt" % (DRAFTS, stem)],
                             cwd=b.ROOT, capture_output=True, check=True).stdout.decode("utf-8")
        drafts = chunks(src)
        known |= set(drafts)
        path = folder / (stem + ".txt")
        live = chunks(path.read_text(encoding="utf-8")) if path.exists() else {}
        # מה שכבר באתר נשאר כמו שהוא. מהטיוטה נכנס רק מה שאושר עכשיו
        out = [drafts[k] if k in keys else live[k] for k in drafts if k in keys or k in live]
        if out:
            path.write_text("\n".join(out), encoding="utf-8", newline="\n")
    missing = set(keys) - known
    if missing:
        raise SystemExit("אין טיוטה בשם: " + ", ".join(sorted(missing)))
    b.main()


if __name__ == "__main__":
    main(sys.argv[1:])
