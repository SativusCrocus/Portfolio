# SativusCrocus OS

A cinematic deep-space developer portfolio that renders as a faux-OS experience — not a website. Every action the user takes produces a corresponding sound and visual response.

Built for **[SativusCrocus](https://github.com/SativusCrocus)** — protocol engineer working on verifiable economic and identity primitives across Bitcoin, Solana, Base, and Ethereum.

## Experience

- **Welcome** screen with three concentric R3F rings + bloom. Click or press a key to boot — `playSound('boot')` fires, ambient drone fades in, rings expand and the overlay clears.
- **Navbar** with brand, live clock, mute toggle, and status icon stubs.
- **Dock** with GSAP proximity magnification (smoothstep falloff over 100 px, `scale 1 → 1.7`). Each icon plays an ascending sine tone on zone entry.
- **5 apps** in draggable glass windows with 3D tilt, amber traffic lights, and shadow physics.

| App | Content |
|-----|---------|
| **Finder** | Fetches live repositories from `github.com/SativusCrocus` and shows them as amber folder icons. Click any folder to open a file window with repo details. |
| **Safari** | Browser-chrome mock of the GitHub profile — real pinned protocols (AletheiaProtocol, ARC-Protocol, Inflara, crocus), tabs, contribution graph. |
| **Resume** | Stack + selected projects (all real), grounded in the actual portfolio of verifiable-systems work. |
| **Terminal** | Functional REPL — `help`, `whoami`, `skills`, `projects`, `open <app>`, `neofetch`, arrow-key history, Tab completion. |
| **Contact** | Form that composes a real `mailto:` message on submit with a 24-particle amber burst confirmation. |

## Stack

```
React 18 + Vite          UI framework and bundler
Tailwind CSS             Utility styling with a bespoke deep-space palette
GSAP 3 + Draggable       Magnification, window physics, timelines, quickTo
Zustand + Immer          Audio, window, and location stores
@react-three/fiber 8     Primary 3D engine (R3F) for Welcome + background canvas
@react-three/drei        Stars, Sparkles, shaderMaterial helper
@react-three/postprocessing  Bloom · ChromaticAberration · SMAA · Noise · Vignette
three 0.170              Custom GLSL fBm nebula shader
Howler.js                Ambient drone + nebula-wind loops (procedural WAV blobs)
Tone.js                  All 9 UI sound events, synthesized on first gesture
```

## Visual effects

**LAYER 1 (R3F canvas, behind everything)**
- 6 000 drei `<Stars>` with mouse-parallax drift (lerped camera offset)
- Custom GLSL nebula: fBm-of-fBm domain warp, violet base + amber filaments, `u_time` + `u_mouse` uniforms
- 120 amber `<Sparkles>`
- God-ray beacon (emissive sphere positioned off-screen, caught by Bloom)
- Post-processing stack: `SMAA → Bloom (lum 0.2, int 1.6, radius 0.7, mipmapBlur) → ChromaticAberration → Noise (0.04) → Vignette (0.6, 0.4)`
- Low-power fallback (`navigator.hardwareConcurrency < 4` → drops Bloom + expensive effects)

**LAYER 2 (DOM)**
- Glass windows with amber border that "charges up" on focus (active vs resting shadow via CSS transition)
- Window drag: `gsap.quickTo` on `rotationX / rotationY`, based on cursor delta from window center, with `perspective(1200px)`
- Contact particle burst: 24 GPU-composited amber dots with individual GSAP trajectories

## Audio system

Two-layer system in `src/audio/index.js`:

**Ambient (Howler)** — WAV blobs generated procedurally at page load:
- **Drone**: 40 / 60 / 80 Hz sines with a 0.125 Hz amplitude LFO (loop-aligned — seamless)
- **Nebula wind**: stereo-decorrelated HPF noise with 0.5 Hz shimmer
- Mouse X drives stereo pan (`setAmbientPan`)

**UI events (Tone.js)** — AudioContext is lazy-initialized on the first user gesture to comply with autoplay policy. Nine procedural sounds: `boot · dockHover · windowOpen · windowClose · windowDrag · fileClick · folderOpen · contactSend · error`.

A single mute toggle in the navbar silences both layers via `Howler.mute()` + `Tone.Destination.mute`.

## Running locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
npm run preview  # serve the production bundle
```

## Deployment

This repo is configured for **Vercel** (`vercel.json`) — auto-detects Vite, builds into `dist/`. Connect the repo on the Vercel dashboard or run:

```bash
vercel --prod
```

## License

MIT — use the shell, steal the shaders, replace the copy. If you deploy your own, credit `github.com/SativusCrocus`.
