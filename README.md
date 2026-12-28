# 🎓 Claude Certified Architect – Foundations (`CCAR-F`)

> **Pass the `CCAR-F` exam with zero local setup.** Browse the interactive Study Wiki, explore all `30` Task Statements and `6` Production Scenarios, and drill **`400` exam-style questions** live on GitHub Pages.

[![Open Study Wiki](https://img.shields.io/badge/Live_Study_Wiki-Interactive-2563eb?style=for-the-badge)](https://dip4k.github.io/claude_cert_architect_foundation_prep/)
[![Launch Exam Simulator](https://img.shields.io/badge/Exam_Simulator-400_Questions-059669?style=for-the-badge)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#simulator)
[![Tests](https://img.shields.io/badge/pytest-247_passed_offline-brightgreen?style=for-the-badge)](tests/)
[![Exam](https://img.shields.io/badge/Passing_Score-720%2F1000-orange?style=for-the-badge)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/EXAM_BLUEPRINT.md)

A hands-on curriculum and practice suite for the **Claude Certified Architect – Foundations (`CCAR-F`)** exam (`720/1,000` passing score, `60` scenario-based questions, `120` minutes), covering **100% of the 5 Exam Domains (30 Task Statements)**, the **6 Official Production Scenarios**, and **250+ zero-token offline tests**.

---

## 🌐 Study Online via GitHub Pages (Recommended)

You do **not** need to clone this repository or read raw Markdown files one by one on GitHub. Everything in this suite is published as an interactive web app:

- **📚 [Open the Interactive Study Wiki](https://dip4k.github.io/claude_cert_architect_foundation_prep/)** — Read domain guides, scenario walkthroughs, Mermaid architecture diagrams, full-text search (`Ctrl+K` or `/`), and per-page **`📝 My Notes`** saved in your browser.
- **📝 [Launch the 400-Item Exam Simulator](https://dip4k.github.io/claude_cert_architect_foundation_prep/#simulator)** — Practice in **Timed Exam Mode** or **Study / Practice Mode** with instant rationales, `720` scaled scoring, and domain drills.
- **📘 [Jump Straight to One-Doc Master Notes](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/CCAR-F-One-Doc-Master-Notes.md)** — Want all `5` domains, `30` task statements, and `6` production scenarios in one plain-English document? Start here.

---

## ⚡ Quick Start & Refreshers

| Track | Start Here | Next Step |
| :--- | :--- | :--- |
| **⚡ Exam-Week Refresh** | [One-Doc Master Notes (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/CCAR-F-One-Doc-Master-Notes.md) | [Quick-Reference (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/QUICK_REFERENCE.md) → [Pre-Exam Rapid Refresher (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/PRE_EXAM_REFRESHER.md) |
| **🎯 Scenario Mastery** | [Master Scenario Practice (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/scenarios%2FMASTER_SCENARIO_PRACTICE.md) | [Exam Distractors Playbook (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/EXAM_DISTRACTORS_PLAYBOOK.md) → [Complete Exam Refresher (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/EXAM_REFRESHER.md) |
| **📝 Timed Simulator** | [**Open Exam Simulator (`400` items) →**](https://dip4k.github.io/claude_cert_architect_foundation_prep/#simulator) | Or run `python -m http.server 8002 --directory docs` locally ([docs/README.md](./docs/README.md)) |

---

## 🧭 The Systems Architect Shift

Preparing for the CCAR-F certification requires shifting from conversational prompting to deterministic software architecture. In production, Claude is not an oracle chatbot; it is an intelligent reasoning component within an asynchronous, stateful, and distributed software system.

```mermaid
flowchart LR
    subgraph Chatbot ["Conversational Chatbot (Naive)"]
        direction TB
        C1["Natural Language Prompt"] --> C2["Single LLM Call"]
        C2 --> C3["Unchecked Output String"]
    end

    subgraph Architect ["Systems Architecture (CCAR-F Standard)"]
        direction TB
        A1["Programmatic Gate / Hook"] --> A2["Deterministic State Loop<br>(stop_reason == 'end_turn')"]
        A2 --> A3["Isolated Subagent Spawning<br>(Hub-and-Spoke Topology)"]
        A3 --> A4["Structured MCP Error Contracts<br>& Immutable Case Facts Layer"]
    end
```

### 🧠 How to Master Each Topic (5 Clear Steps)
Every concept and task statement in this repository follows a structured 5-step learning path designed to build strong architectural reflexes:

> **1. Simple Picture (Mental Model)** → **2. Architectural Why** → **3. Working Code / Schema** → **4. Exam Traps & Wrong Answers** → **5. Memory Hook**

1. **Simple Picture ("Explain Like I'm 13")**: Anchored in an everyday physical metaphor (e.g., electronic turnstile vs. paper sign; air traffic controller vs. pilots) to explain *why* the problem is hard before looking at code.
2. **Why It Matters (The Architecture)**: Explaining the root causes of failure (attention dilution, context saturation, token quadratics O(N²), why prompts fail under pressure) and comparing designs in clear trade-off tables.
3. **Working Code & API Contracts**: Providing syntactically exact JSON schemas, SDK hook signatures, and Python control loops.
4. **Exam Traps & Tricky Options**: Deconstructing tricky exam options by showing: (a) what looks tempting, (b) why people pick it, (c) what breaks in production, and (d) the real architectural fix.
5. **Memory Hook & Self-Check**: High-yield one-line memory hooks and self-check verification checklists.

---

## 🏛️ Foundational Mental Models & Everyday Metaphors

| Domain | Architectural Concept | Everyday Physical Metaphor | Why Naive Approaches Fail | Correct CCAR-F Pattern |
| :---: | :--- | :--- | :--- | :--- |
| **D1** | **Workflow Prerequisite Enforcement** | **Bank Vault Turnstile vs Warning Sign** | A warning sign ("Please verify ID") fails probabilistically. Users or agents bypass prompts. | **Programmatic Code Gate**: Hard Python/SDK prerequisite check blocking execution until verified ([TS 1.4](domain1/ts_1_4_prerequisite_enforcement/main.py)). |
| **D1** | **Multi-Agent Coordination** | **Air Traffic Controller vs Pilot Chatter** | Pilots chatting directly over shared radio create confusion and missed alerts. | **Hub-and-Spoke Topology**: Coordinator manages isolated subagents; zero peer-to-peer chatter ([TS 1.2](domain1/ts_1_2_coordinator_subagents/main.py)). |
| **D2** | **Tool Interface Design** | **Kitchen Drawer Labels** | A drawer labeled "stuff" causes mixed utensils; a label "dinner forks, NOT knives" prevents misrouting. | **Rich Tool Descriptions**: Explicit input formats, example queries, edge cases, and boundary statements ([TS 2.1](domain2/ts_2_1_tool_interface_design/main.py)). |
| **D3** | **Headless CI/CD Automation** | **Automated Factory Robot** | A robot that halts mid-assembly waiting for an operator to hit Enter stalls the entire factory line. | **Non-Interactive `-p` Flag**: Pass `claude -p "..." --output-format json` to eliminate terminal stdin hangs ([TS 3.6](domain3/ts_3_6_cicd_pipeline_automation/main.py)). |
| **D4** | **Structured Output & Extraction** | **Strict Customs Declaration Form** | If a customs form has no "N/A" checkbox, travelers invent plausible details to avoid leaving blanks. | **Nullable Schema Fields**: Declare optional fields as `["string", "null"]` via `tool_use` to stop hallucinations ([TS 4.3](domain4/ts_4_3_structured_output_tool_use/main.py)). |
| **D5** | **Context Window Preservation** | **Bank Vault Ledger vs Storyteller** | As chat gets summarized into casual conversational prose sentences, exact account numbers and dollar amounts are erased. | **Immutable Case Facts Layer**: Pin exact database keys and transactional numbers in a structured state block outside the compacted conversation history ([TS 5.1](domain5/ts_5_1_context_preservation/main.py)). |

---

## 🏛️ Exam Content Domains (30 Task Statements)

```mermaid
flowchart TD
    CCAR["Claude Certified Architect<br>Foundations (CCAR-F)<br>Score: 720/1000 · 60 Qs · 120 Mins"]
    
    subgraph Core ["Core Architecture & Tooling"]
        D1["Domain 1: Agentic Loops (27%)<br>• stop_reason == 'end_turn'<br>• Hub-and-spoke topology<br>• SDK hooks"]
        D2["Domain 2: Tool Design & MCP (18%)<br>• Descriptions as interfaces<br>• Structured MCP errors<br>• Least privilege"]
    end
    
    subgraph Workflows ["Workflows, Prompting & Reliability"]
        D3["Domain 3: Claude Code (20%)<br>• CLAUDE.md hierarchy<br>• Plan Mode<br>• Headless CI (-p)"]
        D4["Domain 4: Prompting & Output (20%)<br>• JSON via tool_use<br>• Nullable fields<br>• Real-time vs Batch"]
        D5["Domain 5: Reliability (15%)<br>• Case Facts layer<br>• Immediate escalation<br>• Stratified audits"]
    end

    CCAR --> Core
    CCAR --> Workflows
```

### [Domain 1: Agentic Architecture & Orchestration (27%) (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/domain1%2FREADME.md) · [Deep Dive Concepts (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/domain1%2FKEY_CONCEPTS.md)

| Task Statement | Topic | Architectural Pattern | Notebook & Code |
| :--- | :--- | :--- | :--- |
| **TS 1.1** | Agentic Loops | Deterministic termination via `stop_reason == "end_turn"` | [Notebook](domain1/ts_1_1_multi_tool_agent_loop/ts_1_1_multi_tool_agent_loop.ipynb) · [`main.py`](domain1/ts_1_1_multi_tool_agent_loop/main.py) |
| **TS 1.2** | Multi-Agent Coordination | Hub-and-spoke topology, strict context isolation, iterative synthesis | [Notebook](domain1/ts_1_2_coordinator_subagents/ts_1_2_coordinator_subagents.ipynb) · [`main.py`](domain1/ts_1_2_coordinator_subagents/main.py) |
| **TS 1.3** | Subagent Spawning | Single-turn concurrent `Task` tool calls; structured metadata passing | [Notebook](domain1/ts_1_3_subagent_invocation_spawning/ts_1_3_subagent_invocation_spawning.ipynb) · [`main.py`](domain1/ts_1_3_subagent_invocation_spawning/main.py) |
| **TS 1.4** | Workflows & Handoffs | Programmatic prerequisite gates; structured human escalation manifests | [Notebook](domain1/ts_1_4_prerequisite_enforcement/ts_1_4_prerequisite_enforcement.ipynb) · [`main.py`](domain1/ts_1_4_prerequisite_enforcement/main.py) |
| **TS 1.5** | SDK Hooks | `PreToolUse` security/financial gating; `PostToolUse` data normalization | [Notebook](domain1/ts_1_5_sdk_hooks/ts_1_5_sdk_hooks.ipynb) · [`main.py`](domain1/ts_1_5_sdk_hooks/main.py) |
| **TS 1.6** | Task Decomposition | Two-pass prompt chaining (file-level + integration) to prevent attention dilution | [Notebook](domain1/ts_1_6_task_decomposition/ts_1_6_task_decomposition.ipynb) · [`main.py`](domain1/ts_1_6_task_decomposition/main.py) |
| **TS 1.7** | Session Management | `--resume`, `fork_session` branching; injecting summaries over stale sessions | [Notebook](domain1/ts_1_7_session_management/ts_1_7_session_management.ipynb) · [`main.py`](domain1/ts_1_7_session_management/main.py) |

### [Domain 2: Tool Design & MCP Integration (18%) (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/domain2%2FREADME.md) · [Deep Dive Concepts (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/domain2%2FKEY_CONCEPTS.md)
| Task Statement | Topic | Architectural Pattern | Notebook & Code |
| :--- | :--- | :--- | :--- |
| **TS 2.1** | Tool Interfaces | Differentiated descriptions, explicit input formats, and boundary constraints | [Notebook](domain2/ts_2_1_tool_interface_design/ts_2_1_tool_interface_design.ipynb) · [`main.py`](domain2/ts_2_1_tool_interface_design/main.py) |
| **TS 2.2** | MCP Structured Errors | `isError` flag, categorization (`transient`, `validation`, `business`), retryable signals | [Notebook](domain2/ts_2_2_mcp_structured_errors/ts_2_2_mcp_structured_errors.ipynb) · [`main.py`](domain2/ts_2_2_mcp_structured_errors/main.py) |
| **TS 2.3** | Tool Distribution & Choice | Least privilege (4–5 tools per agent); `tool_choice` (`auto`, `any`, forced tool) | [Notebook](domain2/ts_2_3_tool_distribution_and_choice/ts_2_3_tool_distribution_and_choice.ipynb) · [`main.py`](domain2/ts_2_3_tool_distribution_and_choice/main.py) |
| **TS 2.4** | MCP Server Integration | `.mcp.json` scoping with `${ENV_VAR}` expansion; read-only MCP Resources | [Notebook](domain2/ts_2_4_mcp_server_integration/ts_2_4_mcp_server_integration.ipynb) · [`main.py`](domain2/ts_2_4_mcp_server_integration/main.py) |
| **TS 2.5** | Built-in Tools Selection | Progressive discovery: `Glob` → `Grep` → `Read`; `Edit` collision fallback to `Read + Write` | [Notebook](domain2/ts_2_5_builtin_tools_usage/ts_2_5_builtin_tools_usage.ipynb) · [`main.py`](domain2/ts_2_5_builtin_tools_usage/main.py) |

### [Domain 3: Claude Code Configuration & Workflows (20%) (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/domain3%2FREADME.md) · [Deep Dive Concepts (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/domain3%2FKEY_CONCEPTS.md)
| Task Statement | Topic | Architectural Pattern | Notebook & Code |
| :--- | :--- | :--- | :--- |
| **TS 3.1** | CLAUDE.md Hierarchy | User (`~/.claude/`) → Project (`.claude/`) → Directory scoping; `@import` modularity | [Notebook](domain3/ts_3_1_claude_code_workflows/ts_3_1_claude_code_workflows.ipynb) · [`main.py`](domain3/ts_3_1_claude_code_workflows/main.py) |
| **TS 3.2** | Commands & Skills | Custom `.claude/commands/`, skills with `context: fork` and `allowed-tools` | [Notebook](domain3/ts_3_2_slash_commands_and_skills/ts_3_2_slash_commands_and_skills.ipynb) · [`main.py`](domain3/ts_3_2_slash_commands_and_skills/main.py) |
| **TS 3.3** | Path-Specific Rules | Conditional convention loading via `.claude/rules/*.md` with YAML `paths` glob | [Notebook](domain3/ts_3_3_path_specific_rules/ts_3_3_path_specific_rules.ipynb) · [`main.py`](domain3/ts_3_3_path_specific_rules/main.py) |
| **TS 3.4** | Plan Mode vs Direct | Plan mode for architectural/multi-file refactors; Direct execution for single-file fixes | [Notebook](domain3/ts_3_4_plan_mode_and_refinement/ts_3_4_plan_mode_and_refinement.ipynb) · [`main.py`](domain3/ts_3_4_plan_mode_and_refinement/main.py) |
| **TS 3.5** | Iterative Refinement | Test-driven iteration, 2–3 I/O examples, and the Interview Pattern for ambiguity | [Notebook](domain3/ts_3_5_iterative_refinement_interview/ts_3_5_iterative_refinement_interview.ipynb) · [`main.py`](domain3/ts_3_5_iterative_refinement_interview/main.py) |
| **TS 3.6** | CI/CD Automation | Non-interactive `-p` / `--print`, `--output-format json`, independent review sessions | [Notebook](domain3/ts_3_6_cicd_pipeline_automation/ts_3_6_cicd_pipeline_automation.ipynb) · [`main.py`](domain3/ts_3_6_cicd_pipeline_automation/main.py) |

### [Domain 4: Prompt Engineering & Structured Output (20%) (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/domain4%2FREADME.md) · [Deep Dive Concepts (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/domain4%2FKEY_CONCEPTS.md)
| Task Statement | Topic | Architectural Pattern | Notebook & Code |
| :--- | :--- | :--- | :--- |
| **TS 4.1** | Explicit Criteria | Concrete categorical rubrics with negative boundaries to minimize false positives | [Notebook](domain4/ts_4_1_explicit_criteria_classification/ts_4_1_explicit_criteria_classification.ipynb) · [`main.py`](domain4/ts_4_1_explicit_criteria_classification/main.py) |
| **TS 4.2** | Few-Shot Prompting | 2–4 targeted input/output pairs demonstrating reasoning and edge cases | [Notebook](domain4/ts_4_2_few_shot_and_multi_instance/ts_4_2_few_shot_and_multi_instance.ipynb) · [`main.py`](domain4/ts_4_2_few_shot_and_multi_instance/main.py) |
| **TS 4.3** | Structured Output via Tool Use | Guaranteed JSON schema compliance; nullable fields to prevent hallucinations | [Notebook](domain4/ts_4_3_structured_output_tool_use/ts_4_3_structured_output_tool_use.ipynb) · [`main.py`](domain4/ts_4_3_structured_output_tool_use/main.py) |
| **TS 4.4** | Validation & Retry Loops | Targeted feedback on schema/math errors; fast-failing on missing source facts | [Notebook](domain4/ts_4_4_validation_retry_feedback/ts_4_4_validation_retry_feedback.ipynb) · [`main.py`](domain4/ts_4_4_validation_retry_feedback/main.py) |
| **TS 4.5** | Message Batches API | 50% discount for 24h non-blocking jobs; `custom_id` tracking; never for blocking CI | [Notebook](domain4/ts_4_5_message_batches_api/ts_4_5_message_batches_api.ipynb) · [`main.py`](domain4/ts_4_5_message_batches_api/main.py) |
| **TS 4.6** | Multi-Pass Review | Independent review instances; Pass 1 file-level correctness, Pass 2 cross-file integration | [Notebook](domain4/ts_4_6_multi_pass_review/ts_4_6_multi_pass_review.ipynb) · [`main.py`](domain4/ts_4_6_multi_pass_review/main.py) |

### [Domain 5: Context Management & Reliability (15%) (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/domain5%2FREADME.md) · [Deep Dive Concepts (Wiki)](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/domain5%2FKEY_CONCEPTS.md)
| Task Statement | Topic | Architectural Pattern | Notebook & Code |
| :--- | :--- | :--- | :--- |
| **TS 5.1** | Context Preservation | Immutable "Case Facts" block outside summarized history; aggressive tool output trimming | [Notebook](domain5/ts_5_1_context_preservation/ts_5_1_context_preservation.ipynb) · [`main.py`](domain5/ts_5_1_context_preservation/main.py) |
| **TS 5.2** | Escalation Patterns | Immediate escalation on human demand; proactive clarification on multi-match ties | [Notebook](domain5/ts_5_2_escalation_and_provenance/ts_5_2_escalation_and_provenance.ipynb) · [`main.py`](domain5/ts_5_2_escalation_and_provenance/main.py) |
| **TS 5.3** | Error Propagation & Coverage | Distinguish valid empty sets from upstream outages; synthesize coverage manifests | [Notebook](domain5/ts_5_3_error_propagation_coverage/ts_5_3_error_propagation_coverage.ipynb) · [`main.py`](domain5/ts_5_3_error_propagation_coverage/main.py) |
| **TS 5.4** | Codebase Exploration | Scratchpad pattern, Explore subagent, and structured manifests for session recovery | [Notebook](domain5/ts_5_4_scratchpads_and_human_review/ts_5_4_scratchpads_and_human_review.ipynb) · [`main.py`](domain5/ts_5_4_scratchpads_and_human_review/main.py) |
| **TS 5.5** | Human Review Calibration | Calibrated routing with 5–10% stratified sampling of high-confidence extractions | [Notebook](domain5/ts_5_5_human_review_calibration/ts_5_5_human_review_calibration.ipynb) · [`main.py`](domain5/ts_5_5_human_review_calibration/main.py) |
| **TS 5.6** | Provenance & Uncertainty | Timestamps and source citations; preserving conflicting data without averaging | [Notebook](domain5/ts_5_6_provenance_and_uncertainty/ts_5_6_provenance_and_uncertainty.ipynb) · [`main.py`](domain5/ts_5_6_provenance_and_uncertainty/main.py) |

---

## 🎯 The 6 Production Scenarios

On the CCAR-F certification exam, **4 out of these 6 production scenarios are chosen at random**, anchoring the majority of scenario questions.

👉 **Master Study Engine**: See [**`Master Scenario Practice` (Wiki)**](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/scenarios%2FMASTER_SCENARIO_PRACTICE.md) for the consolidated 6-scenario comparative matrix, decision trees, trade-offs, and complete 60-question authentic diagnostic practice exam.

| Scenario | Primary Domains & Task Statements | Core Architectural Patterns & SLAs | Quick Links |
| :--- | :--- | :--- | :--- |
| **[Scenario 1: Customer Support Resolution Agent](scenarios/scenario_1_customer_support/SCENARIO_GUIDE.md)** | **D1, D2, D5**<br>`TS 1.4, 2.1, 2.2, 5.1, 5.2` | • Programmatic auth prerequisite gate before refund tools<br>• Immediate human escalation on user demand<br>• Context trimming (55 raw CRM fields → 4 attributes)<br>• Immutable Case Facts layer<br>• **SLA**: ≥ 80% FCR, < 2.5s turn latency | [Guide](scenarios/scenario_1_customer_support/SCENARIO_GUIDE.md)<br>[Notebook](scenarios/scenario_1_customer_support/scenario_workbench.ipynb)<br>[Simulation](scenarios/scenario_1_customer_support/simulation.py)<br>[Tests](scenarios/scenario_1_customer_support/test_scenario_1_simulation.py) |
| **[Scenario 2: Code Generation with Claude Code](scenarios/scenario_2_code_generation/SCENARIO_GUIDE.md)** | **D3, D5**<br>`TS 3.1, 3.2, 3.3, 3.4, 3.5` | • Path-scoped rules in `.claude/rules/*.md`<br>• Plan Mode for multi-file architectural refactors<br>• Interview Pattern with concrete selectable options<br>• Custom skills with `context: fork`<br>• **SLA**: < 40k context tokens, 0 assumptions | [Guide](scenarios/scenario_2_code_generation/SCENARIO_GUIDE.md)<br>[Notebook](scenarios/scenario_2_code_generation/scenario_workbench.ipynb)<br>[Simulation](scenarios/scenario_2_code_generation/simulation.py)<br>[Tests](scenarios/scenario_2_code_generation/test_scenario_2_simulation.py) |
| **[Scenario 3: Multi-Agent Research System](scenarios/scenario_3_multi_agent_research/SCENARIO_GUIDE.md)** | **D1, D2, D5**<br>`TS 1.2, 1.3, 2.4, 5.3, 5.6` | • Single-turn concurrent `Task` spawning<br>• Strict subagent context isolation<br>• `VALID_EMPTY` vs `UPSTREAM_FAILURE` differentiation<br>• Preserving conflicting statistics with citations<br>• **SLA**: < 20s turn latency, 100% cited sources | [Guide](scenarios/scenario_3_multi_agent_research/SCENARIO_GUIDE.md)<br>[Notebook](scenarios/scenario_3_multi_agent_research/scenario_workbench.ipynb)<br>[Simulation](scenarios/scenario_3_multi_agent_research/simulation.py)<br>[Tests](scenarios/scenario_3_multi_agent_research/test_scenario_3_simulation.py) |
| **[Scenario 4: Developer Productivity with Claude](scenarios/scenario_4_developer_productivity/SCENARIO_GUIDE.md)** | **D1, D2, D3**<br>`TS 1.7, 2.3, 2.4, 2.5` | • Progressive discovery (`Glob` → `Grep` → chunked `Read`)<br>• Surgical `Edit` with fallback to `Read + Write`<br>• Exposing API catalogs as read-only MCP Resources<br>• Least-privilege tool allocation (4–5 tools)<br>• **SLA**: < 15k exploration context tokens | [Guide](scenarios/scenario_4_developer_productivity/SCENARIO_GUIDE.md)<br>[Notebook](scenarios/scenario_4_developer_productivity/scenario_workbench.ipynb)<br>[Simulation](scenarios/scenario_4_developer_productivity/simulation.py)<br>[Tests](scenarios/scenario_4_developer_productivity/test_scenario_4_simulation.py) |
| **[Scenario 5: Claude Code for Continuous Integration](scenarios/scenario_5_continuous_integration/SCENARIO_GUIDE.md)** | **D3, D4**<br>`TS 3.6, 4.1, 4.5, 4.6` | • Non-interactive headless execution (`-p`, `--output-format json`)<br>• Two-Pass Review (Pass 1 file local, Pass 2 integration)<br>• Avoiding Batch API for blocking PR checks<br>• Negative boundaries in rubrics to avoid test false alarms<br>• **SLA**: < 3m PR review latency | [Guide](scenarios/scenario_5_continuous_integration/SCENARIO_GUIDE.md)<br>[Notebook](scenarios/scenario_5_continuous_integration/scenario_workbench.ipynb)<br>[Simulation](scenarios/scenario_5_continuous_integration/simulation.py)<br>[Tests](scenarios/scenario_5_continuous_integration/test_scenario_5_simulation.py) |
| **[Scenario 6: Structured Data Extraction](scenarios/scenario_6_structured_data_extraction/SCENARIO_GUIDE.md)** | **D4, D5**<br>`TS 4.3, 4.4, 4.5, 5.5` | • Schema enforcement via `tool_use`<br>• Nullable fields for non-guaranteed attributes<br>• Closed-loop retry with targeted feedback; fast failure<br>• Confidence calibration + 10% stratified sampling<br>• **SLA**: ≥ 85% STP, 0 fabricated facts | [Guide](scenarios/scenario_6_structured_data_extraction/SCENARIO_GUIDE.md)<br>[Notebook](scenarios/scenario_6_structured_data_extraction/scenario_workbench.ipynb)<br>[Simulation](scenarios/scenario_6_structured_data_extraction/simulation.py)<br>[Tests](scenarios/scenario_6_structured_data_extraction/test_scenario_6_simulation.py) |

---

## 📚 Master Study & Exam Preparation References

- 📋 [**Exam Blueprint (Wiki)**](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/EXAM_BLUEPRINT.md): 5-domain syllabus, exam weighting, and 30 task statements matrix.
- 📘 [**One-Doc Master Notes (Wiki)**](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/CCAR-F-One-Doc-Master-Notes.md): All 5 domains, 30 task statements, and 6 production scenarios in one simplified sheet.
- ⚡ [**Quick-Reference Cheat Sheet (Wiki)**](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/QUICK_REFERENCE.md): One-page high-yield reference for D1–D5 patterns, `tool_choice` rules, MCP errors, and scenario SLAs.
- ⏱️ [**Pre-Exam Rapid Refresher (Wiki)**](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/PRE_EXAM_REFRESHER.md): Focused 15–30 minute exam-day warm-up, symptom-to-architecture table, and 3-pass pacing strategy.
- 🎓 [**Complete Exam Refresher (Wiki)**](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/EXAM_REFRESHER.md): The 27 Golden Architectural Rules, deep-dive specs, and domain decision matrices.
- 🚫 [**Exam Distractors Playbook (Wiki)**](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/EXAM_DISTRACTORS_PLAYBOOK.md): Red-flag phrases and fast distractor elimination patterns.
- 🎯 [**Master Scenario Practice (Wiki)**](https://dip4k.github.io/claude_cert_architect_foundation_prep/#wiki/scenarios%2FMASTER_SCENARIO_PRACTICE.md): 6-scenario decision trees, trade-offs, and 60-question diagnostic exam.
- 📖 [**Official Scenarios Guide (`scenarios/README.md`)**](./scenarios/README.md): Deep-dive walkthrough of the 6 production scenarios.
- 🛡️ [**Execution Policy (`EXECUTION_POLICY.md`)**](./EXECUTION_POLICY.md): Detailed API safety and zero-token testing standards.

---

## 🎓 Other Claude Certification Prep Suites

Preparing for another Claude certification track? Each companion course includes its own Study Wiki and interactive Exam Simulator on GitHub Pages:

| Certification Track | Focus | Live GitHub Pages (Wiki & Simulator) | Source Repo |
| :--- | :--- | :--- | :--- |
| **Claude Certified Architect – Foundations (`CCAR-F`)** | Systems architecture, 5 exam domains, 6 production scenarios (`400` items) *(this repo)* | [Open `CCAR-F` Wiki & Simulator](https://dip4k.github.io/claude_cert_architect_foundation_prep/) | [`dip4k/claude_cert_architect_foundation_prep`](https://github.com/dip4k/claude_cert_architect_foundation_prep) |
| **Claude Certified Developer – Foundations (`CCDV-F`)** | Core API, agents, Claude Code, evals, security, MCP (`627` items) | [Open `CCDV-F` Wiki & Simulator](https://dip4k.github.io/claude_cert_developer_foundation_prep/) | [`dip4k/claude_cert_developer_foundation_prep`](https://github.com/dip4k/claude_cert_developer_foundation_prep) |
| **Claude Certified Developer – Professional (`CCDV-P`)** | Production integration, OpenTelemetry, Zero Data Retention (`ZDR`), guardrails, fleet ops (`312` items) | [Open `CCDV-P` Wiki & Simulator](https://dip4k.github.io/claude_cert_developer_professional_prep/) | [`dip4k/claude_cert_developer_professional_prep`](https://github.com/dip4k/claude_cert_developer_professional_prep) |
| **Claude Certified Architect – Professional (`CCAR-P`)** | Enterprise design, cloud residency, governance, Architecture Decision Records (`ADR`s) (`310` items) | [Open `CCAR-P` Wiki & Simulator](https://dip4k.github.io/claude_cert_architect_professional_prep/) | [`dip4k/claude_cert_architect_professional_prep`](https://github.com/dip4k/claude_cert_architect_professional_prep) |
