<div align="center">

<img src="public/favicon.svg" width="96" height="96" alt="SativusCrocus OS logomark" />

# SativusCrocus&nbsp;OS

**A Liquid Glass portfolio that renders as a faux-OS — not a website.**
Every action the user takes produces a corresponding sound and visual response.

[![Live](https://img.shields.io/badge/live-sativuscrocus--os.vercel.app-A78BFA?style=flat-square&labelColor=0B0620)](https://sativuscrocus-os.vercel.app)
[![Vercel](https://img.shields.io/badge/deploy-Vercel-8B5CF6?style=flat-square&labelColor=0B0620)](https://vercel.com)
[![React](https://img.shields.io/badge/React-18-60A5FA?style=flat-square&labelColor=0B0620)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-5-DDD6FE?style=flat-square&labelColor=0B0620)](https://vite.dev)
[![R3F](https://img.shields.io/badge/R3F-8-EC4899?style=flat-square&labelColor=0B0620)](https://r3f.docs.pmnd.rs)
[![License](https://img.shields.io/badge/license-MIT-A78BFA?style=flat-square&labelColor=0B0620)](#license)

Built for **[SativusCrocus](https://github.com/SativusCrocus)** — protocol engineer working on verifiable economic and identity primitives across Bitcoin, Solana, Base, and Ethereum.

</div>

---

## Theme · Liquid Glass Dark + Purple

Modeled after macOS Tahoe's *Liquid Glass — Clear* appearance with the **Multicolour** accent and Purple text highlight.

| Token                | Hex       | Role                                         |
| -------------------- | --------- | -------------------------------------------- |
| `--violet-400`       | `#A78BFA` | Primary accent · borders · folder glow       |
| `--violet-200`       | `#DDD6FE` | Bright highlight · core · text glow          |
| `--violet-700`       | `#6D28D9` | Muted rails · dim separators                 |
| `--aurora-magenta`   | `#EC4899` | Multicolour accent · pink orbital ring       |
| `--aurora-azure`     | `#60A5FA` | Multicolour accent · blue orbital ring       |
| `--indigo-base`      | `#0B0620` | Deep background · chrome-error fallback      |

Glass panels use a 135° indigo gradient (`rgba(40,22,92,0.52) → rgba(24,12,62,0.42)`) with `backdrop-filter: blur(24px) saturate(210%)` and an inner-top white sheen for the "wet glass" highlight. The dock, windows, and welcome badge overlay a `.glass-sheen` pseudo-element that radiates violet / magenta / azure at 18% / 85% / 50-115% — the multi-color liquid reflection.

---

## Experience

- **Welcome** screen with three concentric R3F rings + bloom, deep indigo-to-violet gradient. Click or press a key to boot — `playSound('boot')` fires, ambient drone fades in, rings expand and the overlay clears.
- **Navbar** with brand, live clock, mute toggle, and status icon stubs — a translucent violet glass bar.
- **Dock** with GSAP proximity magnification (smoothstep falloff over 100 px, `scale 1 → 1.7`). Each icon plays an ascending sine tone on zone entry.
- **5 apps** in draggable Liquid Glass windows with 3D tilt, authentic macOS **red/yellow/green** traffic lights, and shadow physics.

| App          | Content                                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Finder**   | Fetches live repositories from `github.com/SativusCrocus` and shows them as violet folder icons. Click any folder to open a file window with repo details. |
| **Safari**   | Browser-chrome mock of the GitHub profile — real pinned protocols (AletheiaProtocol, ARC-Protocol, Inflara, crocus), tabs, contribution graph.                    |
| **Resume**   | Stack + selected projects (all real), grounded in the actual portfolio of verifiable-systems work.                                                                |
| **Terminal** | Functional REPL — `help`, `whoami`, `skills`, `projects`, `open <app>`, `neofetch`, arrow-key history, Tab completion.                                            |
| **Contact**  | Form that composes a real `mailto:` message on submit with a 24-particle multicolour burst (violet · lavender · magenta · azure).                                |

---

## Stack

```
React 18 + Vite          UI framework and bundler
Tailwind CSS             Utility styling over the Liquid Glass palette
GSAP 3 + Draggable       Magnification, window physics, timelines, quickTo
Zustand + Immer          Audio, window, and location stores
@react-three/fiber 8     Primary 3D engine (R3F) for Welcome + background canvas
@react-three/drei        Stars, Sparkles, shaderMaterial helper
@react-three/postprocessing  Bloom · ChromaticAberration · SMAA · Noise · Vignette
three 0.170              Custom GLSL fBm nebula shader (violet · magenta · azure)
Howler.js                Ambient drone + nebula-wind loops (procedural WAV blobs)
Tone.js                  All 9 UI sound events, synthesized on first gesture
```

---

## Visual effects

**Layer 1 — R3F canvas, behind everything**

- 6 000 drei `<Stars>` with mouse-parallax drift (lerped camera offset)
- Custom GLSL nebula: fBm-of-fBm domain warp; palette is **indigo → violet → magenta** with an azure aurora band, `u_time` + `u_mouse` uniforms
- 140 lavender `<Sparkles>`
- God-ray beacon (lavender emissive sphere off-screen, caught by Bloom)
- Hero: lavender-emissive core, violet / magenta / azure orbital rings, lavender icosahedron wireframe
- Post-processing stack: `SMAA → Bloom (lum 0.2, int 1.6, radius 0.7, mipmapBlur) → ChromaticAberration → Noise (0.04) → Vignette (0.6, 0.4)`
- Low-power fallback (`navigator.hardwareConcurrency < 4` → drops Bloom + expensive effects)

**Layer 2 — DOM**

- Liquid Glass windows with violet border that "charges up" on focus (active vs resting shadow via CSS transition)
- Window drag: `gsap.quickTo` on `rotationX / rotationY`, based on cursor delta from window center, with `perspective(1200px)`
- Contact particle burst: 24 GPU-composited dots cycling through the multicolour palette, each with its own GSAP trajectory

---

## Audio system

Two-layer system in `src/audio/index.js`.

**Ambient (Howler)** — WAV blobs generated procedurally at page load:

- **Drone**: 40 / 60 / 80 Hz sines with a 0.125 Hz amplitude LFO (loop-aligned — seamless)
- **Nebula wind**: stereo-decorrelated HPF noise with 0.5 Hz shimmer
- Mouse X drives stereo pan (`setAmbientPan`)

**UI events (Tone.js)** — AudioContext is lazy-initialized on the first user gesture to comply with autoplay policy. Nine procedural sounds: `boot · dockHover · windowOpen · windowClose · windowDrag · fileClick · folderOpen · contactSend · error`.

A single mute toggle in the navbar silences both layers via `Howler.mute()` + `Tone.Destination.mute`.

---

## Running locally

```bash
npm install
npm run dev      # http://localhost:5173 (PORT env respected)
npm run build    # → dist/
npm run preview  # serve the production bundle
```

---

## Deployment

Configured for **Vercel** (`vercel.json`) — auto-detects Vite, builds into `dist/`. A push to `main` triggers a production deploy.

```bash
vercel --prod
```

---

## License

MIT — use the shell, steal the shaders, replace the copy. If you deploy your own, credit `github.com/SativusCrocus`.
