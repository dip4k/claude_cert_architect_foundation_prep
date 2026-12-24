"""Offline unit tests for post-Dec 10, 2026 CCAR-F code helpers and Set 13 exam bank."""

import json
from pathlib import Path

import pytest

from domain1.ts_1_1_multi_tool_agent_loop.main import (
    RESUMPTION_BETA_HEADER,
    build_adaptive_thinking_config,
    build_resumable_headers,
)
from domain3.ts_3_1_claude_code_workflows.main import validate_memory_and_sandbox_config
from domain4.ts_4_3_structured_output_tool_use.main import (
    EXTRACTION_TOOL,
    build_output_config_json_schema,
    build_strict_tool_definition,
)


def test_adaptive_thinking_and_resumable_headers() -> None:
    cfg = build_adaptive_thinking_config("high")
    assert cfg == {
        "thinking": {"type": "adaptive"},
        "output_config": {"effort": "high"},
    }
    with pytest.raises(ValueError):
        build_adaptive_thinking_config("extreme")

    headers = build_resumable_headers()
    assert headers == {"anthropic-beta": RESUMPTION_BETA_HEADER}
    assert headers["anthropic-beta"] == "resumption-2026-10-08"


def test_memory_and_sandbox_validator() -> None:
    ok = validate_memory_and_sandbox_config("# Memory\n- Rule 1\n", ["~/.ssh/*"])
    assert ok["within_limits"] is True
    assert ok["warnings"] == []
    assert ok["sandbox_filesystem_ask"] == ["~/.ssh/*"]

    too_long = "\n".join(f"line {i}" for i in range(205))
    bad = validate_memory_and_sandbox_config(too_long)
    assert bad["within_limits"] is False
    assert any("200 lines" in w for w in bad["warnings"])


def test_output_config_and_strict_tool_definition() -> None:
    schema = {"type": "object", "properties": {"ok": {"type": "boolean"}}, "required": ["ok"]}
    out_cfg = build_output_config_json_schema(schema)
    assert out_cfg == {"format": {"type": "json_schema", "schema": schema}}

    strict_tool = build_strict_tool_definition(EXTRACTION_TOOL)
    assert strict_tool["strict"] is True
    assert strict_tool["input_schema"]["additionalProperties"] is False
    assert "strict" not in EXTRACTION_TOOL


def test_exam_bank_has_400_questions_and_set_13() -> None:
    repo_root = Path(__file__).resolve().parent.parent
    data = json.loads((repo_root / "docs" / "exams-data.json").read_text(encoding="utf-8"))
    assert data["totalQuestions"] == 400
    set_ids = [e["id"] for e in data["exams"]]
    assert "set_13_post_dec2026_updates" in set_ids
