import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useAudioStore } from '../stores/useAudioStore';
import { useWindowStore } from '../stores/useWindowStore';
import { useAnimatedCount } from '../hooks/useAnimatedCount';

const PROFILE_URL = 'github.com/SativusCrocus';

const PINNED_REPOS = [
  {
    name: 'AletheiaProtocol',
    description:
      'Permissionless validity ledger for scientific claims on Base Sepolia. ZK-proven exploit challenges + sandboxed mirage instances.',
    language: 'TypeScript',
    languageColor: '#3178C6',
    stars: 1,
    forks: 0,
    url: 'https://github.com/SativusCrocus/AletheiaProtocol',
    live: 'https://aletheia-protocol.vercel.app',
  },
  {
    name: 'ARC-Protocol',
    description:
      'Bitcoin-native identity & economic settlement for autonomous AI agents. BIP-340 Schnorr · Ordinals · Lightning.',
    language: 'TypeScript',
    languageColor: '#3178C6',
    stars: 0,
    forks: 0,
    url: 'https://github.com/SativusCrocus/ARC-Protocol',
    live: 'https://arc-protocol-six.vercel.app',
  },
  {
    name: 'Inflara',
    description:
      'Purchasing-power flatcoin on Solana, pegged to real CPI via Pyth Network — not a fake $1 nominal peg.',
    language: 'TypeScript',
    languageColor: '#3178C6',
    stars: 0,
    forks: 0,
    url: 'https://github.com/SativusCrocus/Inflara',
    live: 'https://inflara.vercel.app',
  },
  {
    name: 'crocus',
    description:
      'Minimal seasonal Nakamoto-style PoW chain (Proof-of-Bloom). Deterministic issuance · JSONL ledger · tiny node + WalletX.',
    language: 'Rust',
    languageColor: '#DEA584',
    stars: 0,
    forks: 0,
    url: 'https://github.com/SativusCrocus/crocus',
    live: null,
  },
];

const TABS = ['Overview', 'Repositories', 'Projects', 'Packages', 'Stars'];

function BrowserButton({ onClick, label, children, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      disabled={disabled}
      className={`w-7 h-7 flex items-center justify-center rounded-full transition ${
        disabled
          ? 'text-amber/25'
          : 'text-amber/80 hover:text-amber hover:bg-amber/10 active:bg-amber/20'
      }`}
    >
      <span className="w-3.5 h-3.5 inline-flex items-center justify-center">
        {children}
      </span>
    </button>
  );
}

function RepoCard({ repo, onClick }) {
  return (
    <article
      onClick={() => onClick(repo)}
      className="glass p-4 rounded-lg border border-amber/20 hover:border-amber/60 hover:-translate-y-0.5 hover:shadow-glow cursor-pointer transition duration-200"
    >
      <h3 className="font-mono text-sm text-amber text-glow mb-2 flex items-center gap-2 truncate">
        <svg className="w-3.5 h-3.5 text-amber/60 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor">
          <path d="M3 2 L3 16 L13 16 L13 18 L3 18 L1 16 L1 2 Z" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M1 2 L13 2 L15 4 L15 18" strokeWidth="1.3" strokeLinejoin="round" />
        </svg>
        <span className="truncate">{repo.name}</span>
      </h3>
      <p className="text-xs text-amber/65 leading-relaxed mb-3 line-clamp-3">
        {repo.description}
      </p>
      <div className="flex items-center gap-4 text-[10px] tracking-wider text-amber/55 font-mono">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full" style={{ background: repo.languageColor }} />
          <span>{repo.language}</span>
        </div>
        <span>★ {repo.stars}</span>
        <span>⑂ {repo.forks}</span>
        {repo.live && <span className="ml-auto text-amber/70">Live&nbsp;↗</span>}
      </div>
    </article>
  );
}

function ContributionGrid() {
  const cells = Array.from({ length: 52 * 7 }).map((_, i) => {
    const h = (i * 7919 + 17) % 997;
    const t = h / 997;
    const alpha = t < 0.35 ? 0.06 : t < 0.6 ? 0.25 : t < 0.85 ? 0.55 : 0.9;
    return alpha;
  });
  return (
    <div
      className="grid"
      style={{
        gridTemplateColumns: 'repeat(52, 8px)',
        gridTemplateRows: 'repeat(7, 8px)',
        gap: '2px',
      }}
    >
      {cells.map((alpha, i) => (
        <div
          key={i}
          className="rounded-[1px]"
          style={{ background: `rgba(167, 139, 250, ${alpha})` }}
        />
      ))}
    </div>
  );
}

function EmptyTab({ title, message }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center gap-2">
      <h3 className="font-heading text-sm tracking-[0.3em] uppercase text-amber/70">{title}</h3>
      <p className="text-xs text-amber/45 tracking-[0.15em] uppercase">{message}</p>
    </div>
  );
}

export function Safari() {
  const playSound = useAudioStore((s) => s.playSound);
  const openWindow = useWindowStore((s) => s.open);

  const [activeTab, setActiveTab] = useState('Overview');

  const repoCount = useAnimatedCount(28, { duration: 1100 });
  const yearCount = useAnimatedCount(2026, { duration: 1400, delay: 80 });

  const rootRef = useRef(null);
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const targets = root.querySelectorAll('[data-reveal]');
      gsap.from(targets, {
        y: 14,
        opacity: 0,
        duration: 0.55,
        ease: 'expo.out',
        stagger: 0.07,
        delay: 0.12,
        clearProps: 'transform,opacity',
      });
    }, root);
    return () => ctx.revert();
  }, []);

  const fileClick = () => playSound('fileClick');

  const openFinder = () => {
    playSound('windowOpen');
    openWindow('finder', { title: 'Finder', appId: 'finder', width: 780, height: 520 });
  };

  const openRepoLive = (repo) => {
    playSound('fileClick');
    const url = repo.live || repo.url;
    if (url && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div ref={rootRef} className="h-full flex flex-col text-amber no-select">
      <header className="shrink-0 flex items-center gap-1.5 px-3 py-2 border-b border-amber/15"
        style={{ background: 'rgba(11, 6, 32, 0.55)' }}
      >
        <BrowserButton onClick={fileClick} label="Back">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 5L7 10L13 15" />
          </svg>
        </BrowserButton>
        <BrowserButton onClick={fileClick} label="Forward" disabled>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 5L13 10L7 15" />
          </svg>
        </BrowserButton>
        <BrowserButton onClick={fileClick} label="Reload">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M16 3v4h-4" />
            <path d="M16 7a7 7 0 1 0 1.5 8" />
          </svg>
        </BrowserButton>

        <div
          className="flex-1 mx-2 flex items-center gap-2 px-3 h-7 rounded-full border border-amber/25"
          style={{ background: 'rgba(20, 10, 52, 0.65)' }}
        >
          <svg className="w-3 h-3 text-amber/60 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor">
            <rect x="4" y="9" width="12" height="8" rx="1.2" strokeWidth="1.5" />
            <path d="M7 9V6a3 3 0 0 1 6 0v3" strokeWidth="1.5" />
          </svg>
          <span className="text-[11px] text-amber tracking-wider font-mono truncate">{PROFILE_URL}</span>
        </div>

        <BrowserButton onClick={fileClick} label="Star page">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
            <path d="M10 2l2.5 5.3 5.5.6-4 4 1 5.5-5-2.8-5 2.8 1-5.5-4-4 5.5-.6z" />
          </svg>
        </BrowserButton>
        <BrowserButton onClick={fileClick} label="More">
          <svg viewBox="0 0 20 20" fill="currentColor">
            <circle cx="5"  cy="10" r="1.4" />
            <circle cx="10" cy="10" r="1.4" />
            <circle cx="15" cy="10" r="1.4" />
          </svg>
        </BrowserButton>
      </header>

      <div className="flex-1 min-h-0 overflow-auto">
        <section data-reveal className="px-5 pt-6 pb-5 flex items-start gap-5 border-b border-amber/10">
          <div
            className="w-20 h-20 rounded-full flex items-center justify-center shrink-0 glass-strong"
            style={{
              boxShadow:
                '0 0 0 1px rgba(167,139,250,0.60), 0 0 24px rgba(139,92,246,0.45), 0 0 48px rgba(236,72,153,0.25)',
            }}
          >
            <span className="font-heading text-2xl font-bold text-amber text-glow tracking-wider pl-1">
              SC
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="font-heading text-2xl tracking-wider text-amber text-glow">
              SativusCrocus
            </h1>
            <p className="text-[10px] text-amber/55 mt-1 tracking-[0.2em] uppercase">
              Protocol Engineer · Web3 · Verifiable Systems
            </p>
            <p className="text-xs text-amber/75 mt-3 leading-relaxed max-w-xl">
              Building verifiable economic and identity primitives across Bitcoin, Solana, Base, and Ethereum.
              Trust-minimized settlement, zero-knowledge credentials, provenance, and real-world-asset pegs.
            </p>

            <div className="flex flex-wrap items-center gap-3 mt-4">
              <button
                type="button"
                onClick={fileClick}
                className="px-3 py-1.5 text-[10px] rounded border border-amber/60 text-amber tracking-[0.2em] uppercase hover:shadow-glow hover:bg-amber/5 transition"
              >
                Follow
              </button>
              <button
                type="button"
                onClick={fileClick}
                className="px-3 py-1.5 text-[10px] rounded border border-amber/20 text-amber/60 tracking-[0.2em] uppercase hover:border-amber/60 hover:text-amber transition"
              >
                ♡ Sponsor
              </button>

              <div className="flex items-center gap-4 text-[10px] tracking-[0.15em] uppercase text-amber/55 font-mono ml-1">
                <span><span className="text-amber tabular-nums">{repoCount}</span>&nbsp;public&nbsp;repos</span>
                <span className="text-amber/30">·</span>
                <span>Remote</span>
                <span className="text-amber/30">·</span>
                <span className="text-amber tabular-nums">{yearCount}</span>
              </div>
            </div>
          </div>
        </section>

        <nav data-reveal className="flex gap-1 px-5 border-b border-amber/10 overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => {
                fileClick();
                setActiveTab(tab);
              }}
              className={`px-3 py-2 text-[11px] tracking-[0.2em] uppercase border-b-2 transition whitespace-nowrap ${
                activeTab === tab
                  ? 'text-amber border-amber text-glow'
                  : 'text-amber/50 border-transparent hover:text-amber hover:border-amber/40'
              }`}
            >
              {tab}
            </button>
          ))}
        </nav>

        {activeTab === 'Overview' && (
          <>
            <section data-reveal className="px-5 py-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-heading text-xs tracking-[0.3em] uppercase text-amber">
                  Pinned
                </h2>
                <button
                  type="button"
                  onClick={fileClick}
                  className="text-[10px] tracking-[0.2em] uppercase text-amber/50 hover:text-amber transition"
                >
                  Customize →
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {PINNED_REPOS.map((repo) => (
                  <RepoCard key={repo.name} repo={repo} onClick={openRepoLive} />
                ))}
              </div>
            </section>

            <section data-reveal className="px-5 pb-6">
              <h2 className="font-heading text-xs tracking-[0.3em] uppercase text-amber mb-3">
                Contributions · Last Year
              </h2>
              <div className="overflow-x-auto pb-1">
                <ContributionGrid />
              </div>
              <div className="flex items-center gap-2 mt-3 text-[10px] tracking-widest uppercase text-amber/45 font-mono">
                <span>Less</span>
                {[0.06, 0.25, 0.55, 0.9].map((a, i) => (
                  <span
                    key={i}
                    className="w-2 h-2 rounded-[1px]"
                    style={{ background: `rgba(167,139,250,${a})` }}
                  />
                ))}
                <span>More</span>
              </div>
            </section>
          </>
        )}

        {activeTab === 'Repositories' && (
          <section className="px-5 py-8 flex flex-col items-center gap-4">
            <h2 className="font-heading text-sm tracking-[0.3em] uppercase text-amber/80">
              28 Public Repositories
            </h2>
            <p className="text-xs text-amber/55 text-center max-w-md leading-relaxed">
              Safari shows a curated preview. Open&nbsp;Finder for the full live list fetched from the GitHub API with language and star data.
            </p>
            <button
              type="button"
              onClick={openFinder}
              className="mt-2 px-5 py-2 text-[11px] rounded border border-amber/60 text-amber tracking-[0.25em] uppercase hover:shadow-glow-strong hover:bg-amber/10 transition"
            >
              Open Finder →
            </button>
          </section>
        )}

        {activeTab === 'Projects'  && <EmptyTab title="Projects"  message="Nothing pinned here yet" />}
        {activeTab === 'Packages'  && <EmptyTab title="Packages"  message="No published packages" />}
        {activeTab === 'Stars'     && <EmptyTab title="Stars"     message="Stars private to this galaxy" />}
      </div>
    </div>
  );
}

export default Safari;
