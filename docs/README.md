# 🌐 Local Study Wiki & Practice Exam Simulator (`CCAR-F`)

This folder contains a zero-dependency static web application that turns the `CCAR-F` repository—blueprint, domain study guides (`domain1`–`domain5`), scenarios, interactive Jupyter notebooks (via Pyodide), and `practice_exam_bank_300/`—into a browser-based Study Wiki and Exam Simulator.

## Running Locally

```powershell
python -m http.server 8000 --directory docs
```

Then open `http://localhost:8000` in your browser (or open [index.html](./index.html) directly via `file://`).

## Rebuilding After Markdown/Notebook Edits

```powershell
python scripts/build_exam_data.py
python scripts/build_wiki_data.py
```

## Hosting on GitHub Pages

1. Push to GitHub.
2. Open **Settings → Pages** and select **GitHub Actions** (uses [.github/workflows/pages.yml](../.github/workflows/pages.yml)) or **Deploy from a branch** (`main` → `/docs`).
