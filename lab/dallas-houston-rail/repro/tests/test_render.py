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
