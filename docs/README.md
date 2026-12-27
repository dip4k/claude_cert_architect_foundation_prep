# 🌐 Local Study Wiki & Practice Exam Simulator (`CCAR-F`)

This folder contains a zero-dependency static web application that turns the `CCAR-F` repository—**One-Doc Master Notes**, blueprint, domain study guides (`domain1`–`domain5`), scenarios, interactive Jupyter notebooks (via Pyodide), and `practice_exam_bank_300/` (`400` items)—into a browser-based Study Wiki and Exam Simulator.

## Features

- **Study Wiki:**
  - Open **Suite Home**, **One-Doc Master Notes**, or **Exam Blueprint** directly from the topbar **📘 Master Notes** button or expanded **Overview & Blueprint** sidebar section.
  - **Per-Page Study Notes (`📝 My Notes`):** Save personal reminders, scenario SLAs, and exam traps per page in browser `localStorage`.
  - Renders syntax-highlighted code, Mermaid diagrams (with Light/Dark `clusterBkg` support), interactive `.ipynb` Pyodide execution, and search (`Ctrl+K` or `/`).
- **Exam Simulator (`400` items):** Timed Exam Mode, Study / Practice Mode (with pause/resume & AI prompt export), and Domain Drills with `720` scaled scoring.

## Running Locally

```powershell
python -m http.server 8002 --directory docs
```

Then open `http://localhost:8002` in your browser (or open [index.html](./index.html) directly via `file://`).

## Rebuilding After Markdown/Notebook Edits

```powershell
python scripts/build_exam_data.py
python scripts/build_wiki_data.py
```

## Hosting on GitHub Pages

1. Push to GitHub.
2. Open **Settings → Pages** and select **GitHub Actions** (uses [.github/workflows/pages.yml](../.github/workflows/pages.yml)) or **Deploy from a branch** (`main` → `/docs`).
