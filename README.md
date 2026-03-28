# 🎬 AI Shorts Generator

> Programmatically generate scroll-stopping YouTube Shorts & Instagram Reels — from script to final render — powered by [Remotion](https://remotion.dev), [ElevenLabs](https://elevenlabs.io), and AI-generated visuals.

![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18.2-61DAFB?logo=react&logoColor=black)
![Remotion](https://img.shields.io/badge/Remotion-4.0-7C3AED?logo=remotion)
![License](https://img.shields.io/badge/License-ISC-green)

---

## 📖 Overview

This project is a **code-first video production pipeline** for creating engaging short-form content. Instead of manually editing in Premiere or CapCut, you define scenes, captions, and animations in React — then render pixel-perfect 9:16 MP4s ready for upload.

### What It Produces

- **1080 × 1920** vertical videos (YouTube Shorts / Reels / TikTok format)
- **42-second** runtime at 30 fps (1260 frames)
- Split-screen layout:
  - **Top half** — AI news classroom with animated owl narrator, scene cross-fades, and breaking-news overlays
  - **Bottom half** — Scrolling Minecraft-style parkour (high-retention background)
- **Synced captions** — Spring-animated text bubbles timed to the voiceover
- **AI voiceover** — Generated via ElevenLabs TTS

---

## 🏗️ Architecture

```
Short1/
├── src/
│   ├── Composition.tsx   # Main video composition (scenes, captions, animations)
│   ├── Root.tsx           # Remotion entry — registers the composition
│   └── index.ts           # Export barrel
├── scripts/
│   └── generate-voiceover.mjs   # ElevenLabs TTS script
├── public/
│   ├── audio/
│   │   └── voiceover.mp3        # Generated voiceover
│   ├── classroom_bg.png         # Background image
│   └── scene*.png               # AI-generated scene visuals
├── out/
│   └── video.mp4                # Final rendered output
├── distribution.md              # SEO copy, hashtags, captions for distribution
├── remotion.config.ts           # Remotion CLI configuration
├── package.json
└── tsconfig.json
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** ≥ 18
- **npm** ≥ 9
- (Optional) An [ElevenLabs](https://elevenlabs.io) API key for voiceover generation

### Install

```bash
git clone https://github.com/timotheemaurin2005/Shortsgenerator.git
cd Shortsgenerator
npm install
```

### Preview in Browser

Launch the Remotion Studio to preview and iterate on your video in real time:

```bash
npm start
```

This opens an interactive editor at `http://localhost:3000` where you can scrub through frames, tweak timing, and see changes instantly.

### Render Final Video

```bash
npm run build
```

Outputs the final MP4 to `out/video.mp4`.

### Generate Voiceover (Optional)

If you want to regenerate the voiceover with your own ElevenLabs key:

```bash
ELEVENLABS_API_KEY=your_key_here node scripts/generate-voiceover.mjs
```

The script auto-discovers the "Sarah" voice and falls back to "Adam" if unavailable. Output is saved to `public/audio/voiceover.mp3`.

---

## 🎨 How It Works

### Scene System

The video is divided into **5 scenes** (252 frames each), each with its own color palette and content:

| Scene | Frames    | Content                          |
|-------|-----------|----------------------------------|
| 1     | 0–252     | **Pattern Interrupt Hook** — "Your mouse is now obsolete" |
| 2     | 252–504   | **What It Does** — Screen control, app automation |
| 3     | 504–756   | **Super-Intern Analogy** — with OpenAI breaking-news overlay |
| 4     | 756–1008  | **Stats & Urgency** — "40% of companies deploy agents" |
| 5     | 1008–1260 | **CTA** — Follow, subscribe, engage |

### Key Components

- **`MyComposition`** — Orchestrates the full video: audio, scene backgrounds, overlays, captions, and parkour
- **`MinecraftParkour`** — Procedural scrolling block landscape with grass, stone, and dirt blocks
- **`WiseOwl`** — SVG-based animated owl with blinking eyes, graduation cap, and floating animation
- **`CaptionBubble`** — Spring-animated, frame-synced caption overlays with glassmorphism styling
- **`OpenAIOverlay`** — Breaking-news banner for the GPT-5.4 announcement scene

### Caption Sync

Captions are defined as `{frame, text}` pairs and rendered with Remotion's `spring()` and `interpolate()` for buttery entrance/exit animations:

```tsx
{frame: 12,  text: 'Your mouse is now obsolete.'},
{frame: 90,  text: 'As of March 2026 —'},
{frame: 160, text: 'GPT-5.4 is here. 🤯'},
// ...
```

---

## 📱 Distribution

The project includes a [`distribution.md`](distribution.md) file with ready-to-paste:

- ✅ SEO-optimized YouTube Shorts titles
- ✅ Instagram Reels captions & hashtags
- ✅ Pinned comment scripts for engagement

---

## 🛠️ Tech Stack

| Technology | Purpose |
|------------|---------|
| [Remotion](https://remotion.dev) | React-based programmatic video rendering |
| [React](https://react.dev) | Component architecture & UI composition |
| [TypeScript](https://typescriptlang.org) | Type safety |
| [ElevenLabs](https://elevenlabs.io) | AI text-to-speech voiceover generation |
| [Zod](https://zod.dev) | Schema validation for composition props |

---

## 🔧 Customization

### Change the Script

1. Edit the `CAPTIONS` array in `src/Composition.tsx` to update on-screen text
2. Update the `SCRIPT` constant in `scripts/generate-voiceover.mjs` with your new narration
3. Re-run the voiceover generator
4. Adjust frame timings if needed

### Change the Visual Style

- **Colors** — Modify `SCENE_COLORS` in `Composition.tsx`
- **Fonts** — Swap the Google Fonts import (currently Montserrat 900)
- **Block style** — Edit `BLOCK_COLORS` and `PARKOUR_COLS` for different terrain
- **Owl** — Modify the inline SVG paths in the `WiseOwl` component

### Adjust Timing

- `FPS` — Frames per second (default: 30)
- `SCENE_DUR` — Frames per scene (default: 252)
- `TOTAL_FRAMES` — Total video length (default: 1260 = 42s)

---

## 📄 License

ISC

---

<p align="center">
  <b>Built with love, agents and way too much attention to caption timing.</b>
</p>
