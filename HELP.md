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

## Big Band Reference Guide

Big bands typically use roughly 10–25 players arranged into reeds/woodwinds, brass, and rhythm sections. In **Music**, use the **Big band** palette or choose one of the six big-band starter recipes.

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

## Appearance & Accessibility

Open **Appearance and accessibility** to adjust:

- **Color theme:** Dark, Light, High contrast, or Match device.
- **Text size:** Standard, Large (112.5%), or Extra large (125%).
- **Larger click and touch targets:** Enlarges controls to at least 44×44 CSS px.
- **Keep output in page flow:** Turns off sticky positioning on the Prompt Output column.
- **Keyboard navigation:** Press `Tab` at the top of the page for skip links to the active creative brief or prompt output; press `Esc` to close dialogs or reset confirmations.

## Export, Variants & Local LM Studio Handoff

- **Copy prompt / Save as `.txt`:** Export directly to your clipboard or a local text file.
- **Add to Notion:** Generates a structured prompt card ready to paste into Notion.
- **Create variant:** Builds a directed variation (simpler, bolder, darker, warmer, experimental, or custom) within your target character budget.
- **AI handoff:** Copies a rewrite prompt for ChatGPT or Gemini, or sends directly to a **local LM Studio** server.
  - Start LM Studio's local server with CORS enabled (`http://127.0.0.1:1234`).
  - For security, the studio only allows loopback endpoints (`127.0.0.1`, `localhost`, `[::1]`) and never sends prompts to any remote server automatically.

## Running Locally & Embedding Securely

- **Zero external dependencies:** No CDNs, external scripts, web fonts, or analytics.
- **Local `file://` support:** Double-click `index.html` and run offline.
- **Sandboxed `<iframe>` support:** Tested with `sandbox="allow-scripts allow-downloads allow-popups"`. Avoids native `alert()`/`confirm()` popups and degrades gracefully if storage, clipboard, or downloads are restricted by the host frame.
