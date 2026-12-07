"""Render the study into the site repo. Usage: build_site.py <site lab dir>, e.g.
~/work/Resumes/tbosier.github.io/lab . Writes lab/dallas-houston-rail/{index.html,
paper.html, appendix.html, data.js, results.json, model/, repro/}. model/ is the model
in the browser, copied from site/model/. study.js and lab.css live
in the site repo and are edited there."""
import shutil
import subprocess
import sys
from pathlib import Path

import markdown

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))
import render  # noqa: E402

PAGE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}, Dallas-Houston rail study</title>
<meta name="robots" content="noindex">
<link rel="icon" href="../../assets/images/favicon.ico" sizes="any">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..700;1,6..96,400..700&family=Spectral:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400&family=IBM+Plex+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="../lab.css">
</head>
<body>
<div class="grain" aria-hidden="true"></div>
<header class="wr-top">
  <a class="wr-top__home" href="./">The study</a>
  <a class="wr-top__index" href="../">Laboratory</a>
</header>
<main class="wr">
<article class="st st--doc">
<p class="op__no"><span class="lab-status">Draft, not yet reviewed</span></p>
{body}
</article>
</main>
</body>
</html>
"""

REPRO_EXCLUDE_DATA = ("aadt_", "t100_segment_texas_triangle_rows")  # TxDOT terms; bulky raw rows


def md_page(md_text, title):
    body = markdown.markdown(md_text, extensions=["tables", "fenced_code", "sane_lists"])
    return PAGE.format(title=title, body=body)


def write_repro_index(repro):
    """A landing page for repro/ that links every file, since a static host
    gives a directory no index of its own."""
    import html
    files = sorted(p.relative_to(repro).as_posix() for p in repro.rglob("*") if p.is_file())
    items = "\n".join(f'<li><a href="{html.escape(f)}">{html.escape(f)}</a></li>' for f in files)
    body = ("<h1>Code, tests and data</h1>\n<p>Everything needed to rerun the study, except raw TxDOT "
            "counts (not redistributable; <code>scripts/fetch_aadt.py</code> fetches them). Start with "
            '<a href="README.md">README.md</a>.</p>\n<ul class="st__files">\n' + items + "\n</ul>")
    (repro / "index.html").write_text(PAGE.format(title="Code, tests and data", body=body)
                                      .replace('href="../lab.css"', 'href="../../lab.css"')
                                      .replace('href="../../assets/images/favicon.ico"', 'href="../../../assets/images/favicon.ico"')
                                      .replace('<a class="wr-top__home" href="./">', '<a class="wr-top__home" href="../">')
                                      .replace('<a class="wr-top__index" href="../">', '<a class="wr-top__index" href="../../">'))


def write_model_page(dst):
    """The model in the browser: copy site/model/ (page, scripts, spec.json, g10spec.json)
    and write paper.json, the paper's default runs the page compares a reader's run with."""
    import json
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(ROOT / "site" / "model", dst, ignore=shutil.ignore_patterns("__pycache__", "*.pyc", ".*"))
    res = json.loads((ROOT / "results" / "results.json").read_text())
    main = res["main"]
    paper = {"about": "The paper's default runs (results.json main.S1_rate_7 and main.S2_rate_7), "
                      "written by scripts/build_site.py for model/index.html. Medians are the 50th percentiles.",
             "n_draws": res["meta"]["n_draws"], "seed": res["meta"]["seed"]}
    for s in ("S1", "S2"):
        m = main[f"{s}_rate_7"]
        paper[s] = {"P_V1": m["P_V1_operating"], "P_V2": m["P_V2_financial"], "P_V3": m["P_V3_social"],
                    "bcr_median": m["bcr"][1], "riders_y10_median": m["riders_y10"][1],
                    "opening_year_median": m["opening_year"][1]}
    (dst / "paper.json").write_text(json.dumps(paper, indent=1) + "\n")


def main(lab_dir):
    out = Path(lab_dir).expanduser().resolve() / "dallas-houston-rail"
    repro_dir = (out / "repro").resolve()
    # Run from inside a shipped repro/ bundle and pointed at its own site, the
    # rmtree below would delete the source it is about to copy. Refuse.
    if ROOT.resolve() == repro_dir or repro_dir in ROOT.resolve().parents:
        raise SystemExit(f"refusing to build into {repro_dir}: it contains this source tree ({ROOT})")
    out.mkdir(parents=True, exist_ok=True)
    subprocess.run([sys.executable, "-I", str(ROOT / "scripts" / "build_site_data.py"), str(out / "data.js")], check=True)
    page = render.render((ROOT / "site" / "study.template.html").read_text())
    assert "{{" not in page
    (out / "index.html").write_text(page)
    paper = render.render((ROOT / "paper" / "paper.template.md").read_text())
    assert "{{" not in paper
    (ROOT / "paper" / "paper.md").write_text(paper)
    (out / "paper.html").write_text(md_page(paper, "Paper"))
    appendix = render.render((ROOT / "paper" / "appendix.md").read_text())
    assert "{{" not in appendix and "[@" not in appendix
    (out / "appendix.html").write_text(md_page(appendix, "Mathematical appendix"))
    shutil.copy(ROOT / "results" / "results.json", out / "results.json")
    write_model_page(out / "model")
    repro = out / "repro"
    if repro.exists():
        shutil.rmtree(repro)
    for d in ("src/hsr", "tests", "scripts", "notes", "paper", "site"):
        shutil.copytree(ROOT / d, repro / d, ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
    (repro / "data" / "processed").mkdir(parents=True)
    for f in sorted((ROOT / "data" / "processed").glob("*.csv")):
        if not f.name.startswith(REPRO_EXCLUDE_DATA):
            shutil.copy(f, repro / "data" / "processed" / f.name)
    # Provenance records (URL, retrieval time, sha256) for every raw file, without
    # the raw files themselves.
    prov = repro / "data" / "raw_provenance"
    for f in sorted((ROOT / "data" / "raw").rglob("*.provenance.json")):
        dst = prov / f.relative_to(ROOT / "data" / "raw")
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(f, dst)
    for f in ("PLAN.md", "pyproject.toml", "README.md", "LICENSE", "CITATION.cff"):
        if (ROOT / f).exists():
            shutil.copy(ROOT / f, repro / f)
    write_repro_index(repro)
    (repro / "results").mkdir()
    shutil.copy(ROOT / "results" / "results.json", repro / "results" / "results.json")
    print("built", out)


if __name__ == "__main__":
    main(sys.argv[1])
