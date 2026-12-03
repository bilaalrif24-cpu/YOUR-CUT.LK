# YOUR CUT — AI Edit (by NEO.LK)

Your desktop video editor with a built-in **AI prompt bar** (top of the screen).

## Run
Open `index.html` in Chrome / Edge (desktop, window ≥ 1200×560).
For voice input (🎤) and best compatibility, run a local server instead:
- Windows: double-click `start.bat`   - Mac/Linux: `./start.sh`   → http://localhost:8000

## Use
1. Import clips (＋ Import files) and drag them onto the timeline.
2. Select a clip, type a request in the AI bar, press Enter. Ctrl+K focuses the bar. Each prompt is ONE undo step (Ctrl+Z).
3. Chain commands: `black and white, then add lower third "Jane Doe"`.

Examples: `remove silence` · `trim the first 3 seconds` · `speed up 2x and fade out 1s` · `zoom in slowly` ·
`auto camera on my face` · `arrange all clips with fades` · `make it vertical for TikTok` · `add title "Hello" at 2s for 3s` ·
`cinematic look` · `mute the music` · `split at the playhead` · `export`. Press **?** in the bar for the full list.

## Two engines (⚙ button)
- **Built-in (default)** – offline rule-based parser, no key, no network.
- **Claude / OpenAI-compatible / Ollama** – free-form requests. The model gets only the timeline
  structure (clip names, times, media list) and returns JSON actions that the editor executes. Video files are never uploaded.
  - Claude: paste an Anthropic API key (model default `claude-sonnet-5-5`).
  - Ollama: engine "OpenAI-compatible", URL `http://localhost:11434/v1`, any model, start Ollama with `OLLAMA_ORIGINS=*`.
  - Keys are stored in this browser's localStorage only.

## What is real vs. limited
- Real analysis: **remove silence** (decodes audio, cuts quiet gaps, ripples the timeline), **auto camera** (face detection where the browser supports it + motion tracking).
- The AI cannot "watch" video or transcribe speech (no auto-captions yet); it edits using structure and the tools above.
- Large files: silence removal decodes the whole audio track in memory.

---
# ⚡ AI AUTO SFX ENGINE

Click **⚡ AUTO SFX** (top bar) or open the **AI SFX** tab. YOUR CUT analyzes the edited timeline, detects real events and places synchronized sound effects on a dedicated **SFX track** (A3).

## What is detected (from real data, never random)
| Source | Events |
|---|---|
| Timeline structure | scene cuts, jump cuts (silence-removal cuts), transitions/fades/overlaps, text appearances & slide-in animations, title reveals, image/logo overlay reveals, slow-motion / fast-forward clips, video ending |
| Camera keyframes (manual + Auto Camera) | fast zoom in/out, pan / rotate camera moves (sampled every 0.1 s; slow Ken-Burns drifts correctly produce no event) |
| Real frame pixels (4 fps default, refined to ~1/30 s) | screen flashes, hard cuts baked into the footage, fast movement, shake/impact hits, glitch-like frame bursts; cut strength is measured by comparing the frames on both sides of each cut |
| Real audio | loudness of existing music / dialogue (SFX are ducked under them) |

Honest limits: no recognition of logos, objects or motion-graphics by content — "logo reveal" = an image overlay appearing; glitch detection is a heuristic on frame bursts; slow-motion is detected from clip speed, not from footage.

## Placement
- Each sound has its energy peak measured, so the **peak lands exactly on the event time** (the whoosh builds *into* the cut). Ending sounds are aligned to finish at the video end.
- Duration auto-trimmed, overlaps limited, fade-in/out applied, volume balanced by event importance, intensity, style and existing music/dialogue loudness.
- SFX play through sample-accurate WebAudio scheduling and are included in **Export**.

## Modes & controls
Auto (all suitable events) · Smart (only key moments) · Manual (you pick sounds; detected events show a ＋ button) · Intensity Low/Medium/High · Style Cinematic/Gaming/Professional/Minimal/Dramatic · Enable/Disable · Analyze Timeline · Generate · Regenerate · Preview All · Remove All · scan depth (timeline only / 2 / 4 / 8 fps).

## Editing & safety
Every SFX is a normal clip: move, trim, split (✂), delete, volume, fades, **Replace sound** in the right panel, undo/redo. One generation = one undo step.
- **Regenerate** replaces only untouched auto-SFX; SFX you edited are kept, SFX you deleted are not re-added, and nothing is duplicated.
- Your video/audio clips are never modified (a built-in check aborts if they would change). **Remove All SFX** restores the original edit exactly.
- AI prompt bar: `add cinematic sound effects`, `smart sfx high intensity`, `regenerate sfx`, `remove all sfx`.

## Sound library — important
No licensed sound pack can be bundled with this code. The **built-in** library is 100+ sounds **synthesized by the editor itself** (royalty-free; 10 categories × 5 styles × 2 variants). For your real **licensed SFX library**, use **＋ Import my licensed SFX pack (★)**: the category is read from file names (whoosh, swoosh, zoom, swipe, pop, click, impact, boom, hit, glitch, outro, slowmo…). Imported sounds are used first by default and are remembered in the browser.
