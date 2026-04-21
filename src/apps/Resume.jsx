import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useAudioStore } from '../stores/useAudioStore';
import { useWindowStore } from '../stores/useWindowStore';

const SKILLS = {
  Languages: ['TypeScript', 'Rust', 'Python', 'Solidity', 'JavaScript', 'Bash'],
  'Web3 & Crypto': [
    'Bitcoin', 'Lightning', 'Solana', 'Base', 'Ethereum',
    'BIP-340 Schnorr', 'Ordinals', 'ZK proofs', 'Pyth Network',
  ],
  Frontend: ['React 18', 'Next.js', 'Vite', 'Tailwind CSS', 'GSAP', 'Zustand'],
  'Graphics & Audio': [
    'react-three-fiber', 'Three.js', 'GLSL', 'Post-processing',
    'Web Audio API', 'Tone.js', 'Howler.js',
  ],
  Backend: ['Node.js', 'Bun', 'FastAPI', 'Postgres', 'Redis', 'IPFS'],
  Tooling: ['Git', 'GitHub Actions', 'Vercel', 'Docker', 'pnpm'],
};

const PROJECTS = [
  {
    name: 'AletheiaProtocol',
    summary:
      'Permissionless validity ledger for scientific claims on Base Sepolia. ForgeGuard: ZK-proven exploit challenges, sandboxed mirage instances, security attestation minting.',
    stack: ['TypeScript', 'Solidity', 'ZK', 'Base'],
    url: 'https://github.com/SativusCrocus/AletheiaProtocol',
    live: 'https://aletheia-protocol.vercel.app',
  },
  {
    name: 'ARC-Protocol',
    summary:
      'Bitcoin-native identity, provenance, and economic settlement for autonomous AI agents. BIP-340 Schnorr · immutable inscriptions · Lightning settlement.',
    stack: ['TypeScript', 'Bitcoin', 'Lightning'],
    url: 'https://github.com/SativusCrocus/ARC-Protocol',
    live: 'https://arc-protocol-six.vercel.app',
  },
  {
    name: 'Inflara',
    summary:
      'Purchasing-power flatcoin on Solana, pegged to real CPI/inflation via Pyth — not a fake $1 nominal peg. Open, permissionless, over-collateralized.',
    stack: ['TypeScript', 'Solana', 'Pyth'],
    url: 'https://github.com/SativusCrocus/Inflara',
    live: 'https://inflara.vercel.app',
  },
  {
    name: 'TimeChainWiki',
    summary:
      'Local-first alpha engine that ingests whitepapers + on-chain data into a living wiki where every page is anchored to verifiable blockchain reality. Tracks thesis decay.',
    stack: ['TypeScript', 'IPFS', 'On-chain'],
    url: 'https://github.com/SativusCrocus/TimeChainWiki',
    live: 'https://timechainwiki.vercel.app',
  },
  {
    name: 'SkillRoot',
    summary:
      'Prove skills with zero-knowledge proofs on Base. 24h fraud-proof window, bonded challengers, auto-finalizing decayed on-chain scores.',
    stack: ['TypeScript', 'ZK', 'Base'],
    url: 'https://github.com/SativusCrocus/SkillRoot',
    live: 'https://app-nine-rho-70.vercel.app',
  },
  {
    name: 'Crocus',
    summary:
      'Minimal Nakamoto-style PoW chain (Proof-of-Bloom) with deterministic issuance, JSONL ledger, tiny node + WalletX. Devnet ready.',
    stack: ['Rust', 'PoW'],
    url: 'https://github.com/SativusCrocus/crocus',
    live: null,
  },
];

const DIVIDER = (
  <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-amber/40 to-transparent my-5" />
);

function SectionHeader({ step, title }) {
  return (
    <div className="flex items-baseline gap-3 mb-3">
      <span className="font-mono text-[10px] text-amber/40 tracking-[0.3em]">
        {String(step).padStart(2, '0')}
      </span>
      <h3 className="font-heading text-sm tracking-[0.3em] uppercase text-amber text-glow">
        {title}
      </h3>
      <span className="flex-1 h-[1px] bg-amber/20" />
    </div>
  );
}

function SkillTag({ children }) {
  return (
    <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-amber/45 bg-amber/5 font-mono text-[10.5px] tracking-widest text-amber/90 hover:border-amber hover:shadow-glow transition">
      {children}
    </span>
  );
}

export function Resume() {
  const playSound = useAudioStore((s) => s.playSound);
  const openWindow = useWindowStore((s) => s.open);
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const sections = root.querySelectorAll('section');
    const ctx = gsap.context(() => {
      gsap.from(sections, {
        y: 16,
        opacity: 0,
        duration: 0.55,
        ease: 'expo.out',
        stagger: 0.08,
        delay: 0.18,
        clearProps: 'transform,opacity',
      });
      gsap.from(root.querySelector('header'), {
        y: 10,
        opacity: 0,
        duration: 0.5,
        ease: 'expo.out',
        clearProps: 'transform,opacity',
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const openFinder = () => {
    playSound('windowOpen');
    openWindow('finder', { title: 'Finder', appId: 'finder', width: 780, height: 520 });
  };

  const openContact = () => {
    playSound('windowOpen');
    openWindow('contact', { title: 'Contact', appId: 'contact', width: 480, height: 540 });
  };

  const externalLink = (url) => (e) => {
    playSound('fileClick');
    if (url) window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div ref={rootRef} className="h-full overflow-auto">
      <article className="px-8 py-7 text-amber max-w-3xl mx-auto">
        <header className="flex items-start justify-between gap-6 mb-6 flex-wrap">
          <div>
            <h1 className="font-heading text-3xl tracking-[0.08em] text-amber text-glow">
              SativusCrocus
            </h1>
            <p className="mt-1 text-[11px] text-amber/60 tracking-[0.3em] uppercase">
              Protocol Engineer · Web3 · Verifiable Systems
            </p>
            <div className="mt-3 flex flex-wrap gap-3 text-[10px] text-amber/55 font-mono tracking-wider">
              <a
                href="https://github.com/SativusCrocus"
                target="_blank" rel="noreferrer"
                onClick={externalLink('https://github.com/SativusCrocus')}
                className="hover:text-amber transition"
              >
                github.com/SativusCrocus
              </a>
              <span className="text-amber/30">·</span>
              <span>Remote / Earth</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openFinder}
              className="px-3 py-2 text-[10px] rounded border border-amber/60 text-amber tracking-[0.2em] uppercase hover:shadow-glow hover:bg-amber/5 transition"
            >
              Browse Code
            </button>
            <button
              type="button"
              onClick={openContact}
              className="px-3 py-2 text-[10px] rounded border border-amber/30 text-amber/80 tracking-[0.2em] uppercase hover:border-amber hover:text-amber hover:shadow-glow transition"
            >
              Contact
            </button>
          </div>
        </header>

        <section>
          <SectionHeader step={1} title="About" />
          <p className="text-[13px] leading-relaxed text-amber/85 max-w-2xl">
            Protocol engineer building verifiable economic and identity primitives across
            Bitcoin, Solana, Base, and Ethereum. I work on the boundary where cryptographic
            proofs meet UX — trust-minimized settlement, zero-knowledge credentials,
            provenance, and real-world-asset pegs. Happiest when a Schnorr signature,
            a ZK circuit, and an oracle feed all resolve correctly in the same block.
          </p>
        </section>

        {DIVIDER}

        <section>
          <SectionHeader step={2} title="Stack" />
          <div className="space-y-3">
            {Object.entries(SKILLS).map(([group, items]) => (
              <div key={group}>
                <h4 className="font-mono text-[10px] text-amber/55 tracking-[0.2em] uppercase mb-2">
                  {group}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {items.map((s) => <SkillTag key={s}>{s}</SkillTag>)}
                </div>
              </div>
            ))}
          </div>
        </section>

        {DIVIDER}

        <section>
          <SectionHeader step={3} title="Selected Projects" />
          <div className="space-y-4">
            {PROJECTS.map((p, i) => (
              <div key={p.name} className="relative pl-4 border-l border-amber/25">
                <span className="absolute -left-[5px] top-1 w-[9px] h-[9px] rounded-full bg-amber shadow-[0_0_10px_#A78BFA]" />
                <div className="flex items-baseline justify-between gap-4 flex-wrap">
                  <h4 className="font-heading text-[15px] text-amber tracking-wide">
                    {p.name}
                  </h4>
                  <div className="flex gap-3 text-[10px] tracking-[0.2em] uppercase font-mono">
                    <a
                      href={p.url}
                      target="_blank" rel="noreferrer"
                      onClick={externalLink(p.url)}
                      className="text-amber/70 hover:text-amber transition"
                    >
                      Code&nbsp;↗
                    </a>
                    {p.live && (
                      <a
                        href={p.live}
                        target="_blank" rel="noreferrer"
                        onClick={externalLink(p.live)}
                        className="text-amber/70 hover:text-amber transition"
                      >
                        Live&nbsp;↗
                      </a>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-[12.5px] text-amber/80 leading-relaxed">
                  {p.summary}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {p.stack.map((s) => (
                    <span key={s} className="font-mono text-[9.5px] tracking-wider text-amber/55 border border-amber/20 px-1.5 py-0.5 rounded">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {DIVIDER}

        <section>
          <SectionHeader step={4} title="Philosophy" />
          <ul className="space-y-2 text-[12.5px] text-amber/80 leading-relaxed">
            <li className="flex gap-2">
              <span className="text-amber/40 mt-[3px]">›</span>
              <span>Every claim should settle against a verifiable source — on-chain, ZK-proven, or cryptographically signed.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-amber/40 mt-[3px]">›</span>
              <span>Money, identity, and reputation are infrastructure — not features. Build them local-first, over-collateralized, and sovereign.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-amber/40 mt-[3px]">›</span>
              <span>Interfaces should emit light and signal — every interaction answered in sound and motion.</span>
            </li>
          </ul>
        </section>

        <div className="mt-8 pt-6 border-t border-amber/10 flex items-center justify-between text-[10px] text-amber/40 tracking-[0.2em] uppercase font-mono">
          <span>rendered · SativusCrocus OS</span>
          <span>v0.1.0</span>
        </div>
      </article>
    </div>
  );
}

export default Resume;
