# 📘 `CCAR-F` One-Document Master Notes

Everything you need to pass **Claude Certified Architect – Foundations (`CCAR-F`)** in one clean, plain-English master document. Read this first, then drill the [6 Official Scenarios](./scenarios/MASTER_SCENARIO_PRACTICE.md), [Pre-Exam Rapid Refresher](./PRE_EXAM_REFRESHER.md), and [Practice Exam Bank (`400` items)](./practice_exam_bank_300/README.md).

---

## 0. Exam at a Glance & The 5 Architect Rules

**Logistics:** `60` scenario-based questions · **`120` minutes** (`~2.0` min/item) · Passing score **`720 / 1,000`** · Anchored on **`4` of `6` Official Production Scenarios**.

**Domain Weights:** `D1` Agentic Architecture **`27%`** · `D3` Claude Code & Workflows **`20%`** · `D4` Prompting & Structured Output **`20%`** · `D2` Tool Design & MCP **`18%`** · `D5` Context & Reliability **`15%`**.

**5 Core Architect Rules** *(pick the answer that enforces these deterministically)*:
1. **Loops follow `stop_reason`, never prose:** Keep looping while `stop_reason == "tool_use"`, exit only on `"end_turn"`, and treat `MAX_ITERATIONS` as an emergency ceiling.
2. **Code gates beat prompt warnings:** Enforce identity checks, financial caps, and schema normalization in `PreToolUse` / Python prerequisite gates—prompts fail probabilistically.
3. **Isolate subagent context (`[]`):** Coordinators use hub-and-spoke topology and pass complete facts into every spawned worker; workers never talk peer-to-peer.
4. **Sharp interfaces & typed errors:** Return `isError: false` for valid empty search results (`0` hits) and `isError: true` with `errorCategory` + `isRetryable` for real outages.
5. **Preserve exact Case Facts outside compaction:** Never let conversation summarization erase database IDs, dates, or dollar totals; declare nullable schema fields `["string", "null"]`.

```mermaid
---
config:
  fontFamily: "Arial, sans-serif"
  flowchart:
    padding: 16
---
flowchart LR
    subgraph C["Column A: Control & Context"]
        direction TB
        L1["stop_reason == end_turn"] --> L2["PreToolUse / Code Gates"]
        L2 --> L3["Immutable Case Facts"]
    end
    subgraph T["Column B: Tools & Evals"]
        direction TB
        R1["4-5 Scoped Tools\nRich Descriptions"] --> R2["isError=False on 0 Hits\nNullable JSON Schema"]
    end
```

---

## 1. Domain 1 — Agentic Architecture & Orchestration (`27%`)

- **TS 1.1 Agentic Loops:** Loop strictly on `stop_reason == "tool_use"`; exit on `"end_turn"`. Never inspect chat text (`"I am finished"`) to decide termination.
- **TS 1.2 Coordinator & Hub-and-Spoke Subagents:** Subagents start with zero memory (`[]`). Route all delegation through the coordinator and pass exact facts in every prompt (no peer-to-peer chatter).
- **TS 1.3 Concurrent Spawning:** Include `"Agent"` (formerly `"Task"`) in `allowedTools` and emit multiple subagent calls in a **single turn** to run in parallel.
- **TS 1.4–1.5 Prerequisite Gates & SDK Hooks:** Put mandatory financial/auth prerequisites in **code gates or `PreToolUse` hooks** (block before execution). Use `PostToolUse` only to redact, trim, or normalize returned outputs.
- **TS 1.6 Task Decomposition:** Use **Two-Pass Prompt Chaining** (Pass 1 per-file analysis + Pass 2 cross-file integration) for large reviews instead of dumping `15+` files into one prompt. Use adaptive step discovery for open-ended bugs.
- **TS 1.7 Session Lifecycle:** Use `--resume` when files remain valid, `--fork-session` to test competing approaches, and a **fresh session + structured summary** when tool results go stale after a rebase or large refactor.

---

## 2. Domain 2 — Tool Design & MCP Integration (`18%`)

- **TS 2.1 Rich Descriptions:** Solve tool misrouting by tightening descriptions with expected input formats, positive examples, edge cases, and negative `BOUNDARY` statements (never add external ML routers or merge unrelated tools).
- **TS 2.2 Structured MCP Errors vs. Empty Sets:** On failures, return `isError: true`, category (`transient` / `validation` / `business` / `permission`), and `isRetryable`. On healthy queries matching `0` records, return **`isError: false`** with `"0 matches"`.
- **TS 2.3 Least Privilege & `tool_choice`:** Cap agents at **`4–5` scoped tools** (trim `55`-field CRM dumps down to needed fields). Never force `tool_choice: "any"` or a named tool when **extended thinking** is enabled (`HTTP 400`).
- **TS 2.4 MCP Config & Resources:** Put shared team servers in **`.mcp.json`** using `${ENV_VAR}` secrets, keep personal servers in `~/.claude.json`, and expose static schemas or API docs as **MCP Resources** to avoid wasting tool turns.
- **TS 2.5 Built-in Discovery & Safe Edits:** Search progressively (**`Glob` → `Grep` → chunked `Read`**). If `Edit` fails due to duplicate anchors, widen surrounding context or fall back cleanly to **`Read` + `Write`**.

---

## 3. Domain 3 — Claude Code Configuration & Workflows (`20%`)

- **TS 3.1 `CLAUDE.md` Hierarchy:** Commit shared team rules in `./CLAUDE.md` or `.claude/CLAUDE.md` (`< 200` lines + `@import`), never in personal `~/.claude/CLAUDE.md`. Debug loaded hierarchy with `/memory`.
- **TS 3.2 Commands & Skills:** Put shared team shortcuts in `.claude/commands/`. Use `SKILL.md` with **`context: fork`** and scoped `allowed-tools` so verbose research/discovery does not pollute the main thread.
- **TS 3.3 Path-Specific Rules:** Place convention rules in **`.claude/rules/*.md`** with YAML `paths:` globs (e.g., `**/*.test.tsx`) rather than duplicating `CLAUDE.md` across subdirectories.
- **TS 3.4–3.5 Plan Mode & Refinement:** Use **Plan Mode** for multi-file or ambiguous architectural changes, and **Direct Execution** for obvious 1-file fixes. Refine outputs using `2–3` concrete input/output examples and the **Interview Pattern** (`AskUserQuestion` with concrete choices).
- **TS 3.6 Headless CI Automation:** Run non-interactive CI checks with `claude -p "..." --output-format json`, and review code in an **independent fresh session** (never same-chat self-review).

---

## 4. Domain 4 — Prompt Engineering & Structured Output (`20%`)

- **TS 4.1 Explicit Criteria:** Replace vague instructions (`"be careful"`) with crisp categorical rubrics and explicit negative boundaries to cut false positives.
- **TS 4.2 Few-Shot Examples:** Include `2–4` targeted input/output pairs covering tricky edge cases so formatting and reasoning stay consistent.
- **TS 4.3 Structured Output via `tool_use`:** Enforce JSON schemas deterministically and declare non-guaranteed attributes **nullable (`["string", "null"]`)** so Claude reports `null` instead of fabricating values.
- **TS 4.4 Validation & Retry Loops:** Send targeted schema/arithmetic error feedback on fixable validation errors, and fail fast when the underlying source document lacks the required facts.
- **TS 4.5 Message Batches API:** Use Batches (`50%` off, `<= 24h` window, reconciled via `custom_id`) for async bulk workloads—**never** for blocking CI pull-request checks or interactive user turns.
- **TS 4.6 Multi-Pass Review:** Run Pass 1 file-level checks plus Pass 2 integration checks in independent reviewer contexts.

---

## 5. Domain 5 — Context Management & Reliability (`15%`)

- **TS 5.1 Immutable Case Facts:** Trim bloated tool outputs early and pin authoritative IDs, amounts, and SLA rules in a structured **Case Facts** block outside compacted summaries.
- **TS 5.2 Escalation Patterns:** Escalate immediately when a user explicitly asks for a human or triggers a policy block; ask proactive clarifying questions when lookups tie on multiple matches.
- **TS 5.3 Error Propagation & Coverage:** Synthesize partial coverage manifests clearly—separate `VALID_EMPTY` (`0` hits) from `UPSTREAM_FAILURE` (timeout/outage) so missing sources are disclosed honestly.
- **TS 5.4 Codebase Exploration:** Use scratchpad files, Explore subagents, and structured manifests to recover cleanly across long exploration sessions.
- **TS 5.5 Human Review Calibration:** Route edge cases for review and maintain a **`5–10%` stratified sample** of high-confidence extractions to detect silent drift.
- **TS 5.6 Provenance & Uncertainty:** Attach timestamps and source citations; preserve conflicting authoritative numbers **side by side** instead of averaging them.

---

## 6. The 6 Official Production Scenarios (`4` Selected on Exam)

| Scenario | Core Patterns Tested | SLA Target |
|---|---|---|
| **1. Customer Support Agent** (`D1, D2, D5`) | Programmatic auth prerequisite gate before refunds; immediate human escalation; trim 55 CRM fields → 4; Case Facts | `>= 80%` FCR, `< 2.5s` turn |
| **2. Code Gen with Claude Code** (`D3, D5`) | `.claude/rules/*.md` `paths:` globs; Plan Mode for multi-file; Interview Pattern; `context: fork` skills | `< 40k` tokens, `0` assumptions |
| **3. Multi-Agent Research** (`D1, D2, D5`) | Single-turn concurrent `Agent` calls; isolated `[]` subagents; `VALID_EMPTY` vs. `UPSTREAM_FAILURE`; no averaging conflicts | `< 20s` turn, `100%` cited |
| **4. Developer Productivity** (`D1, D2, D3`) | `Glob` → `Grep` → chunked `Read`; `Edit` fallback to `Read+Write`; MCP Resources for schemas; `4–5` scoped tools | `< 15k` exploration tokens |
| **5. Claude Code in CI** (`D3, D4`) | Headless `-p` + `--output-format json`; Two-Pass Review; never Batch API on blocking PRs; negative boundaries | `< 3m` PR review |
| **6. Structured Extraction** (`D4, D5`) | Schema via `tool_use`; `["string", "null"]` fields; targeted retry feedback; confidence calibration + `10%` sample | `>= 85%` STP, `0` hallucinations |

---

## 7. Quick Verification Checklist

- [ ] Practice all `6` scenarios in [MASTER_SCENARIO_PRACTICE.md](./scenarios/MASTER_SCENARIO_PRACTICE.md).
- [ ] Run rapid warmups with [QUICK_REFERENCE.md](./QUICK_REFERENCE.md), [PRE_EXAM_REFRESHER.md](./PRE_EXAM_REFRESHER.md), and [EXAM_DISTRACTORS_PLAYBOOK.md](./EXAM_DISTRACTORS_PLAYBOOK.md).
- [ ] Drill timed items in the [Browser Exam Simulator](./docs/README.md).
