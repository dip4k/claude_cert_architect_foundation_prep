# Domain 5: Context Management and Reliability (15% of the Exam)

Domain 5 represents **15%** of the **Claude Certified Architect – Foundations (CCAR-F)** exam (D1 27%, D2 18%, D3 20%, D4 20%, **D5 15%**). It focuses on keeping context accurate across long multi-turn sessions, handling graceful escalations and ambiguity, surviving errors across multi-agent workflows, managing large-codebase exploration, calibrating confidence for human review, and preserving provenance and uncertainty in synthesis.

> 📖 **Deep Dive Master Guide**: For exhaustive technical explanations, architecture diagrams, sequence flows, gotchas, to-remember points, and practical scenario questions & answers, see [KEY_CONCEPTS.md](KEY_CONCEPTS.md).
>
> ⚡ **Quick revision**: [CHEATSHEET.md](CHEATSHEET.md) (question wording to answer, look-alike pairs, exact values, elimination filters).

---

## 🧠 How to Master Domain 5 (5 Clear Steps)

> **1. Simple Picture (Mental Model)** → **2. Architectural Why** → **3. Working Code / Schema** → **4. Exam Traps & Wrong Answers** → **5. Memory Hook**

```mermaid
flowchart LR
    M1["1. Simple Picture<br>Everyday physical metaphor<br>Why the problem is hard"] --> M2["2. Why It Matters<br>Context drift & blind spots<br>Comparing failure models"]
    M2 --> M3["3. Working Code & Schemas<br>Case facts & tool trimming<br>Stratified audit sampling"]
    M3 --> M4["4. Exam Traps & Tricky Options<br>Why wrong answers tempt you<br>Root Cause vs Symptom"]
    M4 --> M5["5. Quick Memory Hook<br>One-line exam rules<br>Self-check checklists"]
```

---

## 🏛️ Everyday Metaphors: Foundational Mental Models

| Task Statement | Topic | Everyday Physical Metaphor | Why Naive Approaches Fail | Correct Architectural Pattern |
| :--- | :--- | :--- | :--- | :--- |
| **TS 5.1** | **Context Preservation** | **Executive Briefing Folder** | As a meeting goes on, oral summaries turn "\$142.50 on March 12" into "a recent charge"; details vanish. | **Case Facts Block Outside Summary**: Store transactional IDs, amounts, and dates in a dedicated top-level block passed alongside history ([TS 5.1](ts_5_1_context_preservation/README.md)). |
| **TS 5.2** | **Escalation & Ambiguity** | **Floor Manager Escalation** | Guessing customer intent from vague sentiment leads to arguing or acting on the wrong customer account. | **Rule-Based Triggers & Disambiguation**: Hand off immediately on explicit human request; ask for more IDs on multi-match ([TS 5.2](ts_5_2_escalation_and_provenance/README.md)). |
| **TS 5.3** | **Multi-Agent Errors** | **Weather Station Telemetry** | Reporting "0 mm rainfall" when the sensor was unplugged misleads forecasters into thinking it was sunny. | **Failure vs Valid Empty + Coverage Notes**: Return structured error type and query; annotate coverage gaps in synthesis ([TS 5.3](ts_5_3_error_propagation_coverage/README.md)). |
| **TS 5.4** | **Large Codebases** | **Detective's Caseboard** | Relying on mental memory during a 20-file investigation leads to confabulation and lost filenames. | **Scratchpad Files & `/compact`**: Write intermediate discoveries to disk; use subagents for deep dives and manifests for recovery ([TS 5.4](ts_5_4_scratchpads_and_human_review/README.md)). |
| **TS 5.5** | **Confidence & Review** | **Factory Quality Spot-Check** | Celebrating 97% factory yield hides the fact that 30% of rare specialized parts were cracked. | **Stratified Random Sampling**: Audit 5–10% across every subgroup and calibrate confidence on labelled sets before gating ([TS 5.5](ts_5_5_human_review_calibration/README.md)). |
| **TS 5.6** | **Provenance & Synthesis** | **Historical Ledger with Citations** | Averaging two conflicting dates or numbers invents a third fake number that neither historical record supports. | **Claim-to-Source Mapping & Side-by-Side Attribution**: Preserve source and timestamp; present conflicting data side-by-side ([TS 5.6](ts_5_6_provenance_and_uncertainty/README.md)). |

---

## 🗺️ Study Order & Task Statements at a Glance

Some folder names mix topics. **Folder names stay unchanged** (tests import them). Each guide follows the **official task statement**.

**Suggested path:** 5.1 → 5.4 (context) → 5.2 → 5.5 (human involvement) → 5.3 → 5.6 (multi-agent reliability and sources).

```mermaid
flowchart LR
    subgraph Context ["Keep context accurate"]
        T51["TS 5.1<br>Case facts + trimming"]
        T54["TS 5.4<br>Scratchpad + manifest"]
    end
    subgraph Humans ["Involve humans well"]
        T52["TS 5.2<br>Escalation + ambiguity"]
        T55["TS 5.5<br>Review + calibration"]
    end
    subgraph MultiAgent ["Reliable multi-agent output"]
        T53["TS 5.3<br>Structured errors + coverage"]
        T56["TS 5.6<br>Provenance + uncertainty"]
    end
    T51 --> T54
    T52 --> T55
    T53 --> T56
```

| Order | Official Task Statement & Links | Core Focus | Key Exam Trap | Scenarios |
|:---:|---|---|---|---|
| **1** | **TS 5.1** Context across long interactions<br>[README](ts_5_1_context_preservation/README.md) · [Notebook](ts_5_1_context_preservation/ts_5_1_context_preservation.ipynb) · [Code](ts_5_1_context_preservation/main.py) | Case facts outside summary; trim tool output; key findings first; structured subagent output. | Trusting summaries to preserve exact IDs, amounts, and dates. | 1, 3 |
| **2** | **TS 5.2** Escalation and ambiguity *(folder `ts_5_2_escalation_and_provenance`)*<br>[README](ts_5_2_escalation_and_provenance/README.md) · [Notebook](ts_5_2_escalation_and_provenance/ts_5_2_escalation_and_provenance.ipynb) · [Code](ts_5_2_escalation_and_provenance/main.py) | Escalate on human request, policy gap, or no progress; ask when many matches. | Escalating from sentiment/confidence, or guessing an account. | 1 |
| **3** | **TS 5.3** Multi-agent error propagation<br>[README](ts_5_3_error_propagation_coverage/README.md) · [Notebook](ts_5_3_error_propagation_coverage/ts_5_3_error_propagation_coverage.ipynb) · [Code](ts_5_3_error_propagation_coverage/main.py) | Structured error context; local transient retry; failure vs valid empty; coverage notes. | Treating an access failure as empty success, or aborting all work. | 3 |
| **4** | **TS 5.4** Large-codebase context *(folder `ts_5_4_scratchpads_and_human_review`)*<br>[README](ts_5_4_scratchpads_and_human_review/README.md) · [Notebook](ts_5_4_scratchpads_and_human_review/ts_5_4_scratchpads_and_human_review.ipynb) · [Code](ts_5_4_scratchpads_and_human_review/main.py) | Scratchpad files, Explore subagents, phase summaries, crash manifests, `/compact`. | Telling the model to "remember" instead of external memory. | 4 |
| **5** | **TS 5.5** Human review & calibration<br>[README](ts_5_5_human_review_calibration/README.md) · [Notebook](ts_5_5_human_review_calibration/ts_5_5_human_review_calibration.ipynb) · [Code](ts_5_5_human_review_calibration/main.py) | Per-segment accuracy, 5–10% stratified sampling, calibrated field confidence. | Approving full automation from 97% overall accuracy. | 6, 1 |
| **6** | **TS 5.6** Provenance and uncertainty<br>[README](ts_5_6_provenance_and_uncertainty/README.md) · [Notebook](ts_5_6_provenance_and_uncertainty/ts_5_6_provenance_and_uncertainty.ipynb) · [Code](ts_5_6_provenance_and_uncertainty/main.py) | Claim-source mappings, side-by-side conflicts, dates/periods, content-type rendering. | Averaging conflicting numbers or flagging different years as conflicts. | 3 |

---

## 🧭 Rapid Decision Matrix

```mermaid
flowchart TD
    Q1["Customer asks for a human?"] -->|"Yes"| A1["Escalate now (5.2)"]
    Q1 -->|"No"| Q2["Several customer matches?"]
    Q2 -->|"Yes"| A2["Ask for identifiers (5.2)"]
    Q2 -->|"No"| Q3["Exact facts at risk in a long chat?"]
    Q3 -->|"Yes"| A3["Case facts + trimming (5.1)"]
    Q3 -->|"No"| Q4["Subagent failed?"]
    Q4 -->|"Yes"| A4["Structured error +<br>coverage note (5.3)"]
    Q4 -->|"No"| Q5["Sources disagree?"]
    Q5 -->|"Yes"| A5["Annotate both with<br>sources and dates (5.6)"]
    Q5 -->|"No"| A6["High aggregate accuracy?<br>Check segments and sample (5.5)"]
```

## ⚡ Domain 5 Golden Rules

1. **Exact facts live outside the summary (TS 5.1)**:  
   Progressive summarisation turns "\$142.50 on 12 March" into "a recent charge". Keep a persistent **case facts** block (ids, amounts, dates, stated expectations) in every prompt, outside summarised history. Pass the complete history rather than a lossy recap.
2. **Trim before it enters context (TS 5.1)**:  
   Reduce a 40+ field tool result to the few fields needed (a `PostToolUse` step). Put key findings first and use section headers to counter "lost in the middle". Subagents return structured data (facts, citations, dates), not reasoning chains.
3. **Escalate on explicit criteria, not proxies (TS 5.2)**:  
   Escalate at once when the customer asks for a human, on a policy gap, or when no progress is possible. Frustration alone means acknowledge and offer a fix if within capability. Sentiment and self-reported confidence are poorly calibrated, so write explicit criteria with few-shot examples.
4. **Ambiguity means ask, never guess (TS 5.2)**:  
   If a lookup returns several matches, ask for another identifier (email, order number). Picking by heuristic risks acting on the wrong account.
5. **Failure is not an empty result (TS 5.3)**:  
   Return the failure type, the attempted query, partial results and alternatives. A timeout reported as "no results" hides a coverage gap. Recover transient errors locally and propagate only what is unresolved.
6. **Degrade gracefully and say so (TS 5.3)**:  
   One failed source must not abort the workflow. Continue with what succeeded and attach **coverage annotations** (which areas are well supported, which are missing and why) to the final output.
7. **Use external memory for long work (TS 5.4)**:  
   Reminding the model does not restore lost detail. Write findings to **scratchpad** files, push verbose exploration into subagents, summarise per phase, and use `/compact` when needed. For crash recovery, export per-agent state and load a coordinator **manifest** on resume instead of rerunning everything.
8. **Aggregate accuracy hides weak segments (TS 5.5)**:  
   97% overall can mean 70% on one document type or field. Measure per segment, sample high-confidence outputs with stratified random sampling, and calibrate field-level confidence on labelled validation sets before reducing human review. Route low-confidence, ambiguous or contradictory items to people.
9. **Provenance survives synthesis (TS 5.6)**:  
   Keep claim-to-source mappings (source, location, date) through every summarisation step. When two sources disagree, show both with attribution. Never average or silently pick one. Dates explain many apparent contradictions.
10. **Separate certainty levels and render by content type (TS 5.6)**:  
    Mark well-established findings apart from contested ones. Present financial data as tables, narrative as prose, and enumerations as lists, instead of one uniform format.

## 🚫 Anti-Patterns to Reject

| Anti-pattern | Why it fails | Correct pattern | TS |
|---|---|---|---|
| Rely on progressive summaries | Numbers and dates drift | Case facts block | 5.1 |
| Append raw 40+ field tool results | Bloat, weaker attention | Trim before context | 5.1 |
| Probe a customer who asked for a human | Ignores explicit request | Escalate now | 5.2 |
| Sentiment or confidence-score escalation | Poor proxies | Explicit criteria + few-shot examples | 5.2 |
| Pick a customer heuristically | Wrong account, privacy risk | Ask for identifiers | 5.2 |
| Return empty as success on failure | Hides a gap | Structured error context | 5.3 |
| Abort the whole workflow on one failure | Loses good work | Continue + coverage annotation | 5.3 |
| "Remind the model" in long sessions | Does not restore details | Scratchpad | 5.4 |
| Re-run everything after a crash | Wasted work | Manifest + state exports | 5.4 |
| Trust 97% aggregate accuracy | Hides weak segments | Per-segment accuracy + stratified sampling | 5.5 |
| Average conflicting statistics | Invents a number | Annotate both with sources | 5.6 |

## 🧪 Claude 4.5–5.6 Context & Reliability Notes (Post-Dec 10, 2026)

- **Model Split**: `claude-sonnet-4-5` / `claude-sonnet-5-6` (1M context, default `medium` effort) or `claude-opus-5-6` (1M context) for reasoning and coordination; `claude-haiku-4-5` for fast workers. Note: Claude 5.6 does not carry over 5.5 `/effort` or `/autocompact` settings.
- **Extended / Adaptive Thinking**: Omit `temperature`, `top_k`, and `top_p`. For manual thinking (`claude-sonnet-4-5`), `tool_choice` may only be `auto` or `none`, and assistant `thinking` blocks (with signatures) must be echoed back unchanged. For 4.7+/5.6, prefer `thinking={"type": "adaptive"}` + `output_config={"effort": ...}`.
- **Resumable Messages (`resumption-2026-10-08`)**: On `max_tokens`, `pause_turn`, or timeout, pass the beta header and resumption token to continue without losing turn context.
- **Memory & Scratchpad Limits**: Keep `CLAUDE.md` and `MEMORY.md` under 200 lines (and `MEMORY.md` under 25KB) to avoid truncation and `/status` warnings; offload large findings to disk scratchpads.

## 🛠️ Hands-on & Offline Verification

Every folder has a `README.md`, an offline `main.py`, and a notebook. Nothing here calls the Claude API.

```bash
# Run all Domain 5 offline unit tests:
uv run pytest tests/test_domain5_enhancements.py -q
```

---

## 🧭 Navigation & Study Links
- ⬅️ **Previous Domain**: [Domain 4: Prompt Engineering & Model Guidance](../domain4/README.md)
- 📋 **Exam Blueprint**: [5-Domain Blueprint Matrix](../EXAM_BLUEPRINT.md)
- ⚡ **Exam Refresher**: [Core Architectural Rules & Cheatsheet](../EXAM_REFRESHER.md)
- 🎯 **Scenario Practice**: [Master Scenario Practice](../scenarios/MASTER_SCENARIO_PRACTICE.md)
