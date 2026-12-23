"""Bundle CCAR-F Markdown guides, scenarios, and Jupyter notebooks into docs/wiki-data.js."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "docs"


def _collect_domain_items(domain_dir: str) -> list[str]:
    base = ROOT / domain_dir
    items: list[str] = []
    for name in ("README.md", "KEY_CONCEPTS.md", "CHEATSHEET.md"):
        if (base / name).exists():
            items.append(f"{domain_dir}/{name}")
    for sub in sorted(base.glob("ts_*")):
        if sub.is_dir():
            nb = sub / f"{sub.name}.ipynb"
            if nb.exists():
                items.append(nb.relative_to(ROOT).as_posix())
    return items


def _collect_scenario_items() -> list[str]:
    base = ROOT / "scenarios"
    items: list[str] = []
    for name in ("README.md", "MASTER_SCENARIO_PRACTICE.md"):
        if (base / name).exists():
            items.append(f"scenarios/{name}")
    for sub in sorted(base.glob("scenario_*")):
        if sub.is_dir():
            guide = sub / "SCENARIO_GUIDE.md"
            nb = sub / "scenario_workbench.ipynb"
            if guide.exists():
                items.append(guide.relative_to(ROOT).as_posix())
            if nb.exists():
                items.append(nb.relative_to(ROOT).as_posix())
    return items


SECTIONS: list[tuple[str, str, list[str]]] = [
    (
        "overview",
        "Overview & Blueprint",
        [
            "README.md",
            "EXAM_BLUEPRINT.md",
            "EXAM_DISTRACTORS_PLAYBOOK.md",
            "EXAM_REFRESHER.md",
            "PROGRESS.md",
            "practice_exam_bank_300/README.md",
        ],
    ),
    ("domain1", "D1: Agentic Architecture", _collect_domain_items("domain1")),
    ("domain2", "D2: Tool Design & MCP", _collect_domain_items("domain2")),
    ("domain3", "D3: Claude Code & Workflows", _collect_domain_items("domain3")),
    ("domain4", "D4: Prompting & Structured Output", _collect_domain_items("domain4")),
    ("domain5", "D5: Context & Reliability", _collect_domain_items("domain5")),
    ("scenarios", "Production Scenarios (1–6)", _collect_scenario_items()),
]


def _friendly_sidebar_title(rel: str, raw_title: str, path: Path) -> str:
    """Create concise, scannable sidebar titles for CCAR-F domains and scenarios."""
    if rel.startswith("domain"):
        if path.name == "README.md":
            return "📖 Domain Overview"
        if path.name == "KEY_CONCEPTS.md":
            return "💡 Key Concepts"
        if path.name == "CHEATSHEET.md":
            return "⚡ Cheatsheet"
        if path.suffix == ".ipynb":
            short = re.sub(r"^Task Statement\s+", "", raw_title, flags=re.IGNORECASE).strip()
            return short
    if rel.startswith("scenarios/scenario_"):
        m = re.match(r"scenarios/scenario_(\d+)_([^/]+)/", rel)
        if m:
            num = m.group(1)
            slug = m.group(2).replace("_", " ").title()
            if path.name == "SCENARIO_GUIDE.md":
                return f"🎬 S{num}: {slug} Guide"
            if path.name == "scenario_workbench.ipynb":
                return f"🧪 S{num}: {slug} Lab"
    return raw_title
def _extract_md_title(content: str, fallback: str) -> str:
    for line in content.splitlines():
        if line.startswith("# "):
            title = line.lstrip("#").strip()
            title = re.sub(r"^[^\w`]+", "", title).strip()
            return title.replace("`", "")
    return fallback


def _parse_notebook(nb_path: Path) -> dict[str, Any]:
    raw = json.loads(nb_path.read_text(encoding="utf-8"))
    cells_out: list[dict[str, Any]] = []
    title = nb_path.stem

    for cell in raw.get("cells", []):
        ctype = cell.get("cell_type", "code")
        source = "".join(cell.get("source", []))
        if ctype == "markdown":
            if title == nb_path.stem:
                for line in source.splitlines():
                    if line.startswith("# "):
                        title = line.lstrip("#").strip()
                        title = re.sub(r"^[^\w`]+", "", title).strip().replace("`", "")
                        break
            cells_out.append({"type": "markdown", "source": source})
        elif ctype == "code":
            outputs_text: list[str] = []
            for out in cell.get("outputs", []):
                if "text" in out:
                    outputs_text.append("".join(out["text"]))
                elif "data" in out and "text/plain" in out["data"]:
                    val = out["data"]["text/plain"]
                    outputs_text.append("".join(val) if isinstance(val, list) else str(val))
            cells_out.append(
                {
                    "type": "code",
                    "source": source,
                    "output": "\n".join(outputs_text).strip(),
                }
            )

    return {
        "kind": "notebook",
        "title": title,
        "cells": cells_out,
    }


def build_wiki_data() -> dict[str, Any]:
    """Collect all configured Markdown and Notebook pages into a structured wiki index."""
    sections_out: list[dict[str, Any]] = []
    pages_by_path: dict[str, dict[str, Any]] = {}

    for sec_id, sec_title, rel_paths in SECTIONS:
        sec_items: list[dict[str, str]] = []
        for rel in rel_paths:
            path = ROOT / rel
            if not path.exists():
                continue

            if path.suffix == ".ipynb":
                parsed = _parse_notebook(path)
                sidebar_title = _friendly_sidebar_title(rel, parsed["title"], path)
                page_obj: dict[str, Any] = {
                    "path": rel,
                    "sectionId": sec_id,
                    "sectionTitle": sec_title,
                    "kind": "notebook",
                    "title": sidebar_title,
                    "cells": parsed["cells"],
                }
            else:
                md_text = path.read_text(encoding="utf-8")
                raw_title = _extract_md_title(md_text, path.stem)
                sidebar_title = _friendly_sidebar_title(rel, raw_title, path)
                page_obj = {
                    "path": rel,
                    "sectionId": sec_id,
                    "sectionTitle": sec_title,
                    "kind": "markdown",
                    "title": sidebar_title,
                    "content": md_text,
                }

            pages_by_path[rel] = page_obj
            if path.suffix == ".ipynb" and path.parent.name.startswith("ts_"):
                readme_alias = (path.parent / "README.md").relative_to(ROOT).as_posix()
                pages_by_path[readme_alias] = page_obj
            sec_items.append({"path": rel, "title": page_obj["title"], "kind": page_obj["kind"]})

        if sec_items:
            sections_out.append({"id": sec_id, "title": sec_title, "items": sec_items})

    return {
        "sections": sections_out,
        "pages": pages_by_path,
        "pageCount": len(pages_by_path),
        "pythonFiles": {},
    }


def main() -> None:
    DOCS_DIR.mkdir(parents=True, exist_ok=True)
    data = build_wiki_data()
    js_path = DOCS_DIR / "wiki-data.js"
    json_text = json.dumps(data, ensure_ascii=False)
    js_path.write_text(f"window.CCDVF_WIKI_DATA = {json_text};\n", encoding="utf-8")
    size_kb = js_path.stat().st_size / 1024
    print(f"Generated wiki-data.js: {data['pageCount']} pages ({size_kb:.1f} KB)")


if __name__ == "__main__":
    main()
