[![SativusCrocus — Protocol Engineer. Open the portfolio.](public/preview.png)](https://sativuscrocus-os.vercel.app/)

# SativusCrocus · Engineering portfolio

[**View portfolio**](https://sativuscrocus-os.vercel.app/) &nbsp; · &nbsp; [**Launch Desktop OS**](https://sativuscrocus-os.vercel.app/desktop.html) &nbsp; · &nbsp; [Run locally](#run-locally)

What changed in a payment file? Which service contacted a new host? Where did a clinical message stop? These are the questions behind my work on verifiable systems.

The homepage pairs each project with a short engineering note. Open a card to see the problem, the implementation and a limitation worth checking before you use the code.

## Selected work

| Repository | What to look for |
| --- | --- |
| [Egress-Lock](https://github.com/SativusCrocus/Egress-Lock) | How a JSON baseline turns a new outbound destination into a reviewable Git change |
| [BatchSeal](https://github.com/SativusCrocus/BatchSeal) | How signed payee history helps a reviewer spot changes in a payment batch |
| [hl7pipe](https://github.com/SativusCrocus/hl7pipe) | Why local receipt and remote delivery need separate records in an HL7 pipeline |
| [Bill-Diff](https://github.com/SativusCrocus/Bill-Diff) | How line-level arithmetic reveals a change in unit price or pack size |

## Two ways to explore

**[Portfolio](index.html)** loads HTML, local fonts and a small JavaScript module. The trefoil is drawn from 460 projected rings on a 2D canvas. It pauses off screen and starts still when reduced motion is enabled. The project notes use native dialogs and work with a keyboard.

**[Desktop OS](desktop.html)** is a separate React entry point. Open Terminal and type `projects`, then `open finder` to browse recent repositories. Try `help` for the other commands. The terminal runs a fixed set of commands in the browser. Contact opens your email app with a draft.

```mermaid
flowchart TD
  Catalog["src/projects.js"] --> Home["Portfolio cards"]
  Catalog --> Apps["Desktop apps"]
  Home --> Notes["Engineering notes"]
  Apps --> Finder["Finder"]
  Finder -->|Online| API["GitHub public API"]
  Finder -->|Request failed| Local["Local selection"]
  Notes --> Source["Public repositories"]
  Local --> Source
  API --> Source
```

The desktop loads its WebGL scenes on demand. Small screens, reduced-motion preferences and browsers without WebGL 2 skip the animated boot sequence. Use **← Portfolio** to return.

## Run locally

Use Node.js 24 and npm. No API key or environment file is required.

```sh
git clone https://github.com/SativusCrocus/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Open the URL printed by Vite. Append `/desktop.html` for the desktop.

## Make a change

| File | Responsibility |
| --- | --- |
| [src/projects.js](src/projects.js) | Shared repository names, source URLs, stacks and case notes |
| [src/portfolio.js](src/portfolio.js) | Project cards, geometric illustrations, dialogs and UK clock |
| [src/knot.js](src/knot.js) | Trefoil projection, depth sorting and playback |
| [src/portfolio.css](src/portfolio.css) | Homepage typography, layout and motion preferences |
| [src/App.jsx](src/App.jsx) | Desktop shell, rendering mode and window manager |
| [src/apps](src/apps) | Finder, Safari, Terminal, Resume, Contact and file details |

Cards cycle through four geometric illustrations in `study()`. Update the preview in [public/preview.png](public/preview.png) after changing the hero.

## Verify and deploy

```sh
npm run build
npm run preview
```

Check both entry points in the preview. Open a project with Enter, dismiss it with Escape and confirm focus returns to the card. Check the animation controls at phone width, then open Safari from the desktop dock and follow a repository link.

[Vite](vite.config.js) builds both pages into `dist/`. [Vercel](vercel.json) installs from the lockfile and caches fingerprinted assets for one year. Confirm the production deployment matches the commit on `main` before sharing the site.

## License

MIT. Please credit [SativusCrocus](https://github.com/SativusCrocus) when adapting the portfolio.
