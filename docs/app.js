(function () {
  "use strict";

  const DATA = window.CCDVF_EXAMS_DATA;
  const WIKI = window.CCDVF_WIKI_DATA;
  const STORAGE_SESSION_KEY = "ccarf_active_session_v1";
  const STORAGE_HISTORY_KEY = "ccarf_attempt_history_v1";
  const STORAGE_THEME_KEY = "ccarf_theme_v1";
  const STORAGE_SIDEBAR_KEY = "ccarf_sidebar_collapsed_v1";
  const STORAGE_COMPLETED_KEY = "ccarf_completed_pages_v1";
  const STORAGE_WIKI_NOTES_KEY = "ccarf_wiki_notes_v1";
  const MASTER_NOTES_PATH = "CCAR-F-One-Doc-Master-Notes.md";

  const state = {
    workspace: "wiki", // "wiki" | "sim"
    currentWikiPath: "README.md",
    mode: "exam", // "exam" | "practice"
    exam: null,
    currentIndex: 0,
    answers: {},
    flagged: {},
    checked: {},
    secondsLeft: 0,
    secondsElapsed: 0,
    timerId: null,
    paused: false,
  };

  const els = {
    navHomeBtn: document.getElementById("navHomeBtn"),
    navNotesBtn: document.getElementById("navNotesBtn"),
    navWikiBtn: document.getElementById("navWikiBtn"),
    navSimBtn: document.getElementById("navSimBtn"),
    navNotesToggleBtn: document.getElementById("navNotesToggleBtn"),
    sidebarToggleBtn: document.getElementById("sidebarToggleBtn"),
    tocToggleBtn: document.getElementById("tocToggleBtn"),
    wikiContentWrap: document.getElementById("wikiContentWrap"),
    backToTopBtn: document.getElementById("backToTopBtn"),
    wikiShell: document.getElementById("wikiShell"),
    wikiSidebar: document.getElementById("wikiSidebar"),
    wikiSearchInput: document.getElementById("wikiSearchInput"),
    wikiProgressLabel: document.getElementById("wikiProgressLabel"),
    wikiProgressBar: document.getElementById("wikiProgressBar"),
    wikiSearchResults: document.getElementById("wikiSearchResults"),
    wikiNavTree: document.getElementById("wikiNavTree"),
    wikiBreadcrumb: document.getElementById("wikiBreadcrumb"),
    wikiCompleteBtn: document.getElementById("wikiCompleteBtn"),
    wikiNotesToggleBtn: document.getElementById("wikiNotesToggleBtn"),
    wikiNotesPanel: document.getElementById("wikiNotesPanel"),
    wikiNotesInput: document.getElementById("wikiNotesInput"),
    wikiNotesStatus: document.getElementById("wikiNotesStatus"),
    wikiNotesClearBtn: document.getElementById("wikiNotesClearBtn"),
    wikiNotesCloseBtn: document.getElementById("wikiNotesCloseBtn"),
    wikiDomainPracticeBtn: document.getElementById("wikiDomainPracticeBtn"),
    wikiBody: document.getElementById("wikiBody"),
    wikiPager: document.getElementById("wikiPager"),
    wikiTocList: document.getElementById("wikiTocList"),
    simShell: document.getElementById("simShell"),
    homeView: document.getElementById("homeView"),
    runnerView: document.getElementById("runnerView"),
    resultsView: document.getElementById("resultsView"),
    themeToggleBtn: document.getElementById("themeToggleBtn"),
    examGrid: document.getElementById("examGrid"),
    domainSelect: document.getElementById("domainSelect"),
    startDomainDrillBtn: document.getElementById("startDomainDrillBtn"),
    resumeBanner: document.getElementById("resumeBanner"),
    resumeSummary: document.getElementById("resumeSummary"),
    resumeBtn: document.getElementById("resumeBtn"),
    discardResumeBtn: document.getElementById("discardResumeBtn"),
    historySection: document.getElementById("historySection"),
    historyList: document.getElementById("historyList"),
    clearHistoryBtn: document.getElementById("clearHistoryBtn"),
    exitExamBtn: document.getElementById("exitExamBtn"),
    runnerTitle: document.getElementById("runnerTitle"),
    runnerModeBadge: document.getElementById("runnerModeBadge"),
    timerBox: document.getElementById("timerBox"),
    timerDisplay: document.getElementById("timerDisplay"),
    pausePracticeBtn: document.getElementById("pausePracticeBtn"),
    pauseOverlay: document.getElementById("pauseOverlay"),
    pauseSummary: document.getElementById("pauseSummary"),
    resumePracticeBtn: document.getElementById("resumePracticeBtn"),
    savePauseExitBtn: document.getElementById("savePauseExitBtn"),
    runnerLayout: document.getElementById("runnerLayout"),
    submitExamBtn: document.getElementById("submitExamBtn"),
    qNumberBadge: document.getElementById("qNumberBadge"),
    qIdBadge: document.getElementById("qIdBadge"),
    qDomainBadge: document.getElementById("qDomainBadge"),
    qMultiBadge: document.getElementById("qMultiBadge"),
    flagBtn: document.getElementById("flagBtn"),
    qPrompt: document.getElementById("qPrompt"),
    qOptions: document.getElementById("qOptions"),
    practiceCheckRow: document.getElementById("practiceCheckRow"),
    checkAnswerBtn: document.getElementById("checkAnswerBtn"),
    copyQuestionPromptBtn: document.getElementById("copyQuestionPromptBtn"),
    rationalePanel: document.getElementById("rationalePanel"),
    prevBtn: document.getElementById("prevBtn"),
    nextBtn: document.getElementById("nextBtn"),
    answeredCountLabel: document.getElementById("answeredCountLabel"),
    questionGrid: document.getElementById("questionGrid"),
    resultsTitle: document.getElementById("resultsTitle"),
    resultsSubtitle: document.getElementById("resultsSubtitle"),
    retakeBtn: document.getElementById("retakeBtn"),
    resultsHomeBtn: document.getElementById("resultsHomeBtn"),
    scaledScoreVal: document.getElementById("scaledScoreVal"),
    passBadge: document.getElementById("passBadge"),
    rawScoreVal: document.getElementById("rawScoreVal"),
    percentVal: document.getElementById("percentVal"),
    timeUsedVal: document.getElementById("timeUsedVal"),
    flaggedSummaryVal: document.getElementById("flaggedSummaryVal"),
    domainBars: document.getElementById("domainBars"),
    reviewList: document.getElementById("reviewList"),
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function slugify(text) {
    return String(text)
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s/g, "-");
  }

  function resolveRepoPath(basePath, target) {
    const clean = target.split("#")[0];
    if (!clean) return basePath;
    const baseParts = basePath.split("/").slice(0, -1);
    const relParts = clean.split("/");
    for (const part of relParts) {
      if (!part || part === ".") continue;
      if (part === "..") baseParts.pop();
      else baseParts.push(part);
    }
    return baseParts.join("/");
  }

  function renderInline(raw, basePath) {
    const codeTokens = [];
    let s = escapeHtml(raw).replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${code}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });

    const renderHref = (href, labelHtml) => {
      const selfPagesPrefix = "https://dip4k.github.io/claude_cert_architect_foundation_prep/";
      if (href === selfPagesPrefix || href === selfPagesPrefix.slice(0, -1)) {
        return `<a href="#wiki/README.md" data-wiki-path="README.md">${labelHtml}</a>`;
      }
      if (href.startsWith(selfPagesPrefix + "#")) {
        const frag = href.slice(selfPagesPrefix.length);
        if (frag === "#simulator") {
          return `<a href="#simulator">${labelHtml}</a>`;
        }
        if (frag.startsWith("#wiki/")) {
          const rest = frag.slice("#wiki/".length);
          const hashPos = rest.indexOf("#");
          const rawPath = hashPos >= 0 ? rest.slice(0, hashPos) : rest;
          const anchor = hashPos >= 0 ? decodeURIComponent(rest.slice(hashPos + 1)) : "";
          const decodedPath = decodeURIComponent(rawPath);
          const hashSuffix = anchor ? `#${encodeURIComponent(anchor)}` : "";
          const anchorAttr = anchor ? ` data-wiki-anchor="${escapeHtml(anchor)}"` : "";
          return `<a href="#wiki/${encodeURIComponent(decodedPath)}${hashSuffix}" data-wiki-path="${escapeHtml(decodedPath)}"${anchorAttr}>${labelHtml}</a>`;
        }
      }
      if (href.startsWith("http://") || href.startsWith("https://")) {
        return `<a href="${href}" target="_blank" rel="noopener">${labelHtml}</a>`;
      }
      if (href === "#simulator") {
        return `<a href="#simulator">${labelHtml}</a>`;
      }
      if (href.startsWith("#")) {
        const anchor = href.slice(1);
        const wikiHref = `#wiki/${encodeURIComponent(basePath)}#${encodeURIComponent(anchor)}`;
        return `<a href="${wikiHref}" data-wiki-path="${escapeHtml(basePath)}" data-wiki-anchor="${escapeHtml(anchor)}">${labelHtml}</a>`;
      }
      const hashIdx = href.indexOf("#");
      const anchor = hashIdx >= 0 ? href.slice(hashIdx + 1) : "";
      const resolved = resolveRepoPath(basePath, href);
      if (WIKI && WIKI.pages[resolved]) {
        const hashSuffix = anchor ? `#${encodeURIComponent(anchor)}` : "";
        const anchorAttr = anchor ? ` data-wiki-anchor="${escapeHtml(anchor)}"` : "";
        return `<a href="#wiki/${encodeURIComponent(resolved)}${hashSuffix}" data-wiki-path="${escapeHtml(resolved)}"${anchorAttr}>${labelHtml}</a>`;
      }
      if (resolved.startsWith("Mock-Exams/") || resolved === "Question-Bank/Questions.md") {
        return `<a href="#simulator" data-sim-source="${escapeHtml(resolved)}">${labelHtml}</a>`;
      }
      if (resolved) {
        const kind = resolved.endsWith("/") ? "tree" : "blob";
        const hashSuffix = anchor ? `#${encodeURI(anchor)}` : "";
        return `<a href="https://github.com/dip4k/claude_cert_architect_foundation_prep/${kind}/main/${encodeURI(resolved)}${hashSuffix}" target="_blank" rel="noopener">${labelHtml}</a>`;
      }
      return `<span class="muted" title="${escapeHtml(resolved)}">${labelHtml}</span>`;
    };

    // 1. Linked images / badges: [![alt](imgSrc)](href)
    s = s.replace(
      /\[!\[([^\]]*)\]\(((?:[^()]|\([^)]*\))+)\)\]\(((?:[^()]|\([^)]*\))+)\)/g,
      (_, alt, imgSrc, href) => {
        const imgHtml = `<img class="md-badge" src="${imgSrc}" alt="${alt}" loading="lazy" />`;
        return renderHref(href, imgHtml);
      }
    );

    // 2. Standalone images: ![alt](src)
    s = s.replace(/!\[([^\]]*)\]\(((?:[^()]|\([^)]*\))+)\)/g, (_, alt, src) => {
      return `<img class="md-img" src="${src}" alt="${alt}" loading="lazy" />`;
    });

    // 3. Standard links: [label](href)
    s = s.replace(/\[([^\]]+)\]\(((?:[^()]|\([^)]*\))+)\)/g, (_, label, href) => {
      return renderHref(href, label);
    });

    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    s = s.replace(/&lt;br\s*\/?&gt;/gi, "<br />");
    s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)] || "");
    return s;
  }

  function renderMarkdown(mdText, basePath, tocOut) {
    const lines = String(mdText || "").replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      if (trimmed.startsWith("```")) {
        const lang = trimmed.slice(3).trim().toLowerCase();
        const codeLines = [];
        i += 1;
        while (i < lines.length && !lines[i].trim().startsWith("```")) {
          codeLines.push(lines[i]);
          i += 1;
        }
        i += 1;
        const codeStr = codeLines.join("\n").replace(/^\n+|\n+$/g, "");
        if (lang === "mermaid") {
          html.push(`
            <div class="mermaid-wrap" data-zoom="100">
              <div class="mermaid-toolbar">
                <span>Diagram</span>
                <div class="mermaid-zoom-controls">
                  <button class="mermaid-zoom-btn" data-zoom-action="out" type="button" title="Zoom out">−</button>
                  <button class="mermaid-zoom-btn mermaid-zoom-reset" data-zoom-action="reset" type="button" title="Reset zoom">100%</button>
                  <button class="mermaid-zoom-btn" data-zoom-action="in" type="button" title="Zoom in">+</button>
                  <button class="mermaid-zoom-btn" data-zoom-action="full" type="button" title="Toggle fullscreen">⤢</button>
                </div>
              </div>
              <div class="mermaid-viewport">
                <div class="mermaid" data-mermaid-src="${escapeHtml(codeStr)}">${escapeHtml(codeStr)}</div>
              </div>
            </div>
          `);
        } else {
          const langLabel = lang || "text";
          const langCls = lang ? ` class="language-${escapeHtml(lang)}"` : "";
          const lineCount = codeStr.split("\n").length;
          const gutterHtml =
            lineCount >= 3
              ? `<div class="code-gutter" aria-hidden="true">${Array.from({ length: lineCount }, (_, n) => n + 1).join("<br />")}</div>`
              : "";
          const blockHtml = `
            <div class="code-block-wrap" data-lang="${escapeHtml(langLabel)}">
              <div class="code-block-header">
                <span>${escapeHtml(langLabel)}</span>
                <button class="copy-code-btn" type="button">Copy</button>
              </div>
              <div class="code-body-grid">${gutterHtml}<pre><code${langCls}>${highlightCode(codeStr)}</code></pre></div>
            </div>
          `;
          // Group adjacent Python + TypeScript/JS blocks into tabbed view
          const prev = html[html.length - 1] || "";
          const isTs = ["typescript", "ts", "javascript", "js"].includes(langLabel);
          if (isTs && prev.includes('data-lang="python"') && !prev.includes("code-tabs-wrap")) {
            html.pop();
            html.push(`
              <div class="code-tabs-wrap">
                <div class="code-tabs-bar">
                  <div class="code-tabs-btns">
                    <button class="code-tab-btn active" data-tab-idx="0" type="button">Python</button>
                    <button class="code-tab-btn" data-tab-idx="1" type="button">${langLabel === "js" || langLabel === "javascript" ? "JavaScript" : "TypeScript"}</button>
                  </div>
                  <button class="copy-code-btn tab-copy-btn" type="button">Copy</button>
                </div>
                <div class="code-tab-pane">${prev}</div>
                <div class="code-tab-pane hidden">${blockHtml}</div>
              </div>
            `);
          } else {
            html.push(blockHtml);
          }
        }
        continue;
      }

      if (!trimmed) {
        i += 1;
        continue;
      }

      if (/^---+$/.test(trimmed)) {
        html.push("<hr />");
        i += 1;
        continue;
      }

      if (/^<details(?:\s[^>]*)?>$/i.test(trimmed)) {
        const innerLines = [];
        let summaryText = "Show Details";
        i += 1;
        while (i < lines.length && !/^<\/details>$/i.test(lines[i].trim())) {
          const cur = lines[i].trim();
          const sumMatch = cur.match(/^<summary>(.*?)<\/summary>$/i);
          if (sumMatch) {
            summaryText = sumMatch[1];
          } else {
            innerLines.push(lines[i]);
          }
          i += 1;
        }
        if (i < lines.length) i += 1;
        html.push(
          `<details class="md-details"><summary>${renderInline(summaryText, basePath)}</summary><div class="md-details-body">${renderMarkdown(innerLines.join("\n"), basePath, null)}</div></details>`
        );
        continue;
      }

      const hMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
      if (hMatch) {
        const level = Math.min(hMatch[1].length, 6);
        const rawHeading = hMatch[2].trim();
        const id = slugify(rawHeading);
        if (tocOut && (level === 2 || level === 3)) {
          tocOut.push({ level, id, text: rawHeading.replace(/`/g, "") });
        }
        html.push(`<h${level} id="${escapeHtml(id)}">${renderInline(rawHeading, basePath)}</h${level}>`);
        i += 1;
        continue;
      }

      if (trimmed.startsWith("|") && i + 1 < lines.length && /^\|?[\s:-]+\|/.test(lines[i + 1].trim())) {
        const parseRow = (r) =>
          r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
        const headers = parseRow(line);
        i += 2;
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          rows.push(parseRow(lines[i]));
          i += 1;
        }
        const thead = `<thead><tr>${headers.map((h) => `<th>${renderInline(h, basePath)}</th>`).join("")}</tr></thead>`;
        const tbody = `<tbody>${rows
          .map((r) => `<tr>${r.map((c) => `<td>${renderInline(c, basePath)}</td>`).join("")}</tr>`)
          .join("")}</tbody>`;
        html.push(`<table>${thead}${tbody}</table>`);
        continue;
      }

      if (trimmed.startsWith(">")) {
        const bqLines = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) {
          bqLines.push(lines[i].trim().replace(/^>\s?/, ""));
          i += 1;
        }
        let cls = "";
        if (bqLines[0]) {
          const alertMatch = bqLines[0].match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$/i);
          if (alertMatch) {
            cls = ` class="alert-${alertMatch[1].toLowerCase()}"`;
            bqLines[0] = `**${alertMatch[1].toUpperCase()}:** ${alertMatch[2]}`;
          }
        }
        html.push(`<blockquote${cls}>${renderMarkdown(bqLines.join("\n"), basePath, null)}</blockquote>`);
        continue;
      }

      if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
        const ordered = /^\d+\.\s+/.test(trimmed);
        const startMatch = ordered ? trimmed.match(/^(\d+)\.\s+/) : null;
        const startNum = startMatch ? Number(startMatch[1]) : 1;
        const tag = ordered ? "ol" : "ul";
        const rawItems = [];
        while (
          i < lines.length &&
          (ordered ? /^\d+\.\s+/.test(lines[i].trim()) : /^[-*]\s+/.test(lines[i].trim()))
        ) {
          const itemText = lines[i].trim().replace(ordered ? /^\d+\.\s+/ : /^[-*]\s+/, "");
          const subBullets = [];
          i += 1;
          while (i < lines.length && (/^\s{2,}[-*]\s+/.test(lines[i]) || (!lines[i].trim() && i + 1 < lines.length && /^\s{2,}[-*]\s+/.test(lines[i + 1])))) {
            if (lines[i].trim()) {
              subBullets.push(lines[i].trim().replace(/^[-*]\s+/, ""));
            }
            i += 1;
          }
          rawItems.push({ text: itemText, subBullets });
        }
        const paramPattern = /^(?:\*\*`([^`]+)`(?::)?\*\*|`([^`]+)`)(?::)?\s+(.+)$/;
        if (!ordered && rawItems.length >= 2 && rawItems.every((it) => !it.subBullets.length && paramPattern.test(it.text))) {
          const rows = rawItems.map((it) => {
            const m = it.text.match(paramPattern);
            const term = m[1] || m[2];
            const desc = m[3];
            return `<div class="param-row"><div class="param-name"><code>${escapeHtml(term)}</code></div><div class="param-desc">${renderInline(desc, basePath)}</div></div>`;
          });
          html.push(`<div class="param-list">${rows.join("")}</div>`);
        } else {
          const classifySubItem = (raw) => {
            const m = String(raw || "").match(/^\*\*([^*]+?):\*\*/);
            if (!m) return null;
            const label = m[1].trim().toLowerCase();
            if (label === "likely cause" || label === "cause" || label === "root cause") {
              return { cls: "sub-cause", icon: "🔎" };
            }
            if (label === "evidence to inspect" || label === "evidence") {
              return { cls: "sub-evidence", icon: "📋" };
            }
            if (label === "correct diagnosis" || label === "diagnosis") {
              return { cls: "sub-diagnosis", icon: "🩺" };
            }
            if (label === "recommended fix" || label === "fix" || label === "exact fix" || label === "diagnosis and fix") {
              return { cls: "sub-fix", icon: "✅" };
            }
            if (label === "exam trap" || label === "warning" || label === "pitfall") {
              return { cls: "sub-trap", icon: "⚠️" };
            }
            if (/^[a-e]\s+is\s+(wrong|incorrect)\b/.test(label)) {
              return { cls: "sub-wrong", icon: "❌" };
            }
            return null;
          };
          const classifyRecallItem = (raw) => {
            const m = String(raw || "").match(/^\*\*([^*]+?):\*\*/);
            if (!m) return null;
            const label = m[1].trim().toLowerCase();
            if (/^flashcard\b/.test(label)) return { cls: "recall-flashcard", icon: "🃏" };
            if (/^scenario prompt\b/.test(label)) return { cls: "recall-scenario", icon: "🎯" };
            if (/^teach-back prompt\b/.test(label)) return { cls: "recall-teach", icon: "🗣️" };
            if (/^debug prompt\b/.test(label)) return { cls: "recall-debug", icon: "🐞" };
            if (/^active recall\b/.test(label)) return { cls: "recall-flashcard", icon: "🧠" };
            if (/\bdrill\b/.test(label)) return { cls: "recall-scenario", icon: "🛠️" };
            if (/^answer\s+\d+\b/.test(label)) return { cls: "recall-answer", icon: "✅" };
            return null;
          };
          const startAttr = ordered && startNum !== 1 ? ` start="${startNum}"` : "";
          const listHtml = rawItems
            .map((it) => {
              const metaList = it.subBullets.map((sb) => classifySubItem(sb));
              const isFailureCard = metaList.some((m) => m && m.cls !== "sub-wrong");
              const recallMeta = !isFailureCard ? classifyRecallItem(it.text) : null;
              const nested = it.subBullets.length
                ? `<div class="sub-items${isFailureCard ? " fm-sub-items" : ""}">${it.subBullets
                    .map((sb, idx) => {
                      const meta = metaList[idx];
                      if (meta) {
                        return `<div class="sub-item sub-tagged ${meta.cls}"><span class="sub-icon" aria-hidden="true">${meta.icon}</span><div class="sub-content">${renderInline(sb, basePath)}</div></div>`;
                      }
                      return `<div class="sub-item">${renderInline(sb, basePath)}</div>`;
                    })
                    .join("")}</div>`
                : "";
              if (recallMeta) {
                return `<li class="recall-card ${recallMeta.cls}"><span class="recall-icon" aria-hidden="true">${recallMeta.icon}</span><div class="recall-content">${renderInline(it.text, basePath)}${nested}</div></li>`;
              }
              const leadIcon = isFailureCard && !/^\s*[\u{1F300}-\u{1FAFF}⚠️❌✅]/u.test(it.text)
                ? '<span class="fm-lead-icon" aria-hidden="true">🚨</span>'
                : "";
              return `<li${isFailureCard ? ' class="fm-card"' : ""}>${leadIcon}${renderInline(it.text, basePath)}${nested}</li>`;
            })
            .join("");
          html.push(`<${tag}${startAttr}>${listHtml}</${tag}>`);
        }
        continue;
      }

      const para = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !lines[i].trim().startsWith("```") &&
        !lines[i].trim().startsWith("#") &&
        !lines[i].trim().startsWith(">") &&
        !lines[i].trim().startsWith("|") &&
        !/^---+$/.test(lines[i].trim()) &&
        !/^[-*]\s+/.test(lines[i].trim()) &&
        !/^\d+\.\s+/.test(lines[i].trim())
      ) {
        para.push(lines[i].trim());
        i += 1;
      }
      if (!para.length && i < lines.length) {
        para.push(lines[i].trim());
        i += 1;
      }
      html.push(`<p>${renderInline(para.join(" "), basePath)}</p>`);
    }

    return html.join("\n");
  }

  function highlightCode(rawCode) {
    const src = String(rawCode || "");
    const kwSet = new Set([
      "def", "class", "import", "from", "as", "return", "if", "elif", "else",
      "for", "while", "in", "not", "and", "or", "is", "try", "except", "finally",
      "with", "async", "await", "yield", "raise", "pass", "break", "continue",
      "lambda", "const", "let", "var", "function", "export", "default", "type",
      "interface", "new", "throw", "catch", "switch", "case",
    ]);
    const constSet = new Set(["None", "True", "False", "null", "true", "false", "self", "cls"]);
    const builtinSet = new Set([
      "str", "int", "float", "bool", "list", "dict", "tuple", "set", "bytes",
      "any", "all", "len", "print", "isinstance", "issubclass", "round", "min",
      "max", "sum", "sorted", "enumerate", "zip", "range", "type", "object",
      "Exception", "ValueError", "TypeError", "KeyError", "AssertionError",
    ]);
    const tokenRe =
      /(#[^\n]*|\/\/[^\n]*|@[A-Za-z_][A-Za-z0-9_.]*|[rfbuRFBU]{0,2}"""[\s\S]*?"""|[rfbuRFBU]{0,2}'''[\s\S]*?'''|[rfbuRFBU]{0,2}"(?:\\.|[^"\\])*"(?=\s*:)|[rfbuRFBU]{0,2}"(?:\\.|[^"\\])*"|[rfbuRFBU]{0,2}'(?:\\.|[^'\\])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*(?=\s*\()|\b[A-Za-z_][A-Za-z0-9_]*(?=\s*=[^=])|\b[A-Z][A-Za-z0-9_]*\b|\b[A-Za-z_][A-Za-z0-9_]*\b|->|==|!=|<=|>=|\|)/g;

    let out = "";
    let last = 0;
    for (const m of src.matchAll(tokenRe)) {
      const idx = m.index || 0;
      if (idx > last) out += escapeHtml(src.slice(last, idx));
      const tok = m[0];
      let cls = "";
      if (tok.startsWith("#") || tok.startsWith("//")) {
        cls = "tok-com";
      } else if (tok.startsWith("@")) {
        cls = "tok-dec";
      } else if (
        (tok.endsWith('"') || tok.endsWith("'")) &&
        /^([rfbuRFBU]{0,2})["']/.test(tok)
      ) {
        const after = src.slice(idx + tok.length);
        cls = /^\s*:/.test(after) ? "tok-key" : "tok-str";
      } else if (/^\d/.test(tok)) {
        cls = "tok-num";
      } else if (kwSet.has(tok)) {
        cls = "tok-kw";
      } else if (constSet.has(tok)) {
        cls = "tok-const";
      } else if (builtinSet.has(tok) || /^[A-Z][A-Za-z0-9_]*$/.test(tok)) {
        cls = "tok-type";
      } else if (/^(->|==|!=|<=|>=|\|)$/.test(tok)) {
        cls = "tok-op";
      } else if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(tok)) {
        const after = src.slice(idx + tok.length);
        if (/^\s*\(/.test(after)) cls = "tok-fn";
        else if (/^\s*=[^=]/.test(after)) cls = "tok-key";
      }
      out += cls ? `<span class="${cls}">${escapeHtml(tok)}</span>` : escapeHtml(tok);
      last = idx + tok.length;
    }
    if (last < src.length) out += escapeHtml(src.slice(last));
    return out;
  }

  function renderRichText(raw) {
    const text = String(raw || "");
    const parts = text.split(/(```[\s\S]*?```)/g);
    return parts
      .map((part) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          const inner = part.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, "");
          return `<pre><code>${escapeHtml(inner.trim())}</code></pre>`;
        }
        let safe = escapeHtml(part);
        safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
        safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
        safe = safe.replace(/\*([^*]+)\*/g, "<em>$1</em>");
        safe = safe.replace(/\n/g, "<br />");
        return safe;
      })
      .join("");
  }

  function formatSeconds(sec) {
    const s = Math.max(0, Math.floor(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const rem = s % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
    return `${String(m).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  }

  function setMobileSidebarOpen(isOpen) {
    const sidebarBackdrop = document.getElementById("sidebarBackdrop");
    if (!els.wikiSidebar || !els.wikiShell || !els.sidebarToggleBtn) return;
    els.wikiSidebar.classList.toggle("open", isOpen);
    els.wikiShell.classList.toggle("mobile-sidebar-open", isOpen);
    if (sidebarBackdrop) sidebarBackdrop.classList.toggle("hidden", !isOpen);
    els.sidebarToggleBtn.textContent = isOpen ? "‹" : "›";
  }

  function updateTopbarNavState(ws) {
    const isWiki = ws === "wiki";
    const isHome = isWiki && state.currentWikiPath === "README.md";
    const isNotes = isWiki && state.currentWikiPath === MASTER_NOTES_PATH;
    if (els.navHomeBtn) {
      els.navHomeBtn.className = `btn btn-sm ${isHome ? "btn-primary" : "btn-ghost"}`;
    }
    if (els.navNotesBtn) {
      els.navNotesBtn.className = `btn btn-sm ${isNotes ? "btn-primary" : "btn-ghost"}`;
    }
    els.navWikiBtn.className = `btn btn-sm ${isWiki && !isHome && !isNotes ? "btn-primary" : "btn-ghost"}`;
    els.navSimBtn.className = `btn btn-sm ${ws === "sim" ? "btn-primary" : "btn-ghost"}`;
  }

  function loadWikiNote(path) {
    if (!path) return "";
    try {
      const map = JSON.parse(localStorage.getItem(STORAGE_WIKI_NOTES_KEY) || "{}");
      return map[path] || "";
    } catch {
      return "";
    }
  }

  function saveWikiNote(path, text) {
    if (!path) return;
    try {
      const map = JSON.parse(localStorage.getItem(STORAGE_WIKI_NOTES_KEY) || "{}");
      if (text && text.trim()) map[path] = text;
      else delete map[path];
      localStorage.setItem(STORAGE_WIKI_NOTES_KEY, JSON.stringify(map));
    } catch {
      // ignore storage errors
    }
  }

  function syncWikiNotesUI(path) {
    const text = loadWikiNote(path);
    const hasNotes = Boolean(text.trim());
    if (els.wikiNotesInput) els.wikiNotesInput.value = text;
    if (els.wikiNotesToggleBtn) {
      els.wikiNotesToggleBtn.textContent = hasNotes ? "📝 My Notes •" : "📝 My Notes";
      els.wikiNotesToggleBtn.classList.toggle("has-notes", hasNotes);
    }
    if (els.navNotesToggleBtn) {
      els.navNotesToggleBtn.textContent = hasNotes ? "🗒 Notes •" : "🗒 Notes";
      els.navNotesToggleBtn.classList.toggle("has-notes", hasNotes);
    }
    if (els.wikiNotesStatus) {
      els.wikiNotesStatus.textContent = hasNotes ? "Saved locally in browser" : "No notes yet for this page";
    }
  }

  function switchWorkspace(ws) {
    state.workspace = ws;
    els.wikiShell.classList.toggle("hidden", ws !== "wiki");
    els.simShell.classList.toggle("hidden", ws !== "sim");
    if (els.sidebarToggleBtn) {
      els.sidebarToggleBtn.classList.toggle("hidden", ws !== "wiki");
    }
    if (ws !== "wiki") {
      setMobileSidebarOpen(false);
    }
    updateTopbarNavState(ws);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  // PYODIDE IN-BROWSER PYTHON RUNNER
  let pyodidePromise = null;
  let pyodideInstance = null;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  async function ensurePyodide(statusEl) {
    if (pyodideInstance) return pyodideInstance;
    if (!pyodidePromise) {
      pyodidePromise = (async () => {
        if (statusEl) statusEl.textContent = "Loading Python (Pyodide ~10s first time)...";
        if (!window.loadPyodide) {
          await loadScript("https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js");
        }
        const py = await window.loadPyodide({
          indexURL: "https://cdn.jsdelivr.net/pyodide/v0.27.2/full/",
        });
        // Mount repo helper Python modules into /repo
        py.FS.mkdirTree("/repo/Notebooks");
        py.FS.mkdirTree("/repo/Agent-Patterns");
        const pyFiles = (WIKI && WIKI.pythonFiles) || {};
        Object.entries(pyFiles).forEach(([rel, content]) => {
          const full = `/repo/${rel}`;
          const dir = full.slice(0, full.lastIndexOf("/"));
          if (dir) py.FS.mkdirTree(dir);
          py.FS.writeFile(full, content, { encoding: "utf8" });
        });
        await py.runPythonAsync(`
import importlib, os, sys
os.chdir("/repo/Notebooks")
for p in ("/repo", "/repo/Notebooks", "/repo/Agent-Patterns"):
    if p not in sys.path:
        sys.path.insert(0, p)
importlib.invalidate_caches()
`);
        pyodideInstance = py;
        if (statusEl) statusEl.textContent = "Python 3.12 (Pyodide) Ready";
        return py;
      })();
    }
    return pyodidePromise;
  }

  function preprocessNotebookCode(raw) {
    const skipped = [];
    const lines = String(raw || "").split("\n").map((line) => {
      const t = line.trim();
      if (t.startsWith("%pip ") || t.startsWith("!pip ") || t.startsWith("%")) {
        skipped.push(t);
        return `print("[browser] Skipped magic: ${t.replace(/"/g, '\\"')}")`;
      }
      return line;
    });
    return lines.join("\n");
  }

  async function runNotebookCell(cellEl, statusEl) {
    const runBtn = cellEl.querySelector(".nb-run-btn");
    const preCode = cellEl.querySelector("pre code");
    const editor = cellEl.querySelector(".nb-editor");
    const outEl = cellEl.querySelector(".nb-output");
    const rawCode = editor && !editor.classList.contains("hidden")
      ? editor.value
      : (cellEl.dataset.rawSource || preCode?.textContent || "");

    if (runBtn) {
      runBtn.disabled = true;
      runBtn.textContent = "Running...";
    }
    outEl.classList.remove("hidden", "nb-ok", "nb-err");
    outEl.textContent = "Running in browser Python...";

    try {
      const py = await ensurePyodide(statusEl);
      const code = preprocessNotebookCode(rawCode);
      py.globals.set("__nb_user_code__", code);
      const resultJson = await py.runPythonAsync(`
import io, json, traceback, contextlib
_buf_out = io.StringIO()
_buf_err = io.StringIO()
_ok = True
with contextlib.redirect_stdout(_buf_out), contextlib.redirect_stderr(_buf_err):
    try:
        exec(compile(__nb_user_code__, "<cell>", "exec"), globals())
    except Exception:
        _ok = False
        traceback.print_exc()
json.dumps({"ok": _ok, "out": _buf_out.getvalue(), "err": _buf_err.getvalue()})
`);
      const res = JSON.parse(resultJson);
      const combined = [res.out, res.err].filter(Boolean).join("\n").trim();
      outEl.textContent = combined || "(executed with no stdout output)";
      outEl.classList.add(res.ok ? "nb-ok" : "nb-err");
    } catch (err) {
      outEl.textContent = `Browser Python error: ${err.message || err}`;
      outEl.classList.add("nb-err");
    } finally {
      if (runBtn) {
        runBtn.disabled = false;
        runBtn.textContent = "▶ Run";
      }
    }
  }

  function getCompletedMap() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_COMPLETED_KEY) || "{}");
    } catch {
      return {};
    }
  }

  function updateProgressUI() {
    if (!WIKI || !els.wikiProgressLabel) return;
    const completed = getCompletedMap();
    const total = WIKI.pageCount || Object.keys(WIKI.pages).length;
    const doneCount = Object.keys(WIKI.pages).filter((p) => completed[p]).length;
    const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
    els.wikiProgressLabel.textContent = `${doneCount} / ${total} (${pct}%)`;
    if (els.wikiProgressBar) els.wikiProgressBar.style.width = `${pct}%`;

    if (els.wikiCompleteBtn && state.currentWikiPath) {
      const isDone = Boolean(completed[state.currentWikiPath]);
      els.wikiCompleteBtn.textContent = isDone ? "✓ Completed" : "○ Mark as Read";
      els.wikiCompleteBtn.classList.toggle("btn-completed", isDone);
    }
  }

  const openSidebarSections = new Set();

  const SECTION_ICONS = {
    overview: "🧭",
    domains: "📘",
    scenarios: "🧪",
    diagnostics: "⚡",
    cheatsheets: "⚡",
    notebooks: "📓",
    labs: "🛠️",
    capstone: "🛠️",
  };

  const DOMAIN_ICONS = {
    D1: "🤖",
    D2: "🌐",
    D3: "💻",
    D4: "🧪",
    D5: "💰",
    D6: "✍️",
    D7: "🔒",
    D8: "🛠️",
  };

  function getNavItemIcon(item) {
    const match = /\b(D[1-8])\b/.exec(item.title || "");
    if (match && DOMAIN_ICONS[match[1]]) return DOMAIN_ICONS[match[1]];
    if (item.path === "README.md") return "🏠";
    if (item.path === "LEARNING-ACTION-PLAN.md") return "🗺️";
    if ((item.path || "").includes("One-Doc-Master-Notes")) return "📘";
    if ((item.path || "").includes("Exam-Blueprint")) return "📋";
    if ((item.path || "").includes("Delta")) return "🔄";
    if ((item.path || "").includes("Coverage-Matrix")) return "📊";
    if ((item.path || "").includes("Error-Notebook")) return "⚠️";
    if (item.kind === "notebook") return "📓";
    if (item.kind === "python") return "🐍";
    return "";
  }

  function renderWikiSidebar() {
    if (!WIKI) return;
    const completed = getCompletedMap();
    updateProgressUI();
    els.wikiNavTree.innerHTML = "";
    WIKI.sections.forEach((sec) => {
      const isActiveGroup = sec.items.some((it) => it.path === state.currentWikiPath);
      if (isActiveGroup) openSidebarSections.add(sec.id);
      const details = document.createElement("details");
      details.className = "wiki-nav-group";
      details.open = openSidebarSections.has(sec.id);

      const secIcon = SECTION_ICONS[sec.id] || "📄";
      const summary = document.createElement("summary");
      summary.title = sec.title;
      summary.innerHTML = `<span class="tree-chevron" aria-hidden="true">▸</span><span class="nav-sec-icon" aria-hidden="true">${secIcon}</span><span>${escapeHtml(sec.title)}</span>`;
      details.addEventListener("toggle", () => {
        if (details.open) openSidebarSections.add(sec.id);
        else openSidebarSections.delete(sec.id);
      });
      details.appendChild(summary);

      const list = document.createElement("div");
      list.className = "wiki-nav-items";
      sec.items.forEach((item) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `wiki-nav-link${item.path === state.currentWikiPath ? " active" : ""}`;
        btn.title = item.title;
        const doneMark = completed[item.path] ? '<span class="nav-done-mark" title="Completed">✓</span>' : "";
        const itemIcon = getNavItemIcon(item);
        const iconHtml = itemIcon ? `<span class="nav-item-icon" aria-hidden="true">${itemIcon}</span>` : "";
        const pill =
          item.kind === "notebook"
            ? '<span class="nb-pill">📓 .ipynb</span>'
            : item.kind === "python"
            ? '<span class="nb-pill py-pill">🐍 .py</span>'
            : "";
        btn.innerHTML = `<span class="tree-label">${doneMark}${iconHtml}${escapeHtml(item.title)}</span>${pill}`;
        btn.addEventListener("click", () => {
          openWikiPage(item.path);
          setMobileSidebarOpen(false);
        });
        list.appendChild(btn);
      });
      details.appendChild(list);
      els.wikiNavTree.appendChild(details);
    });
    const activeBtn = els.wikiNavTree.querySelector(".wiki-nav-link.active");
    if (activeBtn && els.wikiSidebar) {
      const cRect = els.wikiSidebar.getBoundingClientRect();
      const elRect = activeBtn.getBoundingClientRect();
      if (elRect.top < cRect.top + 8) {
        els.wikiSidebar.scrollTop -= cRect.top - elRect.top + 12;
      } else if (elRect.bottom > cRect.bottom - 8) {
        els.wikiSidebar.scrollTop += elRect.bottom - cRect.bottom + 12;
      }
    }
  }

  function findWikiAnchorTarget(anchor) {
    if (!anchor || !els.wikiBody) return null;
    let decoded = anchor;
    try {
      decoded = decodeURIComponent(anchor);
    } catch (_) {}
    const direct = document.getElementById(decoded) || document.getElementById(anchor);
    if (direct && els.wikiBody.contains(direct)) return direct;
    const norm = decoded.toLowerCase().replace(/-+/g, "-");
    const headings = els.wikiBody.querySelectorAll("h1[id], h2[id], h3[id], h4[id], h5[id], h6[id]");
    for (const h of headings) {
      if (h.id.toLowerCase().replace(/-+/g, "-") === norm) {
        return h;
      }
    }
    return null;
  }

  function scrollToWikiAnchor(anchor) {
    const target = findWikiAnchorTarget(anchor);
    if (!target) return false;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (els.wikiTocList) {
      els.wikiTocList.querySelectorAll("a[data-toc-id]").forEach((link) => {
        link.classList.toggle("toc-active", link.dataset.tocId === target.id);
      });
    }
    return true;
  }

  function openWikiPage(rawPath, pushHash = true, anchor = "") {
    if (!WIKI || !WIKI.pages[rawPath]) return;
    const page = WIKI.pages[rawPath];
    const path = page.path || rawPath;
    const isSameLoadedPage =
      state.workspace === "wiki" &&
      state.currentWikiPath === path &&
      els.wikiBody &&
      els.wikiBody.children.length > 0;
    if (isSameLoadedPage && anchor) {
      if (pushHash) {
        window.location.hash = `#wiki/${encodeURIComponent(path)}#${encodeURIComponent(anchor)}`;
      }
      scrollToWikiAnchor(anchor);
      return;
    }

    state.currentWikiPath = path;
    switchWorkspace("wiki");
    syncWikiNotesUI(path);
    if (pushHash) {
      const hashSuffix = anchor ? `#${encodeURIComponent(anchor)}` : "";
      window.location.hash = `#wiki/${encodeURIComponent(path)}${hashSuffix}`;
    }

    const rawWords = page.kind === "notebook"
      ? (page.cells || []).map((c) => c.source || "").join(" ").trim().split(/\s+/).filter(Boolean).length
      : String(page.content || "").trim().split(/\s+/).filter(Boolean).length;
    const estMins = Math.max(1, Math.round(rawWords / 220));
    els.wikiBreadcrumb.textContent = `${page.sectionTitle}  /  ${page.path}  ·  ~${estMins} min read`;

    const domMatch = path.match(/(?:(D[1-8])-|domain([1-5])\/)/i);
    if (domMatch) {
      const dom = domMatch[1] ? domMatch[1].toUpperCase() : `D${domMatch[2]}`;
      els.wikiDomainPracticeBtn.classList.remove("hidden");
      els.wikiDomainPracticeBtn.textContent = `Practice ${dom} Questions →`;
      els.wikiDomainPracticeBtn.onclick = () => startDomainDrill(dom);
    } else if (
      path === "README.md" ||
      path === MASTER_NOTES_PATH ||
      path === "EXAM_BLUEPRINT.md" ||
      path === "practice_exam_bank_300/README.md"
    ) {
      els.wikiDomainPracticeBtn.classList.remove("hidden");
      els.wikiDomainPracticeBtn.textContent = "📝 Start Exam Simulator →";
      els.wikiDomainPracticeBtn.onclick = () => {
        window.location.hash = "#simulator";
        renderSimHome();
      };
    } else {
      els.wikiDomainPracticeBtn.classList.add("hidden");
    }

    const toc = [];
    if (page.kind === "notebook") {
      let codeIdx = 1;
      const toolbarHtml = `
        <div class="nb-toolbar">
          <div>
            <span class="badge badge-accent">In-Browser Python (Pyodide)</span>
            <span id="nbRuntimeStatus" class="muted" style="font-size:0.82rem;margin-left:0.45rem;">
              ${pyodideInstance ? "Python Ready" : "Click ▶ Run on any cell (Offline Simulation runs in browser)"}
            </span>
          </div>
          <div class="nb-toolbar-actions">
            <button id="nbRunAllBtn" class="btn btn-primary btn-sm" type="button">▶ Run All Offline Cells</button>
            <button id="nbResetRuntimeBtn" class="btn btn-ghost btn-sm" type="button">↺ Reset Runtime</button>
          </div>
        </div>
      `;
      const parts = page.cells.map((cell) => {
        if (cell.type === "markdown") {
          return `<div class="nb-cell">${renderMarkdown(cell.source, path, toc)}</div>`;
        }
        const label = `In [${codeIdx++}]`;
        const outHtml = cell.output
          ? `<div class="nb-output">${escapeHtml(cell.output)}</div>`
          : `<div class="nb-output hidden"></div>`;
        return `
          <div class="nb-cell nb-code-cell" data-raw-source="${escapeHtml(cell.source)}">
            <div class="nb-cell-label">
              <span>${label} · Python</span>
              <div class="nb-cell-actions">
                <button class="nb-run-btn" type="button">▶ Run</button>
                <button class="copy-code-btn nb-edit-btn" type="button">✎ Edit</button>
                <button class="copy-code-btn" type="button">Copy</button>
              </div>
            </div>
            <pre><code class="language-python">${highlightCode(cell.source)}</code></pre>
            <textarea class="nb-editor hidden" spellcheck="false">${escapeHtml(cell.source)}</textarea>
            ${outHtml}
          </div>
        `;
      });
      els.wikiBody.innerHTML = toolbarHtml + parts.join("\n");

      const statusEl = document.getElementById("nbRuntimeStatus");
      const runAllBtn = document.getElementById("nbRunAllBtn");
      const resetBtn = document.getElementById("nbResetRuntimeBtn");
      if (runAllBtn) {
        runAllBtn.onclick = async () => {
          runAllBtn.disabled = true;
          const cells = Array.from(els.wikiBody.querySelectorAll(".nb-code-cell"));
          for (const c of cells) {
            const raw = c.dataset.rawSource || "";
            if (raw.includes("Part 2") && raw.includes("LIVE_MODE")) continue;
            await runNotebookCell(c, statusEl);
          }
          runAllBtn.disabled = false;
        };
      }
      if (resetBtn) {
        resetBtn.onclick = () => {
          pyodideInstance = null;
          pyodidePromise = null;
          if (statusEl) statusEl.textContent = "Runtime reset. Click ▶ Run to re-initialize.";
        };
      }
    } else if (page.kind === "python") {
      const lineCount = page.content.split("\n").length;
      const gutterHtml =
        lineCount >= 3
          ? `<div class="code-gutter" aria-hidden="true">${Array.from({ length: lineCount }, (_, n) => n + 1).join("<br />")}</div>`
          : "";
      els.wikiBody.innerHTML = `
        <h1>${escapeHtml(page.title)}</h1>
        <div class="nb-toolbar">
          <div>
            <span class="badge badge-accent">Python 3.12+ Module</span>
            <span id="nbRuntimeStatus" class="muted" style="font-size:0.84rem;margin-left:0.45rem;">
              ${pyodideInstance ? "Python Ready" : "Click ▶ Run to execute this module in browser (Pyodide)"}
            </span>
          </div>
        </div>
        <div class="nb-cell nb-code-cell" data-raw-source="${escapeHtml(page.content)}">
          <div class="nb-cell-label">
            <span>${escapeHtml(page.path)}</span>
            <div class="nb-cell-actions">
              <button class="nb-run-btn" type="button">▶ Run</button>
              <button class="copy-code-btn nb-edit-btn" type="button">✎ Edit</button>
              <button class="copy-code-btn" type="button">Copy</button>
            </div>
          </div>
          <div class="code-body-grid">${gutterHtml}<pre><code class="language-python">${highlightCode(page.content)}</code></pre></div>
          <textarea class="nb-editor hidden" spellcheck="false">${escapeHtml(page.content)}</textarea>
          <div class="nb-output hidden"></div>
        </div>
      `;
    } else {
      els.wikiBody.innerHTML = renderMarkdown(page.content, path, toc);
    }

    const simplifyTocLabel = (raw) => {
      let s = String(raw || "").replace(/`/g, "").trim();
      s = s.replace(/\s*\([^)]{1,32}\)\s*$/g, "").trim();
      const sepMatch = s.match(/^(.{6,}?)(?:\s*[:—–]\s+.+)$/);
      if (sepMatch && !/^(?:D\d+|TS\s*\d+|Scenario\s*\d+|AD\d+)$/i.test(sepMatch[1].trim())) {
        s = sepMatch[1].trim();
      }
      if (s.length > 38) {
        s = s.slice(0, 36).replace(/\s+\S*$/, "").trim() + "…";
      }
      return s;
    };
    els.wikiTocList.innerHTML = toc
      .map(
        (t) =>
          `<li class="toc-h${t.level}"><a href="#${escapeHtml(t.id)}" data-toc-id="${escapeHtml(t.id)}" title="${escapeHtml(t.text)}">${escapeHtml(simplifyTocLabel(t.text))}</a></li>`
      )
      .join("");

    if (window.mermaid) {
      renderMermaidDiagrams();
    } else {
      window.addEventListener("load", renderMermaidDiagrams, { once: true });
    }

    // Pager (Previous / Back to top / Next)
    const orderedPaths = WIKI.sections.flatMap((s) => s.items.map((it) => it.path));
    const idx = orderedPaths.indexOf(path);
    const prevPath = idx > 0 ? orderedPaths[idx - 1] : null;
    const nextPath = idx >= 0 && idx < orderedPaths.length - 1 ? orderedPaths[idx + 1] : null;
    els.wikiPager.innerHTML = "";

    if (prevPath) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "pager-card pager-prev";
      card.innerHTML = `<span class="pager-dir">← Previous</span><span class="pager-title">${escapeHtml(WIKI.pages[prevPath].title)}</span>`;
      card.onclick = () => openWikiPage(prevPath);
      els.wikiPager.appendChild(card);
    } else {
      els.wikiPager.appendChild(document.createElement("span"));
    }

    const topBtn = document.createElement("button");
    topBtn.type = "button";
    topBtn.className = "btn btn-ghost btn-sm";
    topBtn.textContent = "↑ Top";
    topBtn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
    els.wikiPager.appendChild(topBtn);

    if (nextPath) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "pager-card pager-next";
      card.innerHTML = `<span class="pager-dir">Next →</span><span class="pager-title">${escapeHtml(WIKI.pages[nextPath].title)}</span>`;
      card.onclick = () => openWikiPage(nextPath);
      els.wikiPager.appendChild(card);
    } else {
      els.wikiPager.appendChild(document.createElement("span"));
    }

    renderWikiSidebar();
    if (anchor) {
      requestAnimationFrame(() => scrollToWikiAnchor(anchor));
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function runWikiSearch(query) {
    const q = query.trim().toLowerCase();
    if (!q || !WIKI) {
      els.wikiSearchResults.classList.add("hidden");
      els.wikiSearchResults.innerHTML = "";
      return;
    }
    const hits = [];
    Object.values(WIKI.pages).forEach((page) => {
      const hay =
        page.kind === "notebook"
          ? page.cells.map((c) => c.source).join("\n")
          : page.content;
      const lowerHay = hay.toLowerCase();
      const idx = lowerHay.indexOf(q);
      if (page.title.toLowerCase().includes(q) || idx >= 0) {
        let snippet = page.sectionTitle;
        if (idx >= 0) {
          const start = Math.max(0, idx - 25);
          const end = Math.min(hay.length, idx + q.length + 55);
          snippet = (start > 0 ? "…" : "") + hay.slice(start, end).replace(/\s+/g, " ").trim() + (end < hay.length ? "…" : "");
        }
        hits.push({ page, snippet });
      }
    });

    els.wikiSearchResults.classList.remove("hidden");
    els.wikiSearchResults.innerHTML = "";
    if (!hits.length) {
      els.wikiSearchResults.innerHTML = '<small class="muted">No matching pages.</small>';
      return;
    }
    hits.slice(0, 12).forEach(({ page, snippet }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "search-hit";
      btn.innerHTML = `<strong>${escapeHtml(page.title)}</strong><small>${escapeHtml(snippet)}</small>`;
      btn.onclick = () => {
        els.wikiSearchInput.value = "";
        els.wikiSearchResults.classList.add("hidden");
        openWikiPage(page.path);
      };
      els.wikiSearchResults.appendChild(btn);
    });
  }

  // SIMULATOR LOGIC
  function showSimView(name) {
    switchWorkspace("sim");
    els.homeView.classList.toggle("hidden", name !== "home");
    els.runnerView.classList.toggle("hidden", name !== "runner");
    els.resultsView.classList.toggle("hidden", name !== "results");
  }

  function classifyMermaidText(text) {
    const t = String(text || "").toLowerCase();
    if (/(security|safety|hitl|pii|guard|block|deny|injection|risk|fail|error|quarantine|redaction)/.test(t)) {
      return { key: "sec", icon: "🔒" };
    }
    if (/(eval|test|reliab|metric|valid|pass|check|cache|judge|score|audit)/.test(t)) {
      return { key: "eval", icon: "✅" };
    }
    if (/(tool|mcp|integrat|api|payload|schema|json|oauth|idempoten|extract)/.test(t)) {
      return { key: "tool", icon: "🛠️" };
    }
    if (/(deploy|ci|adr|govern|stakeholder|lifecycle|cloud|bedrock|vertex|foundry|surface|policy)/.test(t)) {
      return { key: "ops", icon: "🚀" };
    }
    if (/(rout|branch|triage|escalat|decision|if |choose|\?)/.test(t)) {
      return { key: "warn", icon: "⚡" };
    }
    return { key: "core", icon: "🤖" };
  }

  function enhanceMermaidSource(src) {
    return String(src || "").replace(/(\b[A-Za-z0-9_]+\s*\[\s*")([^"]+)("\s*\])/g, (m, p1, label, p3) => {
      if (/^[\u{1F300}-\u{1FAFF}✅⚡🔒🛠️🚀🤖]/u.test(label.trim())) return m;
      const { icon } = classifyMermaidText(label);
      return `${p1}${icon} ${label}${p3}`;
    });
  }

  function colorizeMermaidSvgs(nodes, isDark) {
    const palettes = isDark
      ? {
          sec:  { fill: "#3b1522", stroke: "#fb7185", text: "#fff1f2" },
          eval: { fill: "#0f2e26", stroke: "#34d399", text: "#ecfdf5" },
          tool: { fill: "#261b45", stroke: "#a78bfa", text: "#f5f3ff" },
          ops:  { fill: "#0f293d", stroke: "#38bdf8", text: "#f0f9ff" },
          warn: { fill: "#38250b", stroke: "#fbbf24", text: "#fffbeb" },
          core: { fill: "#17254a", stroke: "#60a5fa", text: "#eff6ff" },
        }
      : {
          sec:  { fill: "#fef2f2", stroke: "#b91c1c", text: "#450a0a" },
          eval: { fill: "#ecfdf5", stroke: "#047857", text: "#022c22" },
          tool: { fill: "#f5f3ff", stroke: "#6d28d9", text: "#2e1065" },
          ops:  { fill: "#f0f9ff", stroke: "#0369a1", text: "#082f49" },
          warn: { fill: "#fffbeb", stroke: "#b45309", text: "#451a03" },
          core: { fill: "#eff6ff", stroke: "#1d4ed8", text: "#172554" },
        };

    const edgeText = isDark ? "#f1f5f9" : "#0f172a";
    const edgeBg = isDark ? "#12192b" : "#ffffff";
    const arrowColor = isDark ? "#94a3b8" : "#334155";
    const fallbackOrder = ["core", "eval", "tool", "ops", "warn"];
    nodes.forEach((container) => {
      const nodeEls = container.querySelectorAll("g.node");
      nodeEls.forEach((g, idx) => {
        const labelText = g.textContent || "";
        const isDiamond = Boolean(g.querySelector("polygon"));
        let { key } = classifyMermaidText(labelText);
        if (isDiamond) key = "warn";
        else if (key === "core" && nodeEls.length > 3) {
          key = fallbackOrder[idx % fallbackOrder.length];
        }
        const pal = palettes[key] || palettes.core;
        g.querySelectorAll("rect, polygon, circle, ellipse, path").forEach((shape) => {
          shape.style.fill = pal.fill;
          shape.style.stroke = pal.stroke;
          shape.style.strokeWidth = "2px";
        });
        g.querySelectorAll("text, tspan, span, p, div").forEach((txt) => {
          txt.style.color = pal.text;
          txt.style.fill = pal.text;
        });
      });
      container.querySelectorAll(".edgeLabel, .edgeLabel span, .edgeLabel p, .edgeLabel div").forEach((el) => {
        el.style.color = edgeText;
        el.style.fill = edgeText;
        if (el.classList.contains("edgeLabel")) {
          el.style.backgroundColor = edgeBg;
        }
      });
      container.querySelectorAll(".edgePath path.path, path.flowchart-link").forEach((p) => {
        p.style.stroke = arrowColor;
        p.style.strokeWidth = "1.75px";
      });
      container.querySelectorAll("marker path").forEach((m) => {
        m.style.fill = arrowColor;
        m.style.stroke = arrowColor;
      });
    });
  }

  let mermaidRenderSeq = 0;

  async function renderMermaidDiagrams() {
    if (!window.mermaid || !els.wikiBody) return;
    const seq = ++mermaidRenderSeq;
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    try {
      window.mermaid.initialize({
        startOnLoad: false,
        theme: "base",
        flowchart: {
          padding: 20,
          nodeSpacing: 50,
          rankSpacing: 55,
        },
        themeVariables: isDark
          ? {
              darkMode: true,
              background: "#12192b",
              primaryColor: "#17254a",
              primaryTextColor: "#eff6ff",
              primaryBorderColor: "#60a5fa",
              clusterBkg: "#1a2338",
              clusterBorder: "#2f3f5e",
              titleColor: "#f8fafc",
              lineColor: "#94a3b8",
              edgeLabelBackground: "#12192b",
              fontFamily: "Inter, -apple-system, sans-serif",
              fontSize: "13px",
            }
          : {
              darkMode: false,
              background: "#ffffff",
              primaryColor: "#eff6ff",
              primaryTextColor: "#172554",
              primaryBorderColor: "#1d4ed8",
              clusterBkg: "#f8faff",
              clusterBorder: "#cbd5e1",
              titleColor: "#0f172a",
              lineColor: "#334155",
              edgeLabelBackground: "#ffffff",
              fontFamily: "Inter, -apple-system, sans-serif",
              fontSize: "13px",
            },
      });
      const nodes = Array.from(els.wikiBody.querySelectorAll(".mermaid"));
      for (const node of nodes) {
        if (seq !== mermaidRenderSeq || !node.isConnected) return;
        const src = node.getAttribute("data-mermaid-src");
        if (src) {
          node.removeAttribute("data-processed");
          node.textContent = enhanceMermaidSource(src);
        }
        try {
          await window.mermaid.run({ nodes: [node] });
          if (seq !== mermaidRenderSeq || !node.isConnected) return;
          colorizeMermaidSvgs([node], isDark);
        } catch {
          if (src) {
            node.removeAttribute("data-processed");
            node.textContent = src;
          }
        }
      }
    } catch {
      // Fallback leaves raw mermaid text visible
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    els.themeToggleBtn.textContent = theme === "dark" ? "☀️ Light" : "🌙 Dark";
    if (window.mermaid) {
      renderMermaidDiagrams();
    } else {
      window.addEventListener("load", renderMermaidDiagrams, { once: true });
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_THEME_KEY) || "light";
    applyTheme(saved);
    els.wikiShell.classList.remove("sidebar-collapsed");
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "light";
    const next = cur === "dark" ? "light" : "dark";
    localStorage.setItem(STORAGE_THEME_KEY, next);
    applyTheme(next);
  }

  function getSelectedMode() {
    const checked = document.querySelector('input[name="simMode"]:checked');
    return checked ? checked.value : "exam";
  }

  function saveSession() {
    if (!state.exam) return;
    localStorage.setItem(
      STORAGE_SESSION_KEY,
      JSON.stringify({
        mode: state.mode,
        exam: state.exam,
        currentIndex: state.currentIndex,
        answers: state.answers,
        flagged: state.flagged,
        checked: state.checked,
        secondsLeft: state.secondsLeft,
        secondsElapsed: state.secondsElapsed,
      })
    );
  }

  function clearSavedSession() {
    localStorage.removeItem(STORAGE_SESSION_KEY);
  }

  function stopTimer() {
    if (state.timerId !== null) {
      clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function updateTimerDisplay() {
    if (state.mode === "exam") {
      els.timerDisplay.textContent = formatSeconds(state.secondsLeft);
      els.timerBox.classList.toggle("timer-warn", state.secondsLeft <= 300);
      els.timerBox.querySelector(".timer-label").textContent = "Time Left";
    } else {
      els.timerDisplay.textContent = formatSeconds(state.secondsElapsed);
      els.timerBox.classList.remove("timer-warn");
      els.timerBox.querySelector(".timer-label").textContent = "Elapsed";
    }
  }

  function startTimer() {
    stopTimer();
    updateTimerDisplay();
    state.timerId = setInterval(() => {
      state.secondsElapsed += 1;
      if (state.mode === "exam") {
        state.secondsLeft = Math.max(0, state.secondsLeft - 1);
        updateTimerDisplay();
        if (state.secondsLeft === 0) {
          stopTimer();
          submitExam(true);
          return;
        }
      } else {
        updateTimerDisplay();
      }
      if (state.secondsElapsed % 5 === 0) saveSession();
    }, 1000);
  }

  function startExam(examObj, mode) {
    state.mode = mode || getSelectedMode();
    state.exam = examObj;
    state.currentIndex = 0;
    state.answers = {};
    state.flagged = {};
    state.checked = {};
    state.secondsLeft = (examObj.timeLimitMinutes || 60) * 60;
    state.secondsElapsed = 0;
    saveSession();
    openRunner();
  }

  function startDomainDrill(dom) {
    const items = [];
    DATA.exams.forEach((ex) => {
      ex.questions.forEach((q) => {
        if (q.domain === dom) items.push({ ...q, id: `${ex.id}:${q.id}` });
      });
    });
    startExam(
      {
        id: `drill-${dom}`,
        title: `Domain Drill — ${dom}: ${DATA.domains[dom]}`,
        timeLimitMinutes: Math.max(15, Math.round(items.length * 1.7)),
        questionCount: items.length,
        questions: items,
      },
      "practice"
    );
  }

  function setPracticePaused(isPaused) {
    const canPause = state.mode === "practice" && Boolean(state.exam);
    state.paused = canPause ? Boolean(isPaused) : false;
    if (els.pauseOverlay) els.pauseOverlay.classList.toggle("hidden", !state.paused);
    if (els.runnerLayout) els.runnerLayout.classList.toggle("hidden", state.paused);
    if (els.pausePracticeBtn) {
      els.pausePracticeBtn.classList.toggle("hidden", state.mode !== "practice");
      els.pausePracticeBtn.textContent = state.paused ? "▶ Resume" : "⏸ Pause";
    }
    if (state.paused && els.pauseSummary && state.exam) {
      const total = state.exam.questions.length;
      const answered = Object.keys(state.answers || {}).length;
      els.pauseSummary.textContent = `Question ${state.currentIndex + 1} of ${total} · ${answered} answered. Your progress is saved in this browser.`;
      saveSession();
    }
  }

  function openRunner() {
    showSimView("runner");
    els.runnerTitle.textContent = state.exam.title;
    els.runnerModeBadge.textContent =
      state.mode === "exam" ? "Timed Exam Mode" : "Study / Practice Mode";
    if (els.exitExamBtn) {
      els.exitExamBtn.textContent = state.mode === "practice" ? "← Save & Exit" : "← Back";
    }
    setPracticePaused(false);
    renderQuestion();
    renderNavigator();
    startTimer();
  }

  function isAnswerCorrect(q, userAns) {
    const a = (userAns || []).slice().sort().join(",");
    const b = (q.answer || []).slice().sort().join(",");
    return a.length > 0 && a === b;
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below for restricted contexts (e.g., file://)
      }
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch {
      return false;
    }
  }

  function formatQuestionPromptForAI(q, userAns) {
    const certLabel = DATA.version || "Claude Certification";
    const optionsXml = Object.entries(q.options || {})
      .map(([letter, text]) => `  <option label="${letter}">${text}</option>`)
      .join("\n");
    const whyIncorrectXml = Object.entries(q.whyIncorrect || {})
      .map(([letter, text]) => `    <option label="${letter}">${text}</option>`)
      .join("\n");

    const lines = [
      "<role>",
      `You are an expert Anthropic Claude Certification (${certLabel}) instructor and systems architect. Teach clearly, stay strictly anchored to the question, and use the reference rationale as ground truth.`,
      "</role>",
      "",
      "<intent>",
      "Analyze the question below in this exact 5-part structure without diverging from the question:",
      "1. **Question & Options:** Restate the exact question and list all available options (`A`, `B`, `C`, ...) verbatim without revealing the answer yet.",
      "2. **Question Breakdown:** Explain the scenario, key constraints, and what capability or decision is being tested.",
      "3. **Correct Option & Why:** Identify the correct option(s) and explain in depth why it satisfies every constraint (incorporating the exam hint).",
      "4. **Incorrect Options & Why:** Explain each incorrect option one by one and why it fails or violates a constraint.",
      "5. **Underlying Topics & Core Concepts:** Explain the core architectural/API concepts behind this question (grounded in `<topic_info>`) and key practical takeaways.",
      "</intent>",
      "",
      "<question>",
      q.prompt || "",
      "</question>",
      "",
      "<options>",
      optionsXml,
      "</options>",
      "",
      "<topic_info>",
      `  <domain>${q.domain}: ${q.domainName}</domain>`,
    ];
    if (q.topic) lines.push(`  <topic>${q.topic}</topic>`);
    lines.push(
      "</topic_info>",
      "",
      "<answer_and_rationale>",
      `  <correct_answer>${(q.answer || []).join(", ")}</correct_answer>`
    );
    if (userAns && userAns.length) {
      lines.push(`  <selected_answer>${userAns.join(", ")}</selected_answer>`);
    }
    lines.push(`  <why_correct>${q.whyCorrect || ""}</why_correct>`);
    if (whyIncorrectXml) {
      lines.push("  <why_incorrect>", whyIncorrectXml, "  </why_incorrect>");
    }
    if (q.examHint) {
      lines.push(`  <exam_hint>${q.examHint}</exam_hint>`);
    }
    lines.push("</answer_and_rationale>");
    return lines.join("\n");
  }

  async function triggerCopyPrompt(btn, q, userAns) {
    if (!btn || !q) return;
    const originalText = btn.dataset.originalLabel || btn.textContent;
    btn.dataset.originalLabel = originalText;
    const promptText = formatQuestionPromptForAI(q, userAns);
    const ok = await copyTextToClipboard(promptText);
    btn.textContent = ok ? "✓ Copied Prompt!" : "Copy failed";
    if (ok) btn.classList.add("btn-copied");
    window.clearTimeout(Number(btn.dataset.copyTimer || 0));
    btn.dataset.copyTimer = String(
      window.setTimeout(() => {
        btn.textContent = originalText;
        btn.classList.remove("btn-copied");
      }, 1600)
    );
  }

  function renderRationaleHtml(q, userAns) {
    const ok = isAnswerCorrect(q, userAns);
    const incItems = Object.entries(q.whyIncorrect || {})
      .map(([letter, text]) => `<li><strong>${escapeHtml(letter)}:</strong> ${renderRichText(text)}</li>`)
      .join("");
    return `
      <p><strong>${ok ? "✅ Correct!" : "❌ Incorrect."}</strong>
      Correct answer: <strong>${escapeHtml(q.answer.join(", "))}</strong>
      ${q.topic ? ` · <span class="muted">${renderRichText(q.topic)}</span>` : ""}</p>
      <p><strong>✅ Why Correct:</strong> ${renderRichText(q.whyCorrect)}</p>
      ${incItems ? `<p><strong>❌ Why Other Options Are Incorrect:</strong></p><ul>${incItems}</ul>` : ""}
      ${q.examHint ? `<p><strong>💡 Exam Hint:</strong> ${renderRichText(q.examHint)}</p>` : ""}
    `;
  }

  function renderQuestion() {
    const q = state.exam.questions[state.currentIndex];
    const total = state.exam.questions.length;
    const userAns = state.answers[q.id] || [];
    const isChecked = state.mode === "practice" && Boolean(state.checked[q.id]);

    els.qNumberBadge.textContent = `Q${state.currentIndex + 1} / ${total}`;
    els.qIdBadge.textContent = q.id;
    els.qDomainBadge.textContent = `${q.domain}: ${q.domainName}`;
    els.qMultiBadge.classList.toggle("hidden", !q.multiSelect);
    els.flagBtn.classList.toggle("flag-active", Boolean(state.flagged[q.id]));
    els.flagBtn.textContent = state.flagged[q.id] ? "⚑ Flagged" : "⚑ Flag";
    els.qPrompt.innerHTML = renderRichText(q.prompt);

    els.qOptions.innerHTML = "";
    Object.entries(q.options).forEach(([letter, text]) => {
      const selected = userAns.includes(letter);
      const item = document.createElement("label");
      item.className = "option-item";
      if (selected) item.classList.add("selected");
      if (isChecked) {
        if (q.answer.includes(letter)) item.classList.add("opt-correct");
        else if (selected) item.classList.add("opt-incorrect");
      }

      const input = document.createElement("input");
      input.type = q.multiSelect ? "checkbox" : "radio";
      input.name = `opt_${q.id}`;
      input.value = letter;
      input.checked = selected;
      input.addEventListener("change", () => handleSelectOption(q, letter));

      const badge = document.createElement("span");
      badge.className = "option-letter";
      badge.textContent = letter;

      const body = document.createElement("div");
      body.innerHTML = renderRichText(text);

      item.appendChild(input);
      item.appendChild(badge);
      item.appendChild(body);
      els.qOptions.appendChild(item);
    });

    els.practiceCheckRow.classList.toggle("hidden", state.mode !== "practice");
    if (isChecked) {
      els.rationalePanel.classList.remove("hidden", "is-correct", "is-wrong");
      els.rationalePanel.classList.add(isAnswerCorrect(q, userAns) ? "is-correct" : "is-wrong");
      els.rationalePanel.innerHTML = renderRationaleHtml(q, userAns);
    } else {
      els.rationalePanel.classList.add("hidden");
      els.rationalePanel.innerHTML = "";
    }

    els.prevBtn.disabled = state.currentIndex === 0;
    els.nextBtn.textContent = state.currentIndex === total - 1 ? "Finish & Review →" : "Next →";
  }

  function handleSelectOption(q, letter) {
    const current = state.answers[q.id] ? state.answers[q.id].slice() : [];
    if (q.multiSelect) {
      const idx = current.indexOf(letter);
      if (idx >= 0) current.splice(idx, 1);
      else {
        if (current.length >= 2) current.shift();
        current.push(letter);
      }
      state.answers[q.id] = current.sort();
    } else {
      state.answers[q.id] = [letter];
    }
    if (state.mode === "practice" && state.checked[q.id]) delete state.checked[q.id];
    saveSession();
    renderQuestion();
    renderNavigator();
  }

  function renderNavigator() {
    const qs = state.exam.questions;
    const answeredCount = qs.filter((q) => (state.answers[q.id] || []).length > 0).length;
    els.answeredCountLabel.textContent = `${answeredCount} / ${qs.length} answered`;

    els.questionGrid.innerHTML = "";
    qs.forEach((q, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "q-cell";
      btn.textContent = String(idx + 1);
      if (idx === state.currentIndex) btn.classList.add("current");
      if (state.flagged[q.id]) btn.classList.add("flagged");
      else if ((state.answers[q.id] || []).length > 0) btn.classList.add("answered");

      if (state.mode === "practice" && state.checked[q.id]) {
        btn.classList.add(isAnswerCorrect(q, state.answers[q.id]) ? "checked-ok" : "checked-bad");
      }

      btn.addEventListener("click", () => {
        state.currentIndex = idx;
        saveSession();
        renderQuestion();
        renderNavigator();
      });
      els.questionGrid.appendChild(btn);
    });
  }

  function submitExam(autoSubmitted = false) {
    const qs = state.exam.questions;
    const unanswered = qs.filter((q) => (state.answers[q.id] || []).length === 0).length;
    if (!autoSubmitted && unanswered > 0) {
      if (!window.confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) return;
    }

    stopTimer();
    clearSavedSession();

    let correct = 0;
    const domainTotals = {};
    const domainCorrect = {};
    qs.forEach((q) => {
      domainTotals[q.domain] = (domainTotals[q.domain] || 0) + 1;
      if (isAnswerCorrect(q, state.answers[q.id])) {
        correct += 1;
        domainCorrect[q.domain] = (domainCorrect[q.domain] || 0) + 1;
      }
    });

    const total = qs.length;
    const ratio = total > 0 ? correct / total : 0;
    const scaled = Math.round(100 + ratio * 900);
    const result = {
      examId: state.exam.id,
      title: state.exam.title,
      mode: state.mode,
      correct,
      total,
      percent: Math.round(ratio * 1000) / 10,
      scaled,
      passed: scaled >= DATA.passingScore,
      secondsElapsed: state.secondsElapsed,
      flaggedCount: Object.keys(state.flagged).filter((k) => state.flagged[k]).length,
      domainTotals,
      domainCorrect,
      timestamp: new Date().toISOString(),
    };

    const list = JSON.parse(localStorage.getItem(STORAGE_HISTORY_KEY) || "[]");
    list.unshift(result);
    localStorage.setItem(STORAGE_HISTORY_KEY, JSON.stringify(list.slice(0, 15)));

    renderResults(result);
    showSimView("results");
  }

  function renderResults(result) {
    els.resultsTitle.textContent = result.title;
    els.resultsSubtitle.textContent =
      result.mode === "exam" ? "Timed Exam Simulation" : "Study / Practice Mode";
    els.scaledScoreVal.textContent = String(result.scaled);
    els.passBadge.textContent = result.passed ? "PASS" : "NEEDS REVIEW";
    els.passBadge.className = `badge ${result.passed ? "badge-pass" : "badge-fail"}`;
    els.rawScoreVal.textContent = `${result.correct} / ${result.total}`;
    els.percentVal.textContent = `${result.percent}%`;
    els.timeUsedVal.textContent = formatSeconds(result.secondsElapsed);
    els.flaggedSummaryVal.textContent = `${result.flaggedCount} flagged`;

    els.domainBars.innerHTML = "";
    Object.keys(result.domainTotals)
      .sort()
      .forEach((dom) => {
        const tot = result.domainTotals[dom];
        const cor = result.domainCorrect[dom] || 0;
        const pct = Math.round((cor / tot) * 100);
        const row = document.createElement("div");
        row.className = "domain-bar-row";
        row.innerHTML = `
          <span><strong>${escapeHtml(dom)}</strong> ${escapeHtml(DATA.domains[dom] || "")}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
          <span>${cor}/${tot} (${pct}%)</span>
        `;
        els.domainBars.appendChild(row);
      });

    renderReviewList("all");
  }

  function renderReviewList(filter) {
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === filter);
    });
    els.reviewList.innerHTML = "";
    state.exam.questions.forEach((q, idx) => {
      const userAns = state.answers[q.id] || [];
      const ok = isAnswerCorrect(q, userAns);
      const isFlagged = Boolean(state.flagged[q.id]);
      if (filter === "incorrect" && ok) return;
      if (filter === "flagged" && !isFlagged) return;

      const card = document.createElement("div");
      card.className = "review-item";
      card.innerHTML = `
        <div class="question-top">
          <div class="question-tags">
            <span class="badge ${ok ? "badge-pass" : "badge-fail"}">${ok ? "✓ Correct" : "✗ Incorrect"}</span>
            <span class="badge">Q${idx + 1} · ${escapeHtml(q.id)}</span>
            <span class="badge">${escapeHtml(q.domain)}: ${escapeHtml(q.domainName)}</span>
            ${isFlagged ? '<span class="badge badge-warn">⚑ Flagged</span>' : ""}
          </div>
          <div class="review-item-actions">
            <span class="muted">Your answer: <strong>${escapeHtml(userAns.join(", ") || "—")}</strong></span>
            <button type="button" class="btn btn-ghost btn-sm review-copy-btn" title="Copy question, answer, and rationale as a ready-to-paste AI prompt">📋 Copy Prompt for AI</button>
          </div>
        </div>
        <div class="question-prompt">${renderRichText(q.prompt)}</div>
        <div class="rationale-panel ${ok ? "is-correct" : "is-wrong"}">${renderRationaleHtml(q, userAns)}</div>
      `;
      const copyBtn = card.querySelector(".review-copy-btn");
      if (copyBtn) {
        copyBtn.addEventListener("click", () => triggerCopyPrompt(copyBtn, q, userAns));
      }
      els.reviewList.appendChild(card);
    });
    if (!els.reviewList.children.length) {
      els.reviewList.innerHTML = '<p class="muted">No questions match this filter.</p>';
    }
  }

  function renderSimHome() {
    showSimView("home");
    els.examGrid.innerHTML = "";
    DATA.exams.forEach((exam) => {
      const card = document.createElement("div");
      card.className = "exam-card";
      card.innerHTML = `
        <div>
          <h4>${escapeHtml(exam.title)}</h4>
          <div class="exam-card-meta">
            <span class="badge">${exam.questionCount} items</span>
            <span class="badge">${exam.timeLimitMinutes} min</span>
          </div>
        </div>
      `;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-primary";
      btn.textContent = "Start";
      btn.addEventListener("click", () => startExam(exam, getSelectedMode()));
      card.appendChild(btn);
      els.examGrid.appendChild(card);
    });

    els.domainSelect.innerHTML = "";
    Object.entries(DATA.domains).forEach(([code, name]) => {
      const count = DATA.exams.reduce(
        (acc, ex) => acc + ex.questions.filter((q) => q.domain === code).length,
        0
      );
      const opt = document.createElement("option");
      opt.value = code;
      opt.textContent = `${code}: ${name} (${count} items)`;
      els.domainSelect.appendChild(opt);
    });

    const savedRaw = localStorage.getItem(STORAGE_SESSION_KEY);
    if (savedRaw) {
      try {
        const saved = JSON.parse(savedRaw);
        els.resumeSummary.textContent = `${saved.exam.title} (${Object.keys(saved.answers || {}).length}/${saved.exam.questions.length} answered)`;
        els.resumeBanner.classList.remove("hidden");
      } catch {
        els.resumeBanner.classList.add("hidden");
      }
    } else {
      els.resumeBanner.classList.add("hidden");
    }

    const hist = JSON.parse(localStorage.getItem(STORAGE_HISTORY_KEY) || "[]");
    els.historySection.classList.toggle("hidden", hist.length === 0);
    els.historyList.innerHTML = "";
    hist.forEach((item) => {
      const row = document.createElement("div");
      row.className = "history-row";
      row.innerHTML = `
        <div><strong>${escapeHtml(item.title)}</strong> <span class="muted">· ${escapeHtml(new Date(item.timestamp).toLocaleString())}</span></div>
        <div>
          <span class="badge ${item.passed ? "badge-pass" : "badge-fail"}">${item.scaled}/1000 (${item.passed ? "PASS" : "NEEDS REVIEW"})</span>
          <span class="muted"> ${item.correct}/${item.total} (${item.percent}%)</span>
        </div>
      `;
      els.historyList.appendChild(row);
    });
  }

  function handleHashRoute() {
    const h = window.location.hash || "";
    if (h === "#simulator") {
      renderSimHome();
    } else if (h.startsWith("#wiki/")) {
      const raw = h.slice(6);
      const hashIdx = raw.indexOf("#");
      const encodedPath = hashIdx >= 0 ? raw.slice(0, hashIdx) : raw;
      const anchor = hashIdx >= 0 ? decodeURIComponent(raw.slice(hashIdx + 1)) : "";
      const path = decodeURIComponent(encodedPath);
      if (WIKI && WIKI.pages[path]) openWikiPage(path, false, anchor);
      else openWikiPage("README.md", false);
    } else if (WIKI) {
      if (state.workspace === "wiki" && h.startsWith("#") && h.length > 1) {
        const anchor = decodeURIComponent(h.slice(1));
        if (scrollToWikiAnchor(anchor)) return;
      }
      openWikiPage("README.md", false);
    } else {
      renderSimHome();
    }
  }

  function wireEvents() {
    const goHome = (e) => {
      if (e) e.preventDefault();
      els.wikiShell.classList.remove("sidebar-collapsed");
      localStorage.setItem(STORAGE_SIDEBAR_KEY, "0");
      openWikiPage("README.md");
    };
    const brandHomeLink = document.getElementById("brandHomeLink");
    if (brandHomeLink) brandHomeLink.addEventListener("click", goHome);
    if (els.navHomeBtn) els.navHomeBtn.addEventListener("click", goHome);
    if (els.navNotesBtn) {
      els.navNotesBtn.addEventListener("click", () => {
        els.wikiShell.classList.remove("sidebar-collapsed");
        localStorage.setItem(STORAGE_SIDEBAR_KEY, "0");
        openWikiPage(MASTER_NOTES_PATH);
      });
    }

    els.navWikiBtn.addEventListener("click", () => {
      if (state.workspace !== "wiki") {
        els.wikiShell.classList.remove("sidebar-collapsed");
        localStorage.setItem(STORAGE_SIDEBAR_KEY, "0");
      }
      openWikiPage(state.currentWikiPath || "README.md");
    });
    els.navSimBtn.addEventListener("click", () => {
      window.location.hash = "#simulator";
      renderSimHome();
    });
    const sidebarBackdrop = document.getElementById("sidebarBackdrop");
    if (window.innerWidth <= 860 && els.sidebarToggleBtn) {
      els.sidebarToggleBtn.textContent = "›";
    }
    if (sidebarBackdrop) {
      sidebarBackdrop.addEventListener("click", () => setMobileSidebarOpen(false));
    }
    window.addEventListener("resize", () => {
      if (window.innerWidth > 860) {
        setMobileSidebarOpen(false);
        const collapsed = els.wikiShell.classList.contains("sidebar-collapsed");
        els.sidebarToggleBtn.textContent = collapsed ? "›" : "‹";
      } else {
        const isOpen = els.wikiSidebar.classList.contains("open");
        els.sidebarToggleBtn.textContent = isOpen ? "‹" : "›";
      }
    });

    els.sidebarToggleBtn.addEventListener("click", () => {
      if (window.innerWidth <= 860) {
        const isOpen = !els.wikiSidebar.classList.contains("open");
        setMobileSidebarOpen(isOpen);
      } else {
        const collapsed = els.wikiShell.classList.toggle("sidebar-collapsed");
        els.sidebarToggleBtn.textContent = collapsed ? "›" : "‹";
        localStorage.setItem(STORAGE_SIDEBAR_KEY, collapsed ? "1" : "0");
      }
    });
    if (els.tocToggleBtn && els.wikiContentWrap) {
      els.tocToggleBtn.addEventListener("click", () => {
        const hidden = els.wikiContentWrap.classList.toggle("toc-collapsed");
        els.tocToggleBtn.textContent = hidden ? "📑 Show TOC" : "📑 Hide TOC";
      });
    }
    els.backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    function updateActiveTocSection() {
      if (state.workspace !== "wiki") return;
      const headings = els.wikiBody.querySelectorAll("h2[id], h3[id]");
      if (!headings.length) return;
      let activeId = headings[0].id;
      headings.forEach((h) => {
        if (h.getBoundingClientRect().top <= 120) activeId = h.id;
      });
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        activeId = headings[headings.length - 1].id;
      }
      els.wikiTocList.querySelectorAll("a[data-toc-id]").forEach((a) => {
        const isActive = a.dataset.tocId === activeId;
        a.classList.toggle("toc-active", isActive);
        if (isActive && els.wikiTocCard) {
          const cRect = els.wikiTocCard.getBoundingClientRect();
          const elRect = a.getBoundingClientRect();
          if (elRect.top < cRect.top + 16) {
            els.wikiTocCard.scrollTop -= cRect.top - elRect.top + 20;
          } else if (elRect.bottom > cRect.bottom - 16) {
            els.wikiTocCard.scrollTop += elRect.bottom - cRect.bottom + 20;
          }
        }
      });
    }
    window.addEventListener("scroll", () => {
      els.backToTopBtn.classList.toggle("hidden", window.scrollY < 320);
      updateActiveTocSection();
    });
    updateActiveTocSection();
    if (els.wikiCompleteBtn) {
      els.wikiCompleteBtn.addEventListener("click", () => {
        if (!state.currentWikiPath) return;
        const map = getCompletedMap();
        if (map[state.currentWikiPath]) delete map[state.currentWikiPath];
        else map[state.currentWikiPath] = true;
        localStorage.setItem(STORAGE_COMPLETED_KEY, JSON.stringify(map));
        renderWikiSidebar();
      });
    }
    const toggleNotesPanel = () => {
      if (!els.wikiNotesPanel) return;
      const isHidden = els.wikiNotesPanel.classList.toggle("hidden");
      if (els.wikiNotesToggleBtn) {
        els.wikiNotesToggleBtn.setAttribute("aria-expanded", String(!isHidden));
      }
      if (els.navNotesToggleBtn) {
        els.navNotesToggleBtn.setAttribute("aria-expanded", String(!isHidden));
      }
      if (!isHidden && els.wikiNotesInput) els.wikiNotesInput.focus();
    };
    if (els.wikiNotesToggleBtn && els.wikiNotesPanel) {
      els.wikiNotesToggleBtn.addEventListener("click", toggleNotesPanel);
    }
    if (els.navNotesToggleBtn && els.wikiNotesPanel) {
      els.navNotesToggleBtn.addEventListener("click", toggleNotesPanel);
    }
    if (els.wikiNotesCloseBtn && els.wikiNotesPanel) {
      els.wikiNotesCloseBtn.addEventListener("click", () => {
        els.wikiNotesPanel.classList.add("hidden");
        if (els.wikiNotesToggleBtn) els.wikiNotesToggleBtn.setAttribute("aria-expanded", "false");
        if (els.navNotesToggleBtn) els.navNotesToggleBtn.setAttribute("aria-expanded", "false");
      });
    }
    if (els.wikiNotesInput) {
      els.wikiNotesInput.addEventListener("input", () => {
        if (!state.currentWikiPath) return;
        saveWikiNote(state.currentWikiPath, els.wikiNotesInput.value);
        const hasNotes = Boolean(els.wikiNotesInput.value.trim());
        if (els.wikiNotesToggleBtn) {
          els.wikiNotesToggleBtn.textContent = hasNotes ? "📝 My Notes •" : "📝 My Notes";
          els.wikiNotesToggleBtn.classList.toggle("has-notes", hasNotes);
        }
        if (els.navNotesToggleBtn) {
          els.navNotesToggleBtn.textContent = hasNotes ? "🗒 Notes •" : "🗒 Notes";
          els.navNotesToggleBtn.classList.toggle("has-notes", hasNotes);
        }
        if (els.wikiNotesStatus) {
          els.wikiNotesStatus.textContent = hasNotes ? "Saved ✓" : "Cleared";
        }
      });
    }
    if (els.wikiNotesClearBtn && els.wikiNotesInput) {
      els.wikiNotesClearBtn.addEventListener("click", () => {
        if (!state.currentWikiPath) return;
        els.wikiNotesInput.value = "";
        saveWikiNote(state.currentWikiPath, "");
        syncWikiNotesUI(state.currentWikiPath);
      });
    }
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (state.workspace !== "wiki") openWikiPage(state.currentWikiPath || "README.md");
        els.wikiShell.classList.remove("sidebar-collapsed");
        els.wikiSearchInput.focus();
      } else if (
        e.key === "/" &&
        state.workspace === "wiki" &&
        !["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)
      ) {
        e.preventDefault();
        els.wikiShell.classList.remove("sidebar-collapsed");
        els.wikiSearchInput.focus();
      }
    });
    els.wikiSearchInput.addEventListener("input", (e) => runWikiSearch(e.target.value));

    els.wikiBody.addEventListener("click", (e) => {
      const zoomBtn = e.target.closest(".mermaid-zoom-btn");
      if (zoomBtn) {
        const wrap = zoomBtn.closest(".mermaid-wrap");
        const mEl = wrap?.querySelector(".mermaid");
        const resetBtn = wrap?.querySelector(".mermaid-zoom-reset");
        if (!wrap || !mEl) return;
        const action = zoomBtn.dataset.zoomAction;
        if (action === "full") {
          const isFull = wrap.classList.toggle("mermaid-fullscreen");
          zoomBtn.textContent = isFull ? "✕" : "⤢";
          return;
        }
        let zoom = Number(wrap.dataset.zoom || "100");
        if (action === "in") zoom = Math.min(250, zoom + 25);
        else if (action === "out") zoom = Math.max(50, zoom - 25);
        else if (action === "reset") zoom = 100;
        wrap.dataset.zoom = String(zoom);
        if (resetBtn) resetBtn.textContent = `${zoom}%`;
        const svg = mEl.querySelector("svg");
        if (svg) {
          svg.style.width = `${zoom}%`;
          svg.style.maxWidth = zoom > 100 ? "none" : "100%";
        }
        return;
      }
      const runBtn = e.target.closest(".nb-run-btn");
      if (runBtn) {
        const cellEl = runBtn.closest(".nb-code-cell");
        const statusEl = document.getElementById("nbRuntimeStatus");
        if (cellEl) runNotebookCell(cellEl, statusEl);
        return;
      }
      const editBtn = e.target.closest(".nb-edit-btn");
      if (editBtn) {
        const cellEl = editBtn.closest(".nb-code-cell");
        const pre = cellEl?.querySelector("pre");
        const editor = cellEl?.querySelector(".nb-editor");
        if (pre && editor) {
          const editing = !editor.classList.contains("hidden");
          if (editing) {
            cellEl.dataset.rawSource = editor.value;
            pre.querySelector("code").innerHTML = highlightCode(editor.value);
            editor.classList.add("hidden");
            pre.classList.remove("hidden");
            editBtn.textContent = "✎ Edit";
          } else {
            editor.value = cellEl.dataset.rawSource || pre.textContent || "";
            pre.classList.add("hidden");
            editor.classList.remove("hidden");
            editBtn.textContent = "✓ Done";
          }
        }
        return;
      }
      const tabBtn = e.target.closest(".code-tab-btn");
      if (tabBtn) {
        const tabsWrap = tabBtn.closest(".code-tabs-wrap");
        const idx = Number(tabBtn.dataset.tabIdx);
        tabsWrap.querySelectorAll(".code-tab-btn").forEach((b, j) => b.classList.toggle("active", j === idx));
        tabsWrap.querySelectorAll(".code-tab-pane").forEach((p, j) => p.classList.toggle("hidden", j !== idx));
        return;
      }
      const copyBtn = e.target.closest(".copy-code-btn");
      if (copyBtn) {
        const tabsWrap = copyBtn.closest(".code-tabs-wrap");
        const activePane = tabsWrap ? tabsWrap.querySelector(".code-tab-pane:not(.hidden)") : null;
        const cellEl = activePane
          ? activePane.querySelector(".code-block-wrap")
          : copyBtn.closest(".code-block-wrap, .nb-code-cell");
        const codeEl = cellEl?.querySelector("code");
        if (codeEl && navigator.clipboard) {
          navigator.clipboard.writeText(cellEl.dataset?.rawSource || codeEl.textContent || "");
          copyBtn.textContent = "Copied!";
          setTimeout(() => { copyBtn.textContent = "Copy"; }, 1400);
        }
        return;
      }
      const a = e.target.closest("a");
      if (!a) return;
      if (a.dataset.wikiPath) {
        e.preventDefault();
        openWikiPage(a.dataset.wikiPath, true, a.dataset.wikiAnchor || "");
      } else if (a.dataset.simSource) {
        e.preventDefault();
        const ex = DATA.exams.find((x) => x.source === a.dataset.simSource);
        if (ex) {
          switchWorkspace("sim");
          startExam(ex, getSelectedMode());
        } else {
          renderSimHome();
        }
      } else {
        const hrefAttr = a.getAttribute("href") || "";
        if (hrefAttr.startsWith("#") && hrefAttr !== "#simulator" && !hrefAttr.startsWith("#wiki/")) {
          e.preventDefault();
          const anchor = hrefAttr.slice(1);
          window.location.hash = `#wiki/${encodeURIComponent(state.currentWikiPath)}#${encodeURIComponent(anchor)}`;
          scrollToWikiAnchor(anchor);
        }
      }
    });

    els.wikiTocList.addEventListener("click", (e) => {
      const a = e.target.closest("a[data-toc-id]");
      if (!a) return;
      e.preventDefault();
      const target = document.getElementById(a.dataset.tocId);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        els.wikiTocList.querySelectorAll("a[data-toc-id]").forEach((link) => {
          link.classList.toggle("toc-active", link === a);
        });
      }
    });

    els.themeToggleBtn.addEventListener("click", toggleTheme);
    els.startDomainDrillBtn.addEventListener("click", () => startDomainDrill(els.domainSelect.value));
    els.resumeBtn.addEventListener("click", () => {
      const saved = JSON.parse(localStorage.getItem(STORAGE_SESSION_KEY));
      Object.assign(state, saved);
      openRunner();
    });
    els.discardResumeBtn.addEventListener("click", () => {
      clearSavedSession();
      renderSimHome();
    });
    els.clearHistoryBtn.addEventListener("click", () => {
      localStorage.removeItem(STORAGE_HISTORY_KEY);
      renderSimHome();
    });
    els.exitExamBtn.addEventListener("click", () => {
      stopTimer();
      saveSession();
      setPracticePaused(false);
      renderSimHome();
    });
    if (els.pausePracticeBtn) {
      els.pausePracticeBtn.addEventListener("click", () => setPracticePaused(!state.paused));
    }
    if (els.resumePracticeBtn) {
      els.resumePracticeBtn.addEventListener("click", () => setPracticePaused(false));
    }
    if (els.savePauseExitBtn) {
      els.savePauseExitBtn.addEventListener("click", () => {
        stopTimer();
        saveSession();
        setPracticePaused(false);
        renderSimHome();
      });
    }
    els.submitExamBtn.addEventListener("click", () => submitExam(false));
    els.flagBtn.addEventListener("click", () => {
      const q = state.exam.questions[state.currentIndex];
      state.flagged[q.id] = !state.flagged[q.id];
      saveSession();
      renderQuestion();
      renderNavigator();
    });
    els.checkAnswerBtn.addEventListener("click", () => {
      const q = state.exam.questions[state.currentIndex];
      state.checked[q.id] = true;
      saveSession();
      renderQuestion();
      renderNavigator();
    });
    if (els.copyQuestionPromptBtn) {
      els.copyQuestionPromptBtn.addEventListener("click", () => {
        const q = state.exam?.questions?.[state.currentIndex];
        if (!q) return;
        triggerCopyPrompt(els.copyQuestionPromptBtn, q, state.answers[q.id] || []);
      });
    }
    els.prevBtn.addEventListener("click", () => {
      if (state.currentIndex > 0) {
        state.currentIndex -= 1;
        saveSession();
        renderQuestion();
        renderNavigator();
      }
    });
    els.nextBtn.addEventListener("click", () => {
      if (state.currentIndex < state.exam.questions.length - 1) {
        state.currentIndex += 1;
        saveSession();
        renderQuestion();
        renderNavigator();
      } else {
        submitExam(false);
      }
    });
    els.retakeBtn.addEventListener("click", () => startExam(state.exam, state.mode));
    els.resultsHomeBtn.addEventListener("click", renderSimHome);
    document.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => renderReviewList(btn.dataset.filter));
    });

    document.addEventListener("keydown", (e) => {
      if (state.workspace !== "sim" || els.runnerView.classList.contains("hidden")) return;
      if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;
      const key = e.key.toUpperCase();
      if (key === "P" && state.mode === "practice") {
        setPracticePaused(!state.paused);
        return;
      }
      if (state.paused) return;
      const q = state.exam.questions[state.currentIndex];
      if (["A", "B", "C", "D", "E"].includes(key) && q.options[key]) handleSelectOption(q, key);
      else if (e.key === "ArrowLeft" && state.currentIndex > 0) els.prevBtn.click();
      else if (e.key === "ArrowRight") els.nextBtn.click();
      else if (key === "F") els.flagBtn.click();
    });

    window.addEventListener("hashchange", handleHashRoute);
  }

  initTheme();
  wireEvents();
  handleHashRoute();
})();
