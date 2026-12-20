# Improvement Log — Creative Prompt Studio (Professor Charlie Edition)

## North Star
*"This product wins when a creator turns a rough Music, Art, or Cinema idea into a generator-ready, budget-fitted prompt they actually keep and reuse—within 30 seconds, 100% locally."*

## Project & Run Metadata
- **Project:** Creative Prompt Studio — Professor Charlie Edition (`index.html`, single-file zero-dependency HTML app)
- **Track:** `WEB/APP` (local-first single-file web application)
- **Target Audience:** Creative builders, musicians, visual artists, and AI video directors crafting prompts for Suno, Udio, ElevenLabs, Magnific, Midjourney, OpenAI GPT Image, Runway, Google Veo, Luma, and Hedra with privacy-first local execution (LM Studio / Ollama / local browser storage).
- **Original HEAD:** `8b7b4db0d847919dea7f99ee54cab33dd103685c`
- **Baseline Anchor (`BASELINE_SHA`):** `7ccf813917431d26b66e03391d7d5b553c0e022d` (checkpoint of pre-existing local work in `index.html` and `HELP.md`)
- **Executable / Artifact Note:** Single-file HTML distribution (`index.html`). No `.exe` build pipeline exists in this repository; `index.html` is the primary deliverable and is verified headlessly in real Chromium/Edge + static checks, with a visible version badge (`#app-version`) for Git/build QC.

## Protected Strengths (Do Not Break)
1. **Single-File, Zero-Dependency Architecture:** Everything lives inside `index.html` with zero external scripts, stylesheets, fonts, or trackers; runs cleanly via `file://` and sandboxed `<iframe>` embeds.
2. **Three Independent Workspaces with Muggle / Advanced Modes:** Music, Art, and Cinema persist independent drafts and modes cleanly in `localStorage` (with in-memory fallback).
3. **Priority-Based Smart Character Budgets & Pinning (`★`):** `fit()` preserves pinned cues first, shortens gracefully, and reports omitted/shortened items transparently.
4. **Domain Soul & Craft Depth:** Rich Big Band vs. 1940s Radio Studio Orchestra characterization, Reverse-Engineer & Era Analyzer, Catholic Liturgical Calendar across all 3 workspaces, and Professor Charlie / THISISCRAZY.AI editorial identity.
5. **Privacy-First Local AI Handoff:** Loopback-first (LM Studio / Ollama) + explicit HTTPS CORS support with strict URL validation and local JSON key profile manager; zero native `alert()`/`confirm()`/`prompt()` popups.

## Verify Command
```powershell
node tests/verify.mjs
```
Optional headless screenshot capture:
```powershell
node tests/verify.mjs --screenshot screenshot.png
```

## Baseline Metrics (`7ccf813`)
- **File size (`index.html`):** `171,833` bytes (`167.8 KB`), `2,044` lines
- **Visible version badge:** `NONE`
- **External dependencies:** `0` scripts, `0` stylesheets, `0` native popups in JS
- **Duplicate base64 asset bytes:** `9,070` bytes (same WebP avatar embedded 3×)
- **`prefers-reduced-motion` support:** `false`
- **Headless Edge cold start:** `wallLoad=89 ms`, `DCL=32 ms`, `load=80 ms`, `domNodes=697`
- **Interactive latency (recipe + brief + pin):** `1.6 ms`
- **Hostile torture suite (10k payload + 15× rapid switch + theme cycle):** `8.4 ms`
- **Automated E2E checks:** `13 passed, 0 failed` (zero console/runtime errors)

## Evidence-Capped Scorecard (Baseline)
| Dimension | Baseline | Evidence |
| --- | :---: | --- |
| 1. Core Value | 7 | All 3 workspaces, smart budget fitting, negative prompts, variants, Notion card, reverse-engineer era analyzer, and local AI handoff pass E2E (`13/13`). Missing saved prompt library/history & ElevenLabs/Hedra generator presets. |
| 2. UX & Flow | 6 | Fast (`1.6 ms`), clean 2-col layout, but two full-width `<details>` panels push the hero/workspace down ~140 px; destructive per-workspace Reset has no Undo; no keyboard shortcuts; no visible version badge. |
| 3. Visual Craft | 7 | Strong dark olive + lime identity verified via `baseline.png`, but character budget is plain text (no visual meter) and header/top spacing is cluttered by collapsed utility accordions. |
| 4. Sound & Feedback | N/A | Silent creative utility by design (visual status notices & live regions). |
| 5. Performance | 8 | Cold start `80 ms`, interaction `1.6 ms`, torture `8.4 ms`, zero deps. `9,070` bytes of duplicate base64 asset bloat. |
| 6. Code & Asset Health | 6 | Clean vanilla JS, zero syntax errors, zero duplicate IDs, but `index.html` repeats the same 4.5 KB base64 WebP 3× and previously had zero automated tests. |
| 7. Resilience & Data Safety | 7 | Recovers from corrupt `localStorage` and handles 10k payloads cleanly, but single-draft-per-workspace + instant Reset without Undo risks accidental loss of crafted prompts. |
| 8. Accessibility | 7 | Skip links, themes (Dark/Light/High Contrast/System), 44 px large-controls toggle, `forced-colors` support. Missing `@media (prefers-reduced-motion: reduce)` and shortcut hints. |
| 9. Identity | 8 | Unmistakably Professor Charlie · THISISCRAZY.AI with Big Band / Radio-Drama & Catholic liturgical craft depth. |
| 10. Signature Wow | 7 | 1940s Big Band vs. Radio-Drama drift analyzer is genuinely impressive; lacks a local Prompt Vault / Snapshot History with one-click restore & A/B compare, and cross-workspace workflow polish. |

## Active Playbook
1. **Always verify headlessly via `node tests/verify.mjs`** before committing any pass; never open visible GUI windows.
2. **Keep `index.html` 100% self-contained** (zero external scripts/styles/fonts, zero native `alert()`/`confirm()`/`prompt()`).
3. **Every new feature must add corresponding assertions** to `tests/verify.mjs` including hostile/edge inputs.
4. **Update visible `#app-version` badge** on every shipped pass so UI, Git commit, and docs stay in lockstep.
5. **Focus Return on Close (Added after Pass 1):** Any toggle that closes/hides a panel or drawer MUST return focus to its trigger control so keyboard users and global shortcuts never strand focus inside a hidden subtree.
6. **Zero Dead Buttons on Partial Data (Added after Pass 2):** Whenever rendering action buttons from persisted or imported JSON, disable actions whose required nested payload is absent and provide a clear tooltip directing to the working fallback.

## Pass History
- *Phase 0 (`7ccf813`)* — Baseline anchored, headless Edge CDP verification harness (`tests/verify.mjs`) created, baseline screenshot captured and audited.
- *Pass 1 (`v1.1.0`)* — **KEEP.**
  - **Shipped:** Visible `#app-version` badge (`v1.1.0`), compact header `Display` & `Help` toggles (reclaimed ~140 px above the fold, `heroTopY=80px`), non-destructive 1-click Undo for Music/Art/Cinema Reset, single-source base64 WebP avatar deduplication (`duplicateDataUriBytes: 9,070 → 0`), `@media (prefers-reduced-motion: reduce)`, ElevenLabs Music/SFX & Hedra Character/Video generator presets, live accessible character-budget progress bar, and keyboard shortcuts (`Alt+1/2/3`, `/`, `Ctrl+Shift+C`).
  - **Evidence:** `19/19` headless CDP tests passing, `0` console/page errors, `musicFlow=1.9 ms`, `torture=13.1 ms`, `pass1.png` visual diff confirmed full Creative Brief + Output + Copy button above the fold.
- *Pass 2 (`v1.2.0`)* — **KEEP (Expansive Leap).**
  - **Shipped:** Full-snapshot **Local Prompt Vault** (`Vault (N)` header button, `Alt+V`, `Save to Vault` in Music/Art/Cinema, workspace filter chips, instant search, 1-click Load into Studio restoring full editable state, Copy, Delete + 1-click Undo, local `.json` Export/Import), non-destructive Undo for Reverse-Engineer → Studio loading, and version bump to `v1.2.0`.
  - **Evidence:** `21/21` headless CDP tests passing, `Vault 50-item render = 0.6 ms`, XSS injection neutralized (`textContent`-only DOM construction), corrupt vault `localStorage` recovered cleanly, zero console/page errors.
