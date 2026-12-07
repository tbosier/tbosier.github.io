"""Turn the numbered reference lists at the end of the G10 memos into
paper/references_g10.csv, keyed <prefix>_<number> (g10s_12 is reference 12 of
notes/g10_sponsor.md). The entry text is kept as written in the memo; the first
URL becomes the url field. Run after a memo's reference list changes."""
import csv
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MEMOS = {"g10s": "notes/g10_sponsor.md", "g10f": "notes/g10_funding_more.md",
         "g10g": "notes/g10_gains.md", "g10u": "notes/g10_fuel.md"}
URL = re.compile(r"https?://[^\s<>)\]]+")


def entries(text):
    i = text.rfind("\n## References")
    if i < 0:
        return []
    body = text[i:].split("\n", 2)[2]
    out, cur = [], None
    for line in body.splitlines():
        m = re.match(r"^(\d+)\.\s+(.*)", line)
        if m:
            cur = [int(m.group(1)), m.group(2)]
            out.append(cur)
        elif cur and line.startswith("   ") and line.strip():
            cur[1] += " " + line.strip()
        elif line.startswith("## "):
            break
    return out


def main():
    rows = []
    for pre, path in MEMOS.items():
        p = ROOT / path
        if not p.exists():
            continue
        text = p.read_text()
        acc = "2026-12-03" if "accessed 2026-12-03" in text.lower() or "accessed 2026-12-03" in text else ""
        for num, entry in entries(text):
            urls = URL.findall(entry)
            url = urls[0].rstrip(".,;") if urls else ""
            title = URL.sub("", entry).replace("()", "").strip().rstrip(".,; ")
            title = re.sub(r"\s*Accessed \d{4}-\d{2}-\d{2}\.?", "", title).strip().rstrip(".,;")
            title = re.sub(r"\s+(and|or)\s*$", "", re.sub(r"\s{2,}(and|or)\s{2,}", " ", title)).strip()
            title = re.sub(r"\s{2,}", " ", title)
            rows.append({"key": f"{pre}_{num}", "authors": "", "title": title, "publisher": "", "date": "",
                         "url": url, "accessed": acc, "note": f"{path} reference {num}"})
    with open(ROOT / "paper" / "references_g10.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=["key", "authors", "title", "publisher", "date", "url", "accessed", "note"])
        w.writeheader()
        w.writerows(rows)
    print(len(rows), "references")


if __name__ == "__main__":
    main()
