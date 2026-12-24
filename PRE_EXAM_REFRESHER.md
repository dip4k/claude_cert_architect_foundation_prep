# ⏱️ CCAR-F Pre-Exam Rapid Refresher (15–30 Minutes)

> **Last-minute exam-day warm-up** for the **Claude Certified Architect – Foundations (CCAR-F)** exam (`720 / 1000` passing · `60` questions · `120` minutes = `2.0 min/question`).

---

## 1. First 5 Minutes — Exam Weights & Core Mechanics

- **Domain Weights:** **D1 Agentic Architecture (27%)** · **D3 Claude Code (20%)** · **D4 Prompting & Output (20%)** · **D2 Tool Design & MCP (18%)** · **D5 Context & Reliability (15%)**.
- **Top 2 Domains = 47% of the exam** (D1 + D3/D4). Never rush D1 loop/hook questions or D4 schema/batch questions.
- **4 of 6 Official Scenarios** anchor the exam: Customer Support, Code Generation, Multi-Agent Research, Developer Productivity, CI/CD Automation, and Structured Data Extraction.

---

## 2. Next 10 Minutes — High-Yield Architectural Decision Rules

When you see a production symptom in a question stem, map it immediately:

| Symptom in Question Stem | Root Cause | Pick This Architecture |
| :--- | :--- | :--- |
| Agent stops early or loops forever | Parsing text instead of `stop_reason` | Loop while `stop_reason == "tool_use"`, and exit on `"end_turn"`. |
| Agent skips auth or exceeds refund cap | Relying on prompt text (`CRITICAL: ...`) | Programmatic gate / `PreToolUse` hook in code |
| Subagents miss context or chat directly | Shared noisy history / peer chatter | Hub-and-spoke coordinator + explicit metadata + concurrent `Agent` (`Task`) calls |
| Model picks the wrong tool | Ambiguous/overlapping tool descriptions | Rewrite tool descriptions with input formats, examples, and boundaries |
| `HTTP 400` on `thinking` + `tool_choice` or `5.x` upgrade | Invalid API parameter combination | Use `tool_choice: "auto"` (or `"none"`) with `thinking`, and on `4.7+`/`5.x` use `thinking={"type": "adaptive"}` + `output_config.effort` (no `budget_tokens`, `temperature`, or prefill) |
| `HTTP 400` on pruning + threshold compaction | Incompatible context edits | Pair `clear_tool_uses_20250919` with `compact-2026-09-04` (never `compact-2026-01-12`) |
| Upstream API timeout looks like "0 results" | Returning `[]` on error | Return MCP `isError: true` + category + `retryable` flag + coverage warning |
| CI pipeline hangs waiting for input | Interactive `claude` without print flag | `claude -p "..." --output-format json` |
| Code review misses cross-file bugs or defends own code | Same-session review / attention dilution | Use a fresh independent instance with Two-Pass Review (file-level → integration). |
| Extracted JSON invents plausible values | Non-nullable required schema fields | `tool_use` schema with `["string", "null"]`, `[]` lists, and `"unclear"` enum |
| Exact order IDs/amounts lost after long chat | Prose compaction overwrote numbers | Immutable **Case Facts** block outside summarized history + trim raw payloads |
| Blocking PR check uses Batch API | 24-hour async SLA | Use synchronous Messages API for blocking CI, and reserve Batch API (50% off) for 24h offline jobs. |
| Two sources report conflicting metrics | Model averages them into fake number | Preserve both numbers side-by-side with timestamps and source citations |

---

## 3. Next 5 Minutes — Red-Flag Distractors to Eliminate Immediately

Cross out any option that suggests:
1. **Adding a second LLM call just to convert prose into JSON** → Use `output_config.format` or `tool_use` + `tool_choice` on the first call.
2. **Setting `temperature: 0` to guarantee JSON schema compliance** → `temperature: 0` does not enforce JSON structure and returns `HTTP 400` with thinking or on `4.7+`/`5.x` models.
3. **Increasing `max_tokens` to fix missed bugs across 20+ files** → Split into 2 passes or isolated subagents.
4. **Asking the same Claude session to review its own output** → Use a fresh, separate Claude instance.
5. **Filtering extractions using self-reported confidence `< 85%` alone** → Calibrate with explicit rubrics and **5–10% stratified random sampling**.
6. **Returning `[]` when a downstream service times out** → Surface `UPSTREAM_FAILURE` distinctly from `VALID_EMPTY`.

---

## 4. Final 5 Minutes — 3-Pass Exam Pacing Plan

| Pass | Time Window | Goal |
| :--- | :---: | :--- |
| **Pass 1** | `0:00 – 1:15` | Answer all clear questions at ~`1.25 min/question`, and flag dense multi-turn or code stems for Pass 2. |
| **Pass 2** | `1:15 – 1:45` | Work through flagged questions by eliminating red-flag distractors first. |
| **Pass 3** | `1:45 – 2:00` | Verify every question is answered (no blank items) and double-check `"Select TWO"` constraints. |

> **Need deeper detail?** Open [Quick-Reference Cheat Sheet](./QUICK_REFERENCE.md), [Exam Distractors Playbook](./EXAM_DISTRACTORS_PLAYBOOK.md), or [Complete Exam Refresher](./EXAM_REFRESHER.md).
