# Creative Prompt Studio — Help & Reference Guide

> **Note:** This entire guide is also embedded directly inside [`index.html`](index.html) (click **Help** in the top bar) so users running `index.html` locally or inside an `<iframe>` embed always have full documentation with zero external files.

## Quick Workflow

1. **Pick a workspace:** Choose **Art**, **Cinema**, or **Music** in the header. Each workspace saves its own draft independently.
2. **Set direction:** Enter your core idea or subject, pick an emotional goal, or load a starter recipe.
3. **Layer cues & pin essentials:** Filter or search the palette, click cues to add them, and click the star (`★`) on selected cues to prioritize them when the character budget is tight.
4. **Match your generator:** Pick your target generator (Suno, Udio, Magnific, Midjourney, Runway, Veo, Luma, or custom) to set the character budget automatically, then copy, save as `.txt`, or hand off.

## Muggle vs. Advanced Mode

- **Muggle mode** focuses on creative intent: idea, emotional goal, performance/mood, recipes, and searchable cues.
- **Advanced mode** reveals technical craft controls (e.g., BPM, key/mode, meter, harmony, and arrangement in Music; framing, lighting, lens, and camera controls in Art and Cinema).

## Negative Prompts

Enter exclusions separated by commas, semicolons, or new lines:

- Input: `No piano, no strings, no trap hats`
- Formatted output: `piano, strings, trap hats`

Use **Separate negative prompt** to paste into a generator's exclusion box (such as Suno's *Exclude Styles*), or **Also include in the main prompt** to add an `Avoid:` clause within the main character budget.

## Big Band vs. 1940s Radio Studio Orchestra

Classic 1940s big bands (Glenn Miller, Harry James, Tommy Dorsey, Benny Goodman) typically use roughly 10–25 players built around three core sections: **rhythm** (piano, bass, drums, guitar), **reeds** (saxophones, usually with clarinets), and **brass** (trumpets and trombones). Even big-band ballads keep a gentle swing pulse, sectional writing, and a denser, more rhythmic texture shaped by live remote broadcasts from hotels, ballrooms, military bases, and Armed Forces Radio Service (AFRS) recordings.

By contrast, **1940s radio studio orchestra / radio-drama underscoring** uses low, restrained strings as the foundation, soft piano voicings, a slow measured pulse, uneasy close harmonies opening into warmer woodwinds, gentle harp, and only a modest, tender brass swell — kept deliberately low-energy in an intimate nocturnal mono radio room with soft room tail and shellac crackle. (A distant muted trumpet overlaps both worlds, but strings + harp + deliberately low non-swing energy points to radio-drama underscoring rather than classic big band.)

| Element | Classic 1940s Big Band | 1940s Radio Studio Orchestra / Drama |
| --- | --- | --- |
| **Core sections** | Rhythm (piano, bass, drums, guitar), reeds (saxes + clarinets), brass (trumpets + trombones). | Low restrained strings foundation, warmer woodwinds, soft piano, gentle harp, modest tender brass swell. |
| **Pulse & energy** | Gentle swing pulse even on ballads; dance-oriented or energetic live remote feel. | Slow, measured pulse; energy kept deliberately low and intimate throughout. |
| **Broadcast context** | Live hotel, ballroom, & military-base remote broadcasts; Armed Forces Radio Service (AFRS). | Intimate nocturnal radio-drama underscoring, soft room tail, mono radio with shellac crackle. |
| **Reference sound** | Glenn Miller, Harry James, Tommy Dorsey, Benny Goodman. | 1940s network radio drama scores and nocturnal studio-orchestra underscoring. |

In **Music**, use the **Big band** palette, choose one of the big-band or radio-drama starter recipes (`1940s wartime remote broadcast` or `1940s radio-drama underscoring`), or click **Reverse-engineer prompt** to analyze any pasted prompt for era and ensemble drift.

### Historical Eras

- **Early Jazz and Hot Dance (1920s):** Syncopated dance rhythms and collective improvisation (Fletcher Henderson, Don Redman).
- **Swing Era (1935–1946):** Swinging 4/4 dance pulse, brass-and-reed call and response, featured soloists (Benny Goodman, Artie Shaw, Glenn Miller).
- **Progressive and Bebop (1940s–1950s):** Concert listening, complex harmony, occasional odd meters, virtuosic tempos (Dizzy Gillespie, Stan Kenton, Woody Herman's Herds).
- **Post-Bop and Modern Large Ensemble (1960s onward):** Modal jazz, rock/funk grooves, classical orchestration, avant-garde textures (Thad Jones/Mel Lewis, Maria Schneider, Gordon Goodwin).

### Regional and Rhythmic Styles

- **Sweet bands:** Lush, romantic voicings, vibrato, smooth ballroom tempos (Guy Lombardo, Tommy Dorsey, Glenn Miller).
- **Hot bands:** Driving swing, blues riffs, forceful brass, extended solo improvisation (Chick Webb, Jimmie Lunceford, Cab Calloway).
- **Kansas City style:** Blues-based head arrangements, walking bass in 4/4, featured soloists (Count Basie, Bennie Moten).
- **Latin and Afro-Cuban big band:** Horn sections combined with clave, congas, timbales, and bongos (Machito, Tito Puente, Stan Kenton's *Cuban Fire!*).

### Ensemble Size and Role

| Ensemble | Typical Size | Arrangement |
| --- | --- | --- |
| **Little Big Band** | 9–12 | Multi-horn harmony with leaner reed and brass sections (e.g., Marty Paich's Dek-tette). |
| **Standard Big Band** | 17–18 | Typical 17-piece lineup: 5 saxophones, 4 trumpets, 4 trombones, plus piano, bass, drums, and guitar. |
| **Symphonic / Studio Orchestra** | 25+ | Adds strings, French horns, and orchestral percussion (e.g., Nelson Riddle, Paul Whiteman). |

## Catholic Liturgical Calendar

Available across **Music**, **Art**, and **Cinema**:

- Choose **Advent**, **Christmas**, **Lent**, **Paschal Triduum**, **Easter**, or **Ordinary Time**, then pick a specific occasion (e.g., *Gaudete Sunday*, *Ash Wednesday*, *Easter Vigil*) or the season overview.
- **Music** adds intended-use options: devotional, congregational, choral, processional, instrumental, and liturgy planning.
- **Art** suggests visual motifs and liturgical colors; **Cinema** suggests framing, pacing, and sound.
- *Note:* These are creative cues. For actual worship planning, confirm prescribed texts and local observances with your parish ([USCCB Liturgical Year and Calendar](https://www.usccb.org/prayer-worship/liturgical-year)).

## Appearance, Accessibility & Keyboard Shortcuts

Click **Display** in the header to adjust:

- **Color theme:** Dark, Light, High contrast, or Match device.
- **Text size:** Standard, Large (112.5%), or Extra large (125%).
- **Larger click and touch targets:** Enlarges controls to at least 44×44 CSS px.
- **Keep output in page flow:** Turns off sticky positioning on the Prompt Output column.
- **Reduced motion:** Automatically respects your OS `prefers-reduced-motion` preference.
- **Keyboard shortcuts:** Press `Tab` at the top of the page for skip links, `/` to focus palette search (and add custom cues), `Alt+1` / `Alt+2` / `Alt+3` to switch Art / Cinema / Music, `Alt+V` to open the Local Prompt Vault, `Alt+P` to open the Cross-Workspace Production Pack, `ArrowLeft` / `ArrowRight` / `Home` / `End` inside workspace and palette category tabs, `Ctrl+Shift+C` to copy the active prompt, and `Esc` to close dialogs or confirmations.

## Local Prompt Vault, Production Pack, Custom Recipes & Inspire / Remix (`v2.2.0`)

- **Cross-Workspace Production Pack & Print / PDF (`Pack` / `Alt+P`):** Compile your active **Music**, **Art**, and **Cinema** prompts and exclusions together into one **Markdown Storyboard** (`.md`), a full-state **Structured JSON Bundle** (`.json`) that you can **Import Pack .json** later to restore all 3 workspaces simultaneously (with 1-click Undo), or click **Print / PDF** for a clean ink-friendly sheet (`@media print`).
- **Saved Custom Recipes (`+ Recipe`):** Click **+ Recipe** beside **Starting point** in Music, Art, or Cinema to save your current brief & cues under **My custom recipes** (stored locally in `localStorage`, deletable anytime).
- **Local Prompt Vault (`Vault` / `Alt+V`):** Click **Save to Vault** on any prompt to save a full editable snapshot (brief, selected & custom cues, pins, exclusions, and generator) in your browser's `localStorage`. Filter by workspace, search, **Compare A/B** any two snapshots side-by-side (unique/shared clauses, char delta, swap), 1-click **Load into Studio**, **Copy**, **Delete** (with 1-click Undo), or **Export / Import `.json`** backups locally.
- **Reverse-Engineer (Music, Art & Cinema) + 1-Click Conflict Auto-Fix:** Paste any Music, Art, or Cinema prompt to extract editable parts, technical specs (BPM/key/meter or aspect ratio/fps/duration/lens), detect era drift or camera/lighting/color conflicts, resolve conflicts in 1 click, and load directly into the active studio with 1-click Undo.
- **Pin-Aware Inspire / Remix & Clear Unpinned:** Click **Inspire / Remix** to explore fresh conflict-filtered cues while keeping `★` pinned cues locked, or click **Clear unpinned** to prune unpinned cues in 1 click (both with 1-click Undo).
- **Custom Palette Cues:** Type any term in **Search palette** across Music, Art, or Cinema — if it isn't in the built-in catalog, click **+ Add "..." as custom cue** to add, pin (`★`), and persist it alongside built-in cues.
- **Non-Destructive Undo:** Clicking **Reset**, **Inspire / Remix**, or loading Reverse-Engineered parts offers a 1-click **Undo** banner so you never lose a draft by mistake.

## Export, Reverse-Engineering & Loopback / CORS / API Key Handoff

- **Copy prompt / Save as `.txt`:** Export directly to your clipboard or a local text file.
- **Add to Notion:** Generates a structured prompt card ready to paste into Notion.
- **Create variant:** Builds a directed variation (simpler, bolder, darker, warmer, experimental, or custom) within your target character budget.
- **Reverse-engineer prompt & era analyzer:** Paste any prompt to instantly break it into editable parts (Era, Ensemble/Genre, Theme, Performance, Groove/Energy, Tech, Mood/Harmony, Instrumentation, Production, Exclusions), detect era/ensemble drift (such as Classic 1940s Big Band vs. 1940s Radio-Drama Underscoring), steer between lanes with one click, rebuild the edited prompt, or load it directly into the Music Studio.
- **AI Handoff (Loopback LLMs, CORS Servers & API Keys):**
  - **Loopback LLMs (100% local, zero cloud):** **LM Studio** (`http://127.0.0.1:1234`) and **Ollama** (`http://127.0.0.1:11434`) on `127.0.0.1` / `localhost`.
  - **HTTPS CORS APIs:** Google Gemini OpenAI-compatible endpoint (`https://generativelanguage.googleapis.com/v1beta/openai`) or any custom `https://` OpenAI-compatible CORS server with your own Bearer API key.
  - **Local Key & Connection Manager:** Save named profiles (URL, model ID, API key) locally in your browser's `localStorage`, switch/load/delete profiles, clear all keys at any time, or **Export / Import `.json`** key profile files on your own computer.
  - **Low-CPU loopback models:**
    - **Ultra-Low CPU / 4 GB RAM:** `Qwen2.5 0.5B` or `SmolLM2 360M` (Q4_K_M, ~300–400 MB).
    - **Low-to-Mid CPU / 8 GB RAM:** `Gemma 3 1B` (`gemma3:1b` in Ollama or `gemma-3-1b-it` Q4_K_M in LM Studio, ~800 MB).
    - **LM Studio CPU-only setup:** Set *GPU Offload = 0*, *Context Length = 2048*, enable *CORS* in Server Settings, start server, and click **LM Studio (:1234)** → **Load models**.
    - **Ollama CPU-only setup:** Run `ollama pull gemma3:1b`, start with CORS enabled (`$env:OLLAMA_ORIGINS="*"; ollama serve` in PowerShell or `OLLAMA_ORIGINS=* ollama serve` on macOS/Linux), and click **Ollama (:11434)** → **Load models**.

## Running Locally & Embedding Securely

- **Zero external dependencies:** No CDNs, external scripts, web fonts, or analytics.
- **Local `file://` support:** Double-click `index.html` and run offline.
- **Sandboxed `<iframe>` support:** Tested with `sandbox="allow-scripts allow-downloads allow-popups"`. Avoids native `alert()`/`confirm()` popups and degrades gracefully if storage, clipboard, or downloads are restricted by the host frame.
