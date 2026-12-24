"""Parse CCAR-F practice_exam_bank_300 Markdown sets into static web data."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "docs"
BANK_DIR = ROOT / "practice_exam_bank_300"

DOMAIN_NAMES: dict[str, str] = {
    "D1": "Agentic Architecture & Orchestration",
    "D2": "Claude Code Configuration & Workflows",
    "D3": "Prompt Engineering & Structured Output",
    "D4": "Tool Design & MCP Integration",
    "D5": "Context Management & Reliability",
}

Q_HEADER_RE = re.compile(r"^###\s+(?P<id>Q\d+)\.\s*(?P<topic>.*)$")
OPT_RE = re.compile(r"^\*\*(?P<letter>[A-E])\)\*\*\s*(?P<text>.*)$")
INC_RE = re.compile(r"^\s*-\s+\*\*(?P<letters>[A-E](?:(?:\s*[,/&]\s*|\s+and\s+)[A-E])*)\)\*\*\s*(?P<text>.+)$")


def _infer_domain(filename: str, header_text: str) -> str:
    m = re.search(r"domain(\d)", filename, re.IGNORECASE) or re.search(
        r"Domain\s+(\d)", header_text, re.IGNORECASE
    )
    if m:
        return f"D{m.group(1)}"
    return "D1"


def parse_set_markdown(md_path: Path, exam_id: str) -> dict[str, Any]:
    """Parse one practice_exam_bank_300 set Markdown file."""
    text = md_path.read_text(encoding="utf-8")
    lines = text.splitlines()

    title = md_path.stem.replace("_", " ")
    subtitle = ""
    for line in lines[:10]:
        if line.startswith("# "):
            title = line.lstrip("#").strip()
        elif line.startswith("## "):
            subtitle = line.lstrip("#").strip()
            break

    default_domain = _infer_domain(md_path.name, subtitle)
    if subtitle:
        title = f"{title} — {subtitle}"

    questions: list[dict[str, Any]] = []
    cur: dict[str, Any] | None = None
    in_details = False
    in_fence = False
    detail_mode: str | None = None  # "explanation" | "incorrect" | "alert"

    def flush() -> None:
        nonlocal cur
        if cur is not None:
            cur["prompt"] = "\n".join(cur.pop("_prompt_lines")).strip()
            cur["whyCorrect"] = cur["whyCorrect"].strip()
            cur["examHint"] = cur["examHint"].strip()
            questions.append(cur)
            cur = None

    for line in lines:
        stripped = line.strip()

        if stripped.startswith("```"):
            in_fence = not in_fence
            if cur is not None:
                if not in_details and not cur["options"]:
                    cur["_prompt_lines"].append(line)
                elif not in_details and cur["options"]:
                    last_k = list(cur["options"].keys())[-1]
                    cur["options"][last_k] = (cur["options"][last_k] + "\n" + line).strip()
                elif in_details and detail_mode == "explanation":
                    cur["whyCorrect"] += "\n" + line
            continue

        if not in_fence and not in_details:
            qm = Q_HEADER_RE.match(stripped)
            if qm:
                flush()
                qid = qm.group("id")
                topic = qm.group("topic").strip()
                cur = {
                    "id": qid,
                    "domain": default_domain,
                    "domainName": DOMAIN_NAMES.get(default_domain, default_domain),
                    "multiSelect": False,
                    "topic": topic,
                    "_prompt_lines": [],
                    "options": {},
                    "answer": [],
                    "whyCorrect": "",
                    "whyIncorrect": {},
                    "examHint": "",
                }
                detail_mode = None
                continue

            if cur is None:
                continue

            if stripped == "<details>":
                in_details = True
                detail_mode = None
                continue

            om = OPT_RE.match(stripped)
            if om:
                cur["options"][om.group("letter")] = om.group("text").strip()
                continue

            if stripped == "---":
                flush()
                continue

            if cur["options"]:
                if stripped:
                    last_k = list(cur["options"].keys())[-1]
                    sep = "\n" if in_fence or not cur["options"][last_k] else " "
                    cur["options"][last_k] = (cur["options"][last_k] + sep + line).strip()
            else:
                if stripped or cur["_prompt_lines"]:
                    cur["_prompt_lines"].append(line)
        elif in_details and cur is not None:
            if not in_fence and stripped == "</details>":
                in_details = False
                detail_mode = None
                continue
            if stripped.startswith("<summary>"):
                continue
            if stripped.startswith("**Correct Answer:**"):
                ans_raw = stripped.split("**Correct Answer:**", 1)[1].strip()
                cur["answer"] = sorted(
                    [a.strip() for a in re.findall(r"\b([A-E])\b", ans_raw)]
                )
                if len(cur["answer"]) > 1:
                    cur["multiSelect"] = True
                continue
            if stripped.startswith("**Explanation:**"):
                detail_mode = "explanation"
                after = stripped.split("**Explanation:**", 1)[1].strip()
                if after:
                    cur["whyCorrect"] = after
                continue
            if stripped.startswith("**Why other options are incorrect:**"):
                detail_mode = "incorrect"
                continue
            if stripped.startswith("**Anti-Pattern Alert:**"):
                detail_mode = "alert"
                after = stripped.split("**Anti-Pattern Alert:**", 1)[1].strip()
                if after:
                    cur["examHint"] = after
                continue

            if detail_mode == "explanation" and stripped:
                cur["whyCorrect"] = (cur["whyCorrect"] + "\n" + line).strip()
            elif detail_mode == "incorrect":
                im = INC_RE.match(line)
                if im:
                    inc_text = im.group("text").strip()
                    for letter in re.findall(r"[A-E]", im.group("letters")):
                        cur["whyIncorrect"][letter] = inc_text
                elif stripped and cur["whyIncorrect"]:
                    last_k = list(cur["whyIncorrect"].keys())[-1]
                    cur["whyIncorrect"][last_k] += " " + stripped
            elif detail_mode == "alert" and stripped:
                cur["examHint"] = (cur["examHint"] + " " + stripped).strip()

    flush()

    for q in questions:
        if len(q["options"]) < 4:
            raise ValueError(f"{md_path.name}: {q['id']} has < 4 options")
        if not q["answer"]:
            raise ValueError(f"{md_path.name}: {q['id']} missing Correct Answer")

    return {
        "id": exam_id,
        "source": md_path.relative_to(ROOT).as_posix(),
        "title": title,
        "timeLimitMinutes": max(30, len(questions) * 2),
        "questionCount": len(questions),
        "questions": questions,
    }


def build_all_exams() -> dict[str, Any]:
    """Parse all set_*.md files in practice_exam_bank_300/."""
    set_files = sorted(BANK_DIR.glob("set_*.md"))
    exams = [parse_set_markdown(p, p.stem) for p in set_files]
    total = sum(e["questionCount"] for e in exams)
    return {
        "version": "CCAR-F",
        "passingScore": 720,
        "scaleMin": 100,
        "scaleMax": 1000,
        "domains": DOMAIN_NAMES,
        "totalQuestions": total,
        "exams": exams,
    }


def main() -> None:
    DOCS_DIR.mkdir(parents=True, exist_ok=True)
    data = build_all_exams()
    json_text = json.dumps(data, indent=2, ensure_ascii=False)
    (DOCS_DIR / "exams-data.json").write_text(json_text + "\n", encoding="utf-8")
    (DOCS_DIR / "exams-data.js").write_text(
        f"window.CCDVF_EXAMS_DATA = {json_text};\n", encoding="utf-8"
    )
    print(f"Generated {len(data['exams'])} sets ({data['totalQuestions']} total questions):")
    for ex in data["exams"]:
        print(f"  - {ex['id']}: {ex['questionCount']} items ({ex['timeLimitMinutes']} min)")


if __name__ == "__main__":
    main()
