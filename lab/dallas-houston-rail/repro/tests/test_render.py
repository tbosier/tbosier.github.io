"""C4.2: every number in the paper and the page comes from results.json, and
every token resolves."""
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))


@pytest.mark.skipif(not (ROOT / "results" / "results.json").exists(), reason="run scripts/run_all.py first")
@pytest.mark.parametrize("template", ["site/study.template.html", "paper/paper.template.md"])
def test_templates_render_completely(template):
    import render
    out = render.render((ROOT / template).read_text())
    assert "{{" not in out and "}}" not in out


def test_unknown_path_is_an_error():
    import render
    with pytest.raises(KeyError):
        render.render("{{main.no_such_scenario.bcr.1|f2}}")


def test_citations_number_in_order_of_first_use(tmp_path, monkeypatch):
    import render
    refs = {"a": {"key": "a", "authors": "A", "title": "T1", "publisher": "P", "date": "2020", "url": "", "accessed": ""},
            "b": {"key": "b", "authors": "B", "title": "T2", "publisher": "", "date": "", "url": "http://x", "accessed": "2026-12-03"}}
    monkeypatch.setattr(render, "load_refs", lambda: refs)
    out = render.render("x [@b] y [@a; @b] z\n{{@references}}")
    assert "x [[1](#ref-1)] y [[2](#ref-2), [1](#ref-1)] z" in out
    assert '1. <span id="ref-1"></span>B. T2. <http://x> Accessed 2026-12-03.' in out
    assert '2. <span id="ref-2"></span>A (2020). T1. P.' in out


def test_unknown_citation_is_an_error(monkeypatch):
    import render
    monkeypatch.setattr(render, "load_refs", lambda: {})
    with pytest.raises(KeyError):
        render.render("[@nope]")


def test_include_pastes_file_before_tokens(tmp_path, monkeypatch):
    import render
    monkeypatch.setattr(render, "load_refs", lambda: {})
    p = render.ROOT / "paper" / "sections"
    p.mkdir(exist_ok=True)
    f = p / "_test_include.md"
    f.write_text("inner {{@include paper/sections/_test_include2.md}}")
    (p / "_test_include2.md").write_text("deep")
    try:
        assert render.render("a {{@include paper/sections/_test_include.md}} b") == "a inner deep b"
    finally:
        f.unlink(); (p / "_test_include2.md").unlink()
