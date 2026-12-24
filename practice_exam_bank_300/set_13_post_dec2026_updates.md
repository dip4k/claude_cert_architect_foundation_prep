# CCAR-F Exam Practice Bank: Set 13
## Post-Dec 10, 2026 Platform, Claude 5.6, Adaptive Thinking, Resumable Messages & Claude Code v2.1.35x Updates
### Questions 386 – 400

> **Purpose of Set 13:** Tests the latest **post-December 10, 2026** Anthropic platform, Claude Code (`v2.1.354–v2.1.357`), Claude 5.6 (`claude-opus-5-6` / `claude-sonnet-5-6`, Dec 21, 2026), Resumable Messages (`resumption-2026-10-08`), Self-Hosted Agent Proxy, and native structured output (`output_config.format` + `strict: true`) enhancements across all 5 CCAR-F domains.

---

### Q386. Resumable Messages Beta (`resumption-2026-10-08`) on `max_tokens` Truncation (Scenario 1 · Domain 1 · TS 1.1)
Your support orchestration service generates long, cited troubleshooting guides using `claude-sonnet-5-6`. Occasionally, a single assistant turn hits `stop_reason == "max_tokens"` or a transient server timeout mid-generation. Instead of discarding the partial response or asking Claude to "continue from where you left off" in a new user message (which often causes repetition or formatting drift), you want the server to resume the exact same assistant turn seamlessly. Which API feature should you adopt?

**A)** Pass the `anthropic-beta: resumption-2026-10-08` header and supply the returned resumption token on the follow-up request so the interrupted turn continues seamlessly.

**B)** Set `temperature=0.0` and re-send the entire conversation history with a user prompt `"Continue"`.

**C)** Switch from `claude-sonnet-5-6` to `claude-haiku-4-5` because smaller models never hit `max_tokens`.

**D)** Append `"DONE"` as a `stop_sequence` so the API buffers the output until completion.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A

**Explanation:**
Introduced in Anthropic's late-2026 platform updates, **Resumable Messages (Beta)** via the `resumption-2026-10-08` beta header returns a resumption token whenever a turn halts on `max_tokens`, `pause_turn`, or a server timeout. Passing that token lets the client pick up generation seamlessly within the same assistant turn without duplicate prose or lost state.

**Why other options are incorrect:**
- **B)** Asking `"Continue"` in a new user turn frequently causes repeated headers or broken JSON/markdown structure, and `temperature=0.0` does not prevent `max_tokens` truncation.
- **C)** Smaller models still obey `max_tokens` limits and do not solve mid-turn truncation.
- **D)** `stop_sequence` halts generation early on a matching string; it does not extend or resume a truncated turn.

**Anti-Pattern Alert:**
*Naive "Continue" Prompting*: Re-prompting with `"Continue"` in a new user turn instead of using `resumption-2026-10-08` resumption tokens.

</details>

---

### Q387. Claude 5.6 Effort Defaults & Non-Carryover Settings (Scenario 3 · Domain 1 · TS 1.2)
On December 21, 2026, your platform team upgrades its coordinator and coding agents from Claude 5.5 to `claude-opus-5-6` (`$4/$20` per MTok, 1M context) and `claude-sonnet-5-6` (`$2/$10` per MTok, 1M context). Immediately after cutover, engineers notice that teams who had customized `/effort` and `/autocompact` windows in Claude 5.5 sessions are now running at `medium` effort without their prior auto-compact thresholds. What is the root cause and proper remediation?

**A)** Claude 5.6 models removed `/effort` and `/autocompact` entirely; downgrade permanently to Claude 4.5.

**B)** Claude 5.6 defaults to `medium` effort, and prior saved `/effort` or `/autocompact` configurations from 5.5 do not automatically carry over—teams must explicitly re-specify `/effort` (or `output_config.effort`) and `/autocompact` for 5.6.

**C)** `claude-opus-5-6` only supports `high` effort on AWS Bedrock and ignores `/effort` in the CLI.

**D)** The 1M context window disables `/autocompact` automatically unless `max_tokens` is set to `1000000`.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** B

**Explanation:**
In the December 21, 2026 Claude 5.6 release (`claude-opus-5-6` and `claude-sonnet-5-6`), effort defaults to `medium` for both variants, and saved `/effort` or `/autocompact` settings from 5.5 do not automatically carry over. Teams must explicitly re-configure `/effort` (or API `output_config.effort`) and `/autocompact`.

**Why other options are incorrect:**
- **A)** Both `/effort` and `/autocompact` remain supported on 5.6; they simply require re-specification.
- **C)** Effort defaults and configuration behavior apply consistently across plans and cloud providers.
- **D)** The 1M context window does not disable `/autocompact`, and `max_tokens` is output-only.

**Anti-Pattern Alert:**
*Silent Upgrade Assumption*: Assuming model-version upgrades preserve prior CLI `/effort` and `/autocompact` overrides without verification.

</details>

---

### Q388. Adaptive Thinking & Sampling Compatibility on Claude 4.7+/5.6 (Scenario 3 · Domain 1 · TS 1.1)
An architect migrates a research coordinator from `claude-sonnet-4-5` to `claude-sonnet-5-6` and sends:
```python
client.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=8192,
    temperature=0.2,
    thinking={"type": "enabled", "budget_tokens": 4000},
    messages=messages,
)
```
What is the recommended modern configuration for Claude 4.7+/5.6, and why does the current call fail?

**A)** Keep `budget_tokens: 4000` and raise `temperature=0.5` so thinking is more creative.

**B)** Switch to `thinking={"type": "adaptive"}` with `output_config={"effort": "high"}` (since manual `budget_tokens` is deprecated on 4.7+/5.x), and **omit `temperature`** (as well as `top_k` and `top_p`), which triggers HTTP `400` when `thinking` is active.

**C)** Keep `temperature=0.2` and remove `max_tokens` so the API calculates thinking budget automatically.

**D)** Set `tool_choice={"type": "any"}` alongside `budget_tokens: 4000` to force structured reasoning.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** B

**Explanation:**
On Claude 4.7+/5.x (including 5.6), adaptive thinking (`thinking={"type": "adaptive"}` paired with `output_config={"effort": ...}`) replaces deprecated manual `budget_tokens`. Regardless of thinking mode, `temperature`, `top_k`, and `top_p` must be omitted whenever `thinking` is enabled or the API returns HTTP `400`.

**Why other options are incorrect:**
- **A)** Providing any `temperature` with `thinking` causes HTTP `400`, and manual `budget_tokens` is deprecated on 4.7+/5.x.
- **C)** `max_tokens` is a required parameter in `messages.create`, and `temperature` must still be omitted.
- **D)** Manual thinking only allows `tool_choice` `"auto"` or `"none"` (`"any"` returns HTTP `400`).

**Anti-Pattern Alert:**
*Thinking + Sampling Collision*: Passing `temperature`/`top_p`/`top_k` alongside `thinking`, or clinging to deprecated `budget_tokens` on 5.x models.

</details>

---

### Q389. Self-Hosted Agent Proxy for Internal Corporate APIs (Scenario 4 · Domain 2 · TS 2.4)
Your security team runs self-hosted agent runners inside a VPC that must call internal billing and inventory REST APIs via MCP tools. Compliance forbids placing raw database passwords or long-lived service tokens inside the runner environment or `.mcp.json`. Which mid-December 2026 Anthropic capability directly solves this?

**A)** Hardcode the service tokens inside `CLAUDE.md` so only Claude sees them.

**B)** Deploy Anthropic's **Self-Hosted Agent Proxy (Beta)** so self-hosted runner sessions access internal corporate APIs and tools without exposing raw service credentials to the runner.

**C)** Disable MCP authentication and rely on `PostToolUse` hooks to strip credentials from logs.

**D)** Store raw tokens in `~/.claude/MEMORY.md` so they are excluded from Git.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** B

**Explanation:**
Launched in mid-December 2026, the **Self-Hosted Agent Proxy (Beta)** enables sessions on self-hosted runners to securely call internal corporate APIs and tools without exposing raw service credentials inside the runner environment.

**Why other options are incorrect:**
- **A)** Putting secrets in `CLAUDE.md` leaks credentials into the model context and version control.
- **C)** `PostToolUse` runs after a tool executes and does not replace credential isolation or authentication.
- **D)** `MEMORY.md` is a plain-text prompt-memory file, not a secret manager.

**Anti-Pattern Alert:**
*Secrets in Context or Runner Env*: Exposing raw corporate credentials inside agent runner environments or prompt files instead of using a credential-isolating proxy or `${ENV_VAR}` expansion.

</details>

---

### Q390. Choosing `output_config.format` vs. `strict: true` Tool Use (Scenario 6 · Domain 4 · TS 4.3)
A document pipeline needs two distinct guarantees:
1. A classification endpoint that returns a direct JSON text response (`{"category": ..., "confidence": ...}`) with no tool calls.
2. An invoice-extraction agent that calls `save_invoice` where `tool_use.input` must strictly match the JSON schema with no extra fields.

Which native Messages API configuration satisfies both requirements?

**A)** Use `output_config.format` (`{"type": "json_schema", "schema": ...}`) for the direct text classification response, and set `strict: true` (with `additionalProperties: false`) on the `save_invoice` tool definition for guaranteed `tool_use.input` conformance.

**B)** Ask for ` ```json ` markdown fences in the system prompt for both endpoints and parse with regex.

**C)** Use `strict: true` on the system prompt string and `output_config.format` inside `tool_result`.

**D)** Set `temperature=0.0` on both requests without any schema parameters.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A

**Explanation:**
Anthropic provides two complementary native structured-output mechanisms: **`output_config.format`** (`type: "json_schema"`) constrains the model's direct `text` content block, whereas **`strict: true`** on a tool definition constrains `tool_use.input` arguments.

**Why other options are incorrect:**
- **B)** Markdown regex parsing is brittle and prone to preamble/syntax failures.
- **C)** Neither `strict: true` on a system prompt nor `output_config.format` inside `tool_result` is valid API syntax.
- **D)** `temperature=0.0` does not enforce JSON schema syntax or prevent extra properties.

**Anti-Pattern Alert:**
*Unconstrained Text Parsing*: Relying on prompt formatting or `temperature=0.0` instead of native `output_config.format` and `strict: true` tool schemas.

</details>

---

### Q391. `MEMORY.md` 200-Line / 25 KB Auto-Load Limit in Claude Code (Scenario 2 · Domain 3 · TS 3.1)
After upgrading to Claude Code `v2.1.354+`, developers see startup and `/status` warnings that their auto-memory file (`MEMORY.md`) is exceeding load limits and causing context bloat. What are the documented thresholds, and how should the team remediate this?

**A)** `MEMORY.md` has a 50-line / 5 KB limit; move all memories into `CLAUDE.md`.

**B)** `MEMORY.md` triggers startup and `/status` warnings when it crosses **200 lines or 25 KB**; prune stale notes, keep universal rules under 200 lines, and offload detailed runbooks to on-demand skills or external docs.

**C)** `MEMORY.md` has no size limit; set `CLAUDE_CODE_HORIZONTAL_SCROLL=0` to hide the warning.

**D)** Delete `MEMORY.md` and pass the entire file as a CLI argument on every invocation.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** B

**Explanation:**
Claude Code `v2.1.354+` surfaces startup and `/status` warnings whenever `MEMORY.md` crosses **200 lines or 25 KB**. Just like `CLAUDE.md` (<200 lines), keeping memory lean prevents context saturation and instruction dilution.

**Why other options are incorrect:**
- **A)** The documented `MEMORY.md` thresholds are 200 lines / 25 KB, and dumping everything into `CLAUDE.md` causes the same bloat.
- **C)** `CLAUDE_CODE_HORIZONTAL_SCROLL=0` controls table/code wrapping in fullscreen mode, not memory limits.
- **D)** Passing huge files via CLI arguments still bloats context on every turn.

**Anti-Pattern Alert:**
*Unbounded Auto-Memory*: Letting `MEMORY.md` grow past 200 lines / 25 KB until important conventions are truncated or diluted.

</details>

---

### Q392. Path-Level Sandbox Prompting via `sandbox.filesystem.ask` (Scenario 2 · Domain 3 · TS 3.3)
Your team runs Claude Code in sandboxed mode for daily development, but compliance requires that any sandboxed command attempting to open `~/.ssh/` or `config/secrets/` must pause and ask the developer for explicit confirmation rather than silently reading or failing. Which Claude Code `v2.1.354+` setting enforces this?

**A)** `sandbox.filesystem.ask` configured with the protected path patterns.

**B)** Adding `"Please ask before reading secrets"` to `CLAUDE.md`.

**C)** Setting `CLAUDE_HEADLESS=true` in `.env`.

**D)** Moving `.ssh/` into `.claude/commands/`.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A

**Explanation:**
Claude Code `v2.1.354+` introduced **`sandbox.filesystem.ask`**, allowing teams to specify filesystem paths that sandboxed commands cannot open without explicit prompt authorization.

**Why other options are incorrect:**
- **B)** Natural-language instructions in `CLAUDE.md` are probabilistic, not a deterministic sandbox gate.
- **C)** `CLAUDE_HEADLESS` is not a valid Claude Code environment variable.
- **D)** `.claude/commands/` is for custom slash commands, not secret storage.

**Anti-Pattern Alert:**
*Prompt-Only Security Boundary*: Relying on `CLAUDE.md` prose instead of deterministic `sandbox.filesystem.ask` path controls.

</details>

---

### Q393. Connector File Transfers & Enterprise Governance (Scenario 4 · Domain 3 · TS 3.1)
A Team/Enterprise engineering org uses Claude Code across terminal, VS Code, and desktop app. Engineers want to send local files to supported connectors and save files offered by connectors locally, while admins want governance over where files land and whether transfers are permitted. How does Claude Code `v2.1.354+` handle this?

**A)** Connector-offered files are saved locally under `~/.claude/projects` and governed by owner settings on Team/Enterprise plans.

**B)** Connector files are stored in `/tmp/claude_raw` with no admin controls.

**C)** Connector file transfers only work when `-p` headless mode is enabled.

**D)** Files must be base64-encoded inside `.mcp.json`.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A

**Explanation:**
Claude Code `v2.1.354+` added support for sending local files to supported connectors and saving connector-offered files locally under **`~/.claude/projects`**, guarded by owner settings on Team/Enterprise plans.

**Why other options are incorrect:**
- **B)** Files are stored under `~/.claude/projects` and controlled by Team/Enterprise owner settings.
- **C)** Connector file transfers work across interactive terminal, VS Code, and desktop app sessions.
- **D)** `.mcp.json` configures MCP servers, not file transfer payloads.

**Anti-Pattern Alert:**
*Ungoverned Artifact Storage*: Assuming connector transfers bypass Team/Enterprise owner controls or land in arbitrary system temp paths.

</details>

---

### Q394. Upcoming Feature Retirements & Mandatory Auto-Mode Updates (Scenario 5 · Domain 3 · TS 3.6)
During a December 2026 platform readiness audit of your developer workstations and CI runners, you review upcoming Claude Code deprecation notices. Which two operational deadlines must your team plan around?

**A)** Experimental Advisor retires on **January 5, 2027** (re-enableable via `CLAUDE_CODE_ENABLE_DEPRECATED_ADVISOR=1`), and Auto Mode requires mandatory product updates ahead of **February 16, 2027**.

**B)** The `-p` headless flag retires on January 5, 2027, and `CLAUDE.md` is replaced by `AGENTS.xml` on February 16, 2027.

**C)** `claude-sonnet-5-6` expires on January 5, 2027, and MCP Resources expire on February 16, 2027.

**D)** `--output-format json` is deprecated in favor of XML on January 5, 2027.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A

**Explanation:**
Anthropic's December 2026 Claude Code changelog announced that the **experimental advisor** feature turns off on **January 5, 2027** (with a temporary opt-in `CLAUDE_CODE_ENABLE_DEPRECATED_ADVISOR=1`), and **Auto Mode** requires mandatory product updates ahead of **February 16, 2027** to continue functioning without interruption.

**Why other options are incorrect:**
- **B, C, D)** `-p`, `CLAUDE.md`, `claude-sonnet-5-6`, MCP Resources, and `--output-format json` are all active, core supported features—not deprecated.

**Anti-Pattern Alert:**
*Ignoring Changelog Deprecation Windows*: Missing mandatory CLI/extension updates before scheduled cutoffs (Jan 5 / Feb 16, 2027).

</details>

---

### Q395. `MCPServer` (`mcp_servers`) vs. `.mcp.json` Scoping & Resources (Scenario 4 · Domain 2 · TS 2.4)
An organization wants both (1) a shared team Postgres/CRM MCP server available to every engineer who clones the repo without committing secrets, and (2) an API-level agent loop that connects to remote MCP servers programmatically. What is the clean, compliant design?

**A)** Commit the team server in project `.mcp.json` using `${ENV_VAR}` credential expansion, expose read-only schemas as **MCP Resources**, and pass `mcp_servers` (`MCPServer` definitions) in the Messages API / Agent SDK configuration.

**B)** Put shared team servers and raw API keys in `~/.claude.json` and email the file to new hires.

**C)** Hardcode bearer tokens in `.mcp.json` and rely on `.gitignore` not to push it.

**D)** Convert all MCP Resources into `Bash` commands so Claude runs `curl` manually.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A

**Explanation:**
Project-scoped `.mcp.json` (committed to Git with `${ENV_VAR}` expansion) gives the entire team consistent MCP access without leaking secrets, MCP Resources provide zero-turn read-only catalogs/schemas, and `mcp_servers` (`MCPServer`) configures remote servers in the API/SDK.

**Why other options are incorrect:**
- **B)** `~/.claude.json` is user-scoped and not shared via Git.
- **C)** Hardcoding tokens in `.mcp.json` risks credential leaks; `.mcp.json` is meant to be committed with `${ENV_VAR}` placeholders.
- **D)** Replacing MCP Resources with `Bash` `curl` loses structured resource URIs and increases token/security overhead.

**Anti-Pattern Alert:**
*Secret Hardcoding & Scope Confusion*: Putting team MCP servers in `~/.claude.json` or raw secrets in `.mcp.json`.

</details>

---

### Q396. CCAR-F Exam Structure & December 2026 Blueprint Stability (Scenario 1 · Domain 1 · TS 1.2)
A study group notices that several other Anthropic certifications (such as CCAO-F and CCDV-F) expanded to 70 questions on December 7, 2026, and asks whether CCAR-F changed its exam format or domain weights. What is accurate as of late December 2026?

**A)** CCAR-F remains **60 scenario-based questions** in **120 minutes**, passing score **720/1000**, drawing **4 of 6 production scenarios** across **5 domains (27/18/20/20/15%)** and **30 task statements**.

**B)** CCAR-F expanded to 90 questions in 60 minutes with 8 domains.

**C)** CCAR-F removed Domain 3 (Claude Code) and Domain 4 (Structured Output) in December 2026.

**D)** CCAR-F no longer uses scenario-based questions and tests only raw tokenization math.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A

**Explanation:**
While sibling exams updated on December 7, 2026, **CCAR-F** retained its 60-question, 120-minute format, 720/1000 passing scaled score, 4-of-6 scenario structure, 5 weighted domains (27% / 18% / 20% / 20% / 15%), and 30 official task statements.

**Why other options are incorrect:**
- **B, C, D)** None of those structural changes occurred for CCAR-F, and tokenization math is explicitly out of scope.

**Anti-Pattern Alert:**
*Cross-Exam Confusion*: Conflating CCDV-F / CCAO-F blueprint changes with CCAR-F's 5-domain, 60-question blueprint.

</details>

---

### Q397. Zero-Hallucination Extraction with Native Schema Controls (Select Two) (Scenario 6 · Domain 4 · TS 4.3)
You are designing a high-volume invoice extraction pipeline using `claude-sonnet-5-6` where 35% of incoming documents omit `purchase_order_number` and `tax_id`. Which **TWO** architectural controls together guarantee syntactically valid output while preventing Claude from fabricating missing fields?

**A)** Enable `strict: true` on the extraction tool definition (with `additionalProperties: false`) or `output_config.format` (`json_schema`) for direct JSON responses.

**B)** Declare optional/uncertain fields as nullable (`"type": ["string", "null"]`) so Claude returns `null` when a value is absent from the source.

**C)** Mark every field in `required` as `"type": "string"` and instruct Claude `"Do not lie"` in the system prompt.

**D)** Ask Claude to wrap JSON in ` ```json ` markdown blocks and strip prose with a regex.

**E)** Run a validation-retry loop up to 10 times whenever `purchase_order_number` returns `null`.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A, B

**Explanation:**
Combining native schema enforcement (`strict: true` on `tool_use` or `output_config.format`) with nullable field types (`["string", "null"]`) eliminates JSON syntax failures while giving Claude an explicit, honest representation (`null`) for absent source facts.

**Why other options are incorrect:**
- **C)** Non-nullable required strings pressure the model into fabricating plausible values when documents omit fields.
- **D)** Markdown regex parsing is brittle and unnecessary when native schema enforcement exists.
- **E)** Retrying when a fact is genuinely absent from the source document wastes tokens and encourages hallucination.

**Anti-Pattern Alert:**
*Required-Field Fabrication*: Forcing non-nullable strings on optional document attributes.

</details>

---

### Q398. Long-Horizon Session Continuity & Context Protection (Select Two) (Scenario 3 · Domain 5 · TS 5.1, TS 5.4)
A multi-step legal and financial research agent runs across long sessions on `claude-opus-5-6` (1M context) and occasionally hits `max_tokens` or `pause_turn` mid-report while accumulating large tool outputs. Which **TWO** practices preserve exact transactional figures and allow seamless recovery?

**A)** Use the `resumption-2026-10-08` beta header and returned resumption token to continue interrupted `max_tokens` / `pause_turn` responses without restarting the turn.

**B)** Maintain an immutable **Case Facts** block outside summarized history and offload deep exploration artifacts to disk scratchpads (keeping `MEMORY.md` under 200 lines / 25 KB).

**C)** Rely on progressive prose summarization alone to remember exact invoice dollar amounts and dates.

**D)** Append all 55 raw CRM fields from every tool call directly into `messages` so nothing is ever trimmed.

**E)** Average conflicting financial figures from two different quarters into a single blended number.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A, B

**Explanation:**
Resumable Messages (`resumption-2026-10-08`) seamlessly continues truncated turns, while an immutable Case Facts block + disk scratchpads (respecting the 200-line / 25 KB `MEMORY.md` cap) protect exact IDs, amounts, and dates from progressive summarization loss.

**Why other options are incorrect:**
- **C)** Prose summarization erodes exact numbers and dates.
- **D)** Unchecked raw tool payloads cause context saturation and attention dilution.
- **E)** Averaging conflicting statistics invents a synthetic number; always preserve both with citations.

**Anti-Pattern Alert:**
*Lossy Summarization & Raw Payload Bloat*: Trusting prose summaries with exact figures or dumping untrimmed tool payloads into context.

</details>

---

### Q399. Adjusting Effort Levels in Claude Code 5.6 During Plan vs. Direct Execution (Scenario 2 · Domain 3 · TS 3.4)
An engineer is using Claude Code with `claude-sonnet-5-6` (which defaults to `medium` effort). For a complex 14-file service migration, they want deeper upfront architectural reasoning in Plan Mode, and then want to dial effort back down for a trivial single-line typo fix. How can they adjust effort dynamically in Claude Code `v2.1.354+`?

**A)** Use `Shift+Up` / `Shift+Down` (or `/effort`) to raise effort during Plan Mode and lower it for simple direct edits.

**B)** Edit `pyproject.toml` and restart the OS between every prompt.

**C)** Effort cannot be changed once a session starts; you must reinstall Claude Code.

**D)** Set `temperature=1.0` in `.mcp.json`.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A

**Explanation:**
Claude Code `v2.1.354+` added `Shift+Up`/`Down` (and `Ctrl+X` then `=`/`-` in Apple Terminal) alongside `/effort` to dynamically adjust reasoning effort on newer models.

**Why other options are incorrect:**
- **B, C)** Effort can be adjusted interactively without reinstalling or restarting.
- **D)** `.mcp.json` does not configure sampling `temperature`, and `temperature` is incompatible with thinking.

**Anti-Pattern Alert:**
*Fixed-Effort Overkill*: Running maximum effort on trivial single-line edits or leaving default `medium` effort when deep architectural planning needs higher reasoning.

</details>

---

### Q400. Anthropic Academy Production Pattern: Parallel Subagents + Deterministic Hooks (Scenario 3 · Domain 1 · TS 1.3, TS 1.5)
In Anthropic's *"Building with the Claude API"* and Agent SDK best practices, a coordinator delegates research across 3 independent data sources while enforcing a strict `$500` refund cap and trimming bloated 50-field CRM payloads. Which architecture implements all three requirements cleanly?

**A)** Allow `"Agent"` (formerly `"Task"`) in the coordinator's `allowedTools`, emit all 3 subagent calls in a **single turn** with explicit context in each prompt, enforce the `$500` cap in a deterministic `PreToolUse` hook, and trim the 50-field CRM payload in a `PostToolUse` hook.

**B)** Spawn the 3 subagents sequentially across 3 separate turns, enforce the `$500` cap via bold text in the system prompt, and let subagents inherit the coordinator's full chat history.

**C)** Connect the 3 subagents in a peer-to-peer mesh so they coordinate directly without the coordinator.

**D)** Pass all 50 raw CRM fields to every subagent and filter them with a regex after the final report is written.

<details>
<summary>Show Answer & Explanation</summary>

**Correct Answer:** A

**Explanation:**
Single-turn parallel `Agent` (Task) spawning cuts latency by 40–60%, explicit prompt context respects subagent isolation, `PreToolUse` enforces non-negotiable financial caps deterministically, and `PostToolUse` trims bloated payloads before they enter context.

**Why other options are incorrect:**
- **B)** Sequential spawning wastes latency, prompt-only caps fail probabilistically, and subagents do not inherit parent history.
- **C)** Peer-to-peer mesh topologies create O(N²) message chaos and lose central observability.
- **D)** Filtering after the fact still bloats intermediate context windows and degrades attention.

**Anti-Pattern Alert:**
*Sequential Fan-Out & Prompt-Only Guardrails*: Serializing independent subagents or relying on prose instead of `PreToolUse`/`PostToolUse` hooks.

</details>
