# YOUR CUT (MVP)

Single-file, browser-based video editor. Open `index.html` in Chrome or Android Chrome, or host the folder on any static host (Netlify, Vercel, GitHub Pages, Cloudflare Pages).

## What works offline (no backend)
- Import a video, play/pause, seek, real duration
- Trim, speed, crop/zoom/pan, aspect ratio, fade, color grading, vignette, cinematic bars
- Voice clean-up audio filter, manual captions, intro/outro titles
- Face video overlay (circle/rectangle, border, shadow, rotate, volume, trim/sync, green-screen removal, timeline track)
- Export: real-time canvas recording, MP4 if the browser can encode H.264, otherwise WebM
- Save/load edit settings (browser storage)

## What needs Claude access (works inside the claude.ai artifact)
- AI editing assistant, text-to-video generation, UI translation
These use the claude.ai runtime `sample` capability. Outside claude.ai they are unavailable: the command bar falls back to basic keywords, and generation/translation show a clear message.

## Not included (needs a backend)
FFmpeg compositing, AI background removal, auto subtitles, cloud accounts/projects, Android app.
Suggested stack: FastAPI + FFmpeg + Whisper + RVM/MODNet, Redis job queue, S3 storage, JWT auth.

## Android (untested sketch)
Wrap the folder with Capacitor: `npm i @capacitor/core @capacitor/cli @capacitor/android`, `npx cap init`, set webDir to this folder, `npx cap add android`, `npx cap sync`, open in Android Studio and build. Camera/file permissions may need configuring.
