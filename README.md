# Creative Prompt Studio — Professor Charlie Edition (`v2.2.0`)

A single-file, zero-dependency HTML prompt builder for **Music**, **Art**, and **Cinema** — built for [THISISCRAZY.AI](https://www.thisiscrazy.ai/) with Professor Charlie Intelligence Architecture branding, built-in generator budgets, custom palette cues, a Local Prompt Vault, negative prompts, a Big Band vs. 1940s Radio Studio Orchestra reference guide, Catholic liturgical calendar cues, accessibility/theme controls, and privacy-first loopback/CORS AI handoff.

**Live Demo (GitHub Pages):** https://xayermorgan.github.io/creative-prompt-studio/  
**Featured on:** https://www.thisiscrazy.ai/

![Creative Prompt Studio Screenshot](screenshot.png)

## Highlights

- **One Singular Embedded HTML File (`index.html`)** — All styles, scripts, palettes, starter recipes, and the full **Help, big-band guide & security info** live inside one self-contained HTML file with zero external scripts, stylesheets, fonts, or trackers.
- **Three Independent Workspaces**
  - **Music** — Song idea, emotional goal, 12 starter recipes (including 6 Big Band recipes), searchable sound palette, **Catholic music creator**, and Advanced musician controls (BPM, key/mode, meter, harmony, arrangement).
  - **Art** — Subject, emotional goal, mood, starter recipes, visual palette, Catholic liturgical motifs, and Advanced craft controls.
  - **Cinema** — Scene brief, pacing, mood, starter recipes, cinematography palette, Catholic liturgical framing cues, and Advanced camera/lighting controls.
- **Muggle vs. Advanced Mode** — Switch seamlessly between a guided workflow (`Muggle`) and full technical controls (`Advanced`).
- **Smart Character Budgets, Live Meter & Pinning (`★`)** — Built-in presets for Suno, Udio, **ElevenLabs (Music / SFX)**, Magnific (image & video), Midjourney, OpenAI GPT Image, Runway, Google Veo, Luma Dream Machine, and **Hedra (Character / Video)**. Includes a live accessible budget meter, custom cue creation right from palette search, and `★` pinning so tighter budgets preserve essentials first.
- **Cross-Workspace Production Pack & Printable Storyboard (`Pack` / `Alt+P`)** — Compile active **Music + Art + Cinema** prompts and exclusions simultaneously into one **Markdown Storyboard** (`.md` / Notion), a full-state **Structured JSON Project Bundle** (`.json`) that can be **imported back** to restore all 3 workspaces at once (with 1-click Undo), or a clean **Print / PDF** sheet (`@media print`).
- **Saved Custom Recipes (`+ Recipe`)** — Promote your own Music, Art, or Cinema brief & cue combinations into reusable custom entries under **My custom recipes** in `Starting point` (persisted locally in `localStorage`, zero native popups).
- **Local Prompt Vault, A/B Diff & Non-Destructive Undo** — Save full editable studio snapshots (brief, cues, custom cues, pins, exclusions, generator) across Music, Art, and Cinema in `localStorage` or export/import as `.json`. Filter, search, **Compare A/B** side-by-side (unique/shared clauses + char delta + swap), 1-click Load back into the studio, **Clear unpinned** cues in 1 click, or Undo accidental resets, remixes, clears, and deletes.
- **Pin-Aware Inspire / Remix** — Click **Inspire / Remix** in Music, Art, or Cinema to generate a conflict-filtered combination of fresh cues while preserving all `★` pinned anchors (with 1-click Undo).
- **Negative Prompts** — Enter natural exclusions (`No piano, no strings`) and copy a clean formatted exclusion list or include an inline "avoid" clause inside the main budget.
- **Reverse-Engineer (Music, Art & Cinema) + 1-Click Conflict Auto-Fix**
  - Copy prompt (with instant `Copied ✓` feedback), save as `.txt`, format a Notion card, build directed prompt variants, or reverse-engineer pasted prompts across **Music** (1940s Big Band vs. Radio Studio Orchestra era drift) and **Art / Cinema** (aspect ratio, fps, duration, lens extraction + camera/lighting/color conflict detection with **1-click auto-fix** buttons).
  - Hand off to ChatGPT, Gemini, loopback LLMs (**LM Studio** `:1234`, **Ollama** `:11434`), or explicit `https://` CORS APIs with a local `.json` key/profile manager.
- **Accessibility, Themes & Shortcuts (WCAG 2.2 AA)** — Dark, Light, High Contrast, and Match Device themes via the compact **Display** header toggle; Standard / Large / Extra Large text; 44×44 px large click/touch targets; `prefers-reduced-motion` support; sticky-output toggle; keyboard skip links; `ArrowLeft`/`ArrowRight` tab navigation; and shortcuts (`Alt+1/2/3`, `Alt+V`, `Alt+P`, `/`, `Ctrl+Shift+C`, `Esc`).

## Running Locally (Privacy-First)

No build step, server, or internet connection required:

1. Download [`index.html`](index.html).
2. Double-click `index.html` to open it in any modern browser (`file://`).
3. Everything runs 100% client-side. Drafts and appearance preferences are saved locally in your browser's `localStorage`.

## Embedding Securely in an `<iframe>`

`index.html` is engineered to run cleanly inside restricted/sandboxed embeds without native `alert()`/`confirm()` popups or form submissions:

```html
<iframe
  src="https://xayermorgan.github.io/creative-prompt-studio/"
  title="Creative Prompt Studio"
  width="100%"
  height="900"
  style="border: 0; border-radius: 12px;"
  sandbox="allow-scripts allow-downloads allow-popups"
  referrerpolicy="no-referrer"
></iframe>
```

- **Strict sandbox fallbacks**: If a host environment disables `localStorage`, clipboard writes, or file downloads, the studio continues working in-memory, automatically selects prompt text for `Ctrl/Cmd+C`, and displays non-blocking status messages.
- **Safe outbound links**: All external documentation links open in a new tab with `rel="noopener noreferrer"` and `<meta name="referrer" content="no-referrer">`.

## Documentation

- **In-app Help**: Click **Help** in the top navigation bar (or open **Help, big-band guide & security info**) inside `index.html`.
- **Markdown Reference**: See [HELP.md](HELP.md) for the standalone documentation, Big Band reference table, Catholic liturgical calendar overview, and local LM Studio setup notes.

## Repository Structure

```text
.
├── index.html         # Complete, self-contained single-file app (v2.2.0) + embedded help guide
├── screenshot.png     # Live application preview
├── README.md          # Project overview, local run & secure embed guide
├── HELP.md            # Standalone Markdown copy of the in-app Help & Reference Guide
├── IMPROVEMENT_LOG.md # Recursive self-improvement baseline, scorecard & pass history
├── tests/verify.mjs   # Zero-dependency headless Edge/Chromium CDP verification suite
└── LICENSE            # MIT License
```

## License

MIT — see [LICENSE](LICENSE).
