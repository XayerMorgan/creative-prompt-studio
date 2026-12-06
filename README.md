# Creative Prompt Studio — Professor Charlie Edition

A single-file, zero-dependency HTML prompt builder for **Music**, **Art**, and **Cinema** — built for [THISISCRAZY.AI](https://www.thisiscrazy.ai/) with Professor Charlie Intelligence Architecture branding, built-in generator budgets, negative prompts, a Big Band reference guide, Catholic liturgical calendar cues, accessibility/theme controls, and local LM Studio handoff.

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
- **Smart Character Budgets & Pinning (`★`)** — Built-in presets for Suno, Udio, Magnific (image & video), Midjourney, OpenAI GPT Image, Runway, Google Veo, and Luma Dream Machine. Pin (`★`) must-keep cues so tighter character budgets preserve them first.
- **Negative Prompts** — Enter natural exclusions (`No piano, no strings`) and copy a clean formatted exclusion list or include an inline "avoid" clause inside the main budget.
- **Export, Variants & Privacy-First AI Handoff**
  - Copy prompt, save as `.txt`, format a Notion card, or generate directed prompt variants.
  - Hand off to ChatGPT, Gemini, or a **local LM Studio** server (strictly restricted to loopback addresses such as `http://127.0.0.1:1234`).
- **Accessibility & Themes (WCAG 2.2 AA)** — Dark, Light, High Contrast, and Match Device themes; Standard / Large / Extra Large text; 44×44 px large click/touch targets; sticky-output toggle; keyboard skip links; and a consistent header **Help** button.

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
├── index.html       # Complete, self-contained single-file app + embedded help guide
├── screenshot.png   # Live application preview
├── README.md        # Project overview, local run & secure embed guide
├── HELP.md          # Standalone Markdown copy of the in-app Help & Reference Guide
└── LICENSE          # MIT License
```

## License

MIT — see [LICENSE](LICENSE).
