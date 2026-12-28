# Workspace Agent Configuration

- **Execution Safety**: Strictly follow [.agents/rules/no_claude_api_execution.md](.agents/rules/no_claude_api_execution.md).
- **Context & Mermaid Rules**: Follow [.agents/rules/context_and_mermaid.md](.agents/rules/context_and_mermaid.md) for Extended Thinking and October 2026 Mermaid standards.
- **Environment**: WSL Ubuntu-26.04 (`wsl -d Ubuntu-26.04 bash -c "~/.local/bin/uv run <cmd>"`).
- **Interview & Architecture Prep**: See [GEMINI.md](GEMINI.md) and on-demand skills in [.agents/skills/](.agents/skills/).
- **Study Wiki Homepage Isolation (`docs/WIKI-HOME.md`)**: `scripts/build_wiki_data.py` serves `docs/WIKI-HOME.md` as the Study Wiki homepage (`README.md` key) so GitHub `README.md` edits never overwrite the Wiki homepage. Keep `docs/WIKI-HOME.md` free of local CLI/pytest commands, raw GitHub links, and repo directory maps, and run `python scripts/build_wiki_data.py` after updating it.
