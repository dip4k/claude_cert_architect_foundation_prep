# ⚡ CCAR-F Quick-Reference Cheat Sheet

> **One-page architectural reference** for the **Claude Certified Architect – Foundations (CCAR-F)** exam (`720 / 1000` passing score · `60` scenario-based questions · `120` minutes · `4` of `6` production scenarios).

---

## 📊 1. Exam Domains & Weights

| Domain | Topic | Weight | ~Questions | Core Architectural Focus |
| :---: | :--- | :---: | :---: | :--- |
| **D1** | Agentic Architecture & Orchestration | **27%** | ~16 | `stop_reason` loops, hub-and-spoke subagents, `PreToolUse`/`PostToolUse` hooks, two-pass decomposition, session fork/resume |
| **D2** | Tool Design & MCP Integration | **18%** | ~11 | Descriptions as interfaces, structured MCP `isError` contracts, least privilege (4–5 tools), `tool_choice`, `.mcp.json`, `Glob→Grep→Read` |
| **D3** | Claude Code Configuration & Workflows | **20%** | ~12 | `CLAUDE.md` hierarchy & `@import`, `.claude/rules/*.md` path globs, `context: fork` skills, Plan Mode vs Direct, `-p` headless CI |
| **D4** | Prompt Engineering & Structured Output | **20%** | ~12 | Explicit rubrics + negative boundaries, 2–4 few-shot examples, `tool_use` JSON + nullable fields, retry feedback, Batch API, two-pass review |
| **D5** | Context Management & Reliability | **15%** | ~9 | Immutable Case Facts layer, output trimming, immediate escalation, `VALID_EMPTY` vs `UPSTREAM_FAILURE`, 5–10% stratified sampling, provenance |

---

## 🏗️ 2. Domain 1 — Agentic Loops, Hooks & Multi-Agent Patterns

| Pattern | When to Use | Key Rule / Anti-Pattern |
| :--- | :--- | :--- |
| **Agentic Loop Termination** | Multi-turn tool execution | Terminate deterministically on `stop_reason == "end_turn"`; continue on `stop_reason == "tool_use"`. Never parse natural language ("I'm done") or cap at 1 turn. |
| **Hub-and-Spoke Topology** | Multi-agent research or synthesis | Coordinator manages isolated subagents; **zero** peer-to-peer subagent chatter. |
| **Concurrent Subagents** | Independent sub-tasks in one turn | Emit multiple `Agent` (formerly `Task`) tool calls in a **single** assistant turn, passing structured metadata explicitly because subagents start with isolated context. |
| **Prerequisite Enforcement** | Auth, compliance, or financial gates | Use **programmatic code gates / `PreToolUse` hooks**—never rely on `CRITICAL: NEVER DO X` prompt text alone. |
| **PostToolUse Hooks** | Normalization & PII/format cleanup | Normalize raw tool outputs (dates, currencies, trimmed fields) before the model consumes them. |
| **Task Decomposition** | 20+ files or large refactors | Split into **Pass 1 (per-file local)** + **Pass 2 (cross-file integration)** to avoid attention dilution; never "just increase `max_tokens`". |
| **Session Management** | Long or branching work | Use `--resume` for continuation, `fork_session` for branching, and inject structured summaries rather than replaying stale full transcripts. |

---

## 🔧 3. Domain 2 — Tool Design, `tool_choice` & MCP

- **Tool Descriptions as Interfaces:** Include explicit input formats, example queries, edge cases, and negative boundaries (*"use X for A; do NOT use X for B"*). Fix misrouting by clarifying descriptions—not by training an ML router.
- **Least Privilege:** Give each agent only the **4–5 tools** it needs for its role.
- **`tool_choice` & Thinking Modes (`4.5` vs. `4.7+`/`5.x`):**
  - On `Claude 4.7+` and `5.x`, use `thinking={"type": "adaptive"}` with `output_config={"effort": "low" | "medium" | "high"}` (manual `budget_tokens`, `temperature`, `top_p`, `top_k`, and assistant prefill return `HTTP 400`).
  - `"auto"` (or `"none"`) is required whenever extended or adaptive `thinking` is enabled.
  - `"any"` and `{"type": "tool", "name": "..."}` force tool execution and are incompatible with `thinking` (returning `HTTP 400`).
- **MCP Structured Errors & SDK (`mcp>=2.0.0`):** Build servers with `MCPServer` (`from mcp.server import MCPServer`, replacing `FastMCP`) and connect remotely via `streamable_http_client` with OAuth 2.1 and `Origin` checks. Return `isError: true` with error category (`transient`, `validation`, `business`) and `retryable` boolean, and never return an empty list `[]` on timeout or upstream outage.
- **MCP Configuration:** `.mcp.json` supports `${ENV_VAR}` expansion; use **MCP Resources** (`docs://...`) for deterministic, read-only context retrieval.
- **Built-in Codebase Tools:** Progressive discovery **`Glob` → `Grep` → chunked `Read`**. Use surgical `Edit`; on edit collision/mismatch, fall back to `Read` + `Write`.

---

## 💻 4. Domain 3 — Claude Code Configuration & CI/CD

| Mechanism | Scope / Location | Purpose |
| :--- | :--- | :--- |
| **User Memory** | `~/.claude/CLAUDE.md` | Personal preferences across all repos |
| **Project Memory** | `.claude/CLAUDE.md` or `./CLAUDE.md` | Team-shared repo conventions; supports `@import` modularity |
| **Path-Specific Rules** | `.claude/rules/*.md` (YAML `paths:` glob) | Conditional conventions loaded only when matching files are touched |
| **Slash Commands & Skills** | `.claude/commands/`, `.claude/skills/` | Reusable workflows; set `context: fork` + `allowed-tools` for isolated execution |
| **Plan Mode vs Direct** | Interactive CLI | **Plan Mode** for multi-file architectural refactors; **Direct** for single-file targeted fixes |
| **Iterative Refinement** | Ambiguous requirements | Test-driven iteration, 2–3 concrete I/O examples, **Interview Pattern** (ask with selectable options) |
| **Headless CI/CD** | GitHub Actions / CI runners | Always pass **`claude -p "..." --output-format json`** to prevent stdin hangs; use fresh independent instances for code review |

---

## 🎯 5. Domain 4 — Prompting, Structured Output & Batch API

- **Explicit Criteria + Negative Boundaries:** Define concrete yes/no rubrics and explicitly state what *not* to flag to cut false positives (e.g., ignore test fixtures in security scans).
- **Few-Shot Prompting:** Provide **2–4 targeted input/output pairs** demonstrating reasoning and edge cases (don't split one document into 2 separate API calls when 1 call with examples disambiguates fields).
- **Guaranteed JSON (`output_config.format` & `tool_use`):** Enforce strict JSON compliance via `output_config={"format": {"type": "json_schema", "schema": ...}}` (with `additionalProperties: false`) or a `tool_use` `input_schema` (never rely on `temperature: 0` or a second cleanup LLM call).
- **Prevent Hallucinations in Schemas:** Make non-guaranteed fields nullable (`["string", "null"]`), allow empty arrays (`[]`) for optional lists, and add `"unclear"` for ambiguous/sarcastic cases.
- **Model Tiering & Lifecycle:** Match Haiku, Sonnet, and Opus to latency/accuracy SLAs, watch for `claude-haiku-5-5`'s `5x` price cliff above `100K` input tokens, and track retirements (`claude-sonnet-4-5-20250929` retired `2026-11-30`, and `claude-opus-4-5-20251101` retires `2027-01-22`).
- **Validation & Retry Loops:** Retry with **targeted error feedback** on schema or arithmetic errors; **fast-fail** when source facts are missing.
- **Message Batches API:** **50% cost discount**, up to **24-hour** turnaround, tracks items via `custom_id`. Pre-fetch external CRM/DB data before submitting. **Never** use Batch API for blocking PR checks or interactive loops.
- **Multi-Pass Review:** Open a **fresh, independent** Claude instance to review generated code (Pass 1: file-level correctness; Pass 2: cross-file integration).

---

## 🛡️ 6. Domain 5 — Context Management & Reliability

- **Context Management & Compaction:** Pair `clear_tool_uses_20250919` with on-demand `compact-2026-09-04` (never combine pruning with threshold `compact-2026-01-12`, which returns `HTTP 400`).
- **Immutable Case Facts Layer:** Pin exact IDs, dollar amounts, dates, and policy constraints in a structured state block **outside** summarized/compacted conversation history; aggressively trim verbose raw tool payloads (e.g., 55 CRM fields → 4 needed attributes).
- **Escalation & Ambiguity:** Escalate **immediately** when the user demands a human; ask a proactive clarifying question when multiple records tie (never guess).
- **Error Propagation & Coverage:** Separate `VALID_EMPTY` (0 matches) from `UPSTREAM_FAILURE` (timeout/5xx) and synthesize a coverage manifest so gaps are visible.
- **Large Codebase Exploration:** Use a scratchpad / `Explore` subagent and structured recovery manifests across long sessions.
- **Human Review Calibration:** Do **not** trust self-reported LLM confidence scores alone; route edge cases and run **5–10% stratified random sampling** on high-confidence extractions.
- **Provenance & Uncertainty:** Attach timestamps and source citations; **never average conflicting numbers**—present both values side-by-side with their sources.

---

## 🎬 7. The 6 Production Scenarios (SLAs at a Glance)

| Scenario | Primary Domains | Key SLA / Target | Core Pattern |
| :--- | :---: | :--- | :--- |
| **1. Customer Support Agent** | D1, D2, D5 | ≥ 80% FCR, < 2.5s turn latency | Auth gate before refund, immediate escalation, Case Facts layer |
| **2. Code Generation (Claude Code)** | D3, D5 | < 40k context tokens, 0 assumptions | `.claude/rules/*.md`, Plan Mode, Interview Pattern, `context: fork` |
| **3. Multi-Agent Research** | D1, D2, D5 | < 20s turn latency, 100% cited | Concurrent `Agent` (`Task`) spawn, `VALID_EMPTY` vs `UPSTREAM_FAILURE` |
| **4. Developer Productivity** | D1, D2, D3 | < 15k exploration tokens | `Glob → Grep → Read`, `Edit` → `Read+Write`, MCP Resources |
| **5. CI/CD Automation** | D3, D4 | < 3m PR review latency | `claude -p --output-format json`, Two-Pass Review, no Batch API |
| **6. Structured Data Extraction** | D4, D5 | ≥ 85% STP, 0 fabricated facts | `tool_use` JSON, nullable fields, 5–10% stratified sampling |
