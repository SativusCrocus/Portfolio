import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useAudioStore } from '../stores/useAudioStore';
import { useWindowStore } from '../stores/useWindowStore';
import { useLocationStore } from '../stores/useLocationStore';
import { useAnimatedCount } from '../hooks/useAnimatedCount';

const GITHUB_USER = 'SativusCrocus';
const GITHUB_API = `https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=updated`;

const FALLBACK_REPOS = [
  { name: 'sativuscrocus-os',    description: 'Deep-space portfolio OS (this).',        language: 'JavaScript',  stargazers_count: 28, forks_count: 4,  html_url: `https://github.com/${GITHUB_USER}/sativuscrocus-os`,    homepage: '' },
  { name: 'nebula-glsl',         description: 'fBm nebula shader kit.',                  language: 'GLSL',        stargazers_count: 17, forks_count: 2,  html_url: `https://github.com/${GITHUB_USER}/nebula-glsl`,         homepage: '' },
  { name: 'spatial-audio-hooks', description: 'React hooks for spatial audio.',           language: 'TypeScript',  stargazers_count: 12, forks_count: 1,  html_url: `https://github.com/${GITHUB_USER}/spatial-audio-hooks`, homepage: '' },
  { name: 'starfield-r3f',       description: 'Parallax R3F starfield with god rays.',    language: 'TypeScript',  stargazers_count: 9,  forks_count: 0,  html_url: `https://github.com/${GITHUB_USER}/starfield-r3f`,       homepage: '' },
  { name: 'tone-ambient-engine', description: 'Procedural ambient drone + wind engine.',  language: 'TypeScript',  stargazers_count: 7,  forks_count: 0,  html_url: `https://github.com/${GITHUB_USER}/tone-ambient-engine`, homepage: '' },
  { name: 'gsap-dock',           description: 'Apple-style magnifying dock (React).',     language: 'TypeScript',  stargazers_count: 14, forks_count: 2,  html_url: `https://github.com/${GITHUB_USER}/gsap-dock`,           homepage: '' },
];

const LANGUAGE_COLORS = {
  JavaScript: '#F7DF1E',
  TypeScript: '#3178C6',
  GLSL: '#8B5CF6',
  Rust: '#DEA584',
  Python: '#3572A5',
  Go: '#00ADD8',
  HTML: '#E34C26',
  CSS: '#6D28D9',
  Shell: '#89E051',
  Swift: '#F05138',
};

const fetchWithTimeout = (url, ms = 5000) =>
  new Promise((resolve, reject) => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      controller.abort();
      reject(new Error('timeout'));
    }, ms);
    fetch(url, { signal: controller.signal })
      .then((r) => {
        clearTimeout(timer);
        if (!r.ok) reject(new Error(`http ${r.status}`));
        else resolve(r.json());
      })
      .catch((e) => {
        clearTimeout(timer);
        reject(e);
      });
  });

const FolderIcon = ({ className }) => (
  <svg viewBox="0 0 48 40" fill="none" stroke="currentColor" className={className}>
    <path
      d="M3 8 Q3 4 7 4 L18 4 L22 8 L41 8 Q45 8 45 12 L45 33 Q45 37 41 37 L7 37 Q3 37 3 33 Z"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M3 13 L45 13"
      strokeWidth="1" opacity="0.35"
    />
  </svg>
);

const SIDEBAR = [
  { section: 'Favorites', items: ['Desktop', 'Projects', 'About'] },
  { section: 'Locations', items: [`github.com/${GITHUB_USER}`] },
];

function FolderCell({ repo, onClick, onRef }) {
  const ref = useRef(null);

  const handleEnter = () => {
    if (!ref.current) return;
    gsap.to(ref.current, { y: -4, duration: 0.2, ease: 'power2.out' });
    const glow = ref.current.querySelector('[data-glow]');
    if (glow) gsap.to(glow, { opacity: 1, duration: 0.2 });
  };
  const handleLeave = () => {
    if (!ref.current) return;
    gsap.to(ref.current, { y: 0, duration: 0.3, ease: 'power2.out' });
    const glow = ref.current.querySelector('[data-glow]');
    if (glow) gsap.to(glow, { opacity: 0, duration: 0.25 });
  };

  return (
    <button
      ref={(el) => { ref.current = el; if (onRef) onRef(el); }}
      type="button"
      onClick={(e) => onClick(e, repo)}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className="relative flex flex-col items-center gap-2 p-3 rounded-lg text-amber will-change-transform"
      style={{ transition: 'background 0.2s' }}
    >
      <span
        data-glow
        aria-hidden
        className="absolute inset-0 rounded-lg pointer-events-none"
        style={{
          boxShadow: '0 0 22px rgba(167,139,250,0.60), inset 0 0 14px rgba(139,92,246,0.30)',
          opacity: 0,
        }}
      />
      <FolderIcon className="w-14 h-12 text-amber drop-shadow-[0_0_6px_rgba(167,139,250,0.60)]" />
      <div className="w-full text-center">
        <p className="font-mono text-[11px] truncate text-amber/95">{repo.name}</p>
        {repo.language && (
          <p className="font-mono text-[9px] tracking-[0.15em] uppercase mt-0.5 flex items-center justify-center gap-1 text-amber/55">
            <span
              className="w-[6px] h-[6px] rounded-full"
              style={{ background: LANGUAGE_COLORS[repo.language] ?? '#A78BFA' }}
            />
            {repo.language}
          </p>
        )}
      </div>
    </button>
  );
}

function LoadingPulse() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-4 text-amber">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <span className="absolute inset-0 rounded-full border border-amber/60 animate-pulse-amber" />
        <span
          className="absolute inset-2 rounded-full border border-amber/40"
          style={{ animation: 'pulseAmber 2s ease-in-out infinite 0.4s' }}
        />
        <span className="w-4 h-4 rounded-full bg-amber glow-amber" />
      </div>
      <p className="text-[10px] tracking-[0.3em] uppercase text-amber/60 font-mono">
        Fetching repositories…
      </p>
    </div>
  );
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-3 text-amber p-8 text-center">
      <p className="font-heading text-sm tracking-[0.3em] uppercase text-danger">
        Signal lost
      </p>
      <p className="text-[11px] text-amber/55 tracking-wider font-mono">{message}</p>
      <p className="text-[10px] tracking-[0.2em] uppercase text-amber/40">
        Showing fallback projects
      </p>
      <button
        onClick={onRetry}
        className="mt-2 px-4 py-1.5 text-[10px] rounded border border-amber/60 text-amber tracking-[0.2em] uppercase hover:shadow-glow transition"
      >
        Retry
      </button>
    </div>
  );
}

export function Finder() {
  const playSound = useAudioStore((s) => s.playSound);
  const openWindow = useWindowStore((s) => s.open);
  const path = useLocationStore((s) => s.path);
  const navigate = useLocationStore((s) => s.navigate);
  const resetPath = useLocationStore((s) => s.reset);

  const [state, setState] = useState({ status: 'loading', repos: [], error: null });
  const [sidebarActive, setSidebarActive] = useState('Projects');

  const load = () => {
    setState({ status: 'loading', repos: [], error: null });
    fetchWithTimeout(GITHUB_API, 5000)
      .then((data) => {
        const repos = Array.isArray(data) ? data : [];
        setState({ status: 'success', repos, error: null });
      })
      .catch((err) => {
        playSound('error');
        setState({ status: 'error', repos: FALLBACK_REPOS, error: err.message || 'fetch failed' });
      });
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (path.length === 0) navigate('Projects');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFolderClick = (e, repo) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };

    playSound('folderOpen');
    navigate(repo.name);

    openWindow(`repo:${repo.name}`, {
      appId: 'file',
      title: repo.name,
      width: 560,
      height: 460,
      payload: repo,
      origin,
    });
  };

  const clickSidebar = (label) => {
    playSound('fileClick');
    setSidebarActive(label);
    if (label === 'Desktop') resetPath();
    else {
      resetPath();
      navigate(label);
    }
  };

  const repos = state.status === 'success' ? state.repos : state.repos;
  const showRepos = state.status !== 'loading';
  const countTarget = state.status === 'loading' ? 0 : repos.length;
  const animatedCount = useAnimatedCount(countTarget, { duration: 900 });

  return (
    <div className="h-full flex text-amber">
      <aside
        className="w-44 shrink-0 h-full overflow-y-auto border-r border-amber/10 py-3 pr-1"
        style={{ background: 'rgba(11, 6, 32, 0.45)' }}
      >
        {SIDEBAR.map((group) => (
          <div key={group.section} className="mb-3">
            <h4 className="px-3 font-mono text-[9px] text-amber/40 tracking-[0.25em] uppercase mb-1">
              {group.section}
            </h4>
            <ul>
              {group.items.map((item) => (
                <li key={item}>
                  <button
                    onClick={() => clickSidebar(item)}
                    className={`w-full text-left px-3 py-1.5 flex items-center gap-2 text-[11px] tracking-wider rounded-r transition ${
                      sidebarActive === item
                        ? 'bg-amber/15 text-amber text-glow border-l-2 border-amber'
                        : 'text-amber/65 hover:bg-amber/5 hover:text-amber border-l-2 border-transparent'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4">
                      <rect x="3" y="5" width="14" height="11" rx="1.8" />
                    </svg>
                    <span className="truncate">{item}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </aside>

      <div className="flex-1 min-w-0 h-full flex flex-col">
        <div
          className="shrink-0 flex items-center gap-3 px-4 h-9 border-b border-amber/10 font-mono text-[10.5px]"
          style={{ background: 'rgba(20, 10, 52, 0.55)' }}
        >
          <span className="text-amber/40 tracking-[0.2em] uppercase">Path</span>
          <span className="text-amber/55">/</span>
          {path.map((seg, i) => (
            <span key={i} className="flex items-center gap-2">
              <span className={i === path.length - 1 ? 'text-amber text-glow' : 'text-amber/70'}>
                {seg}
              </span>
              {i < path.length - 1 && <span className="text-amber/40">/</span>}
            </span>
          ))}
          <span className="flex-1" />
          <span className="text-amber/45 tracking-widest tabular-nums">
            {state.status === 'loading' ? '…' : `${animatedCount} items`}
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-auto">
          {state.status === 'loading' && <LoadingPulse />}

          {state.status === 'error' && (
            <>
              <ErrorState message={state.error} onRetry={load} />
              <div className="px-4 pb-4">
                <FolderGrid repos={state.repos} onClick={handleFolderClick} />
              </div>
            </>
          )}

          {state.status === 'success' && (
            <div className="p-4">
              <FolderGrid repos={repos} onClick={handleFolderClick} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FolderGrid({ repos, onClick }) {
  if (!repos.length) {
    return (
      <div className="h-full flex items-center justify-center text-amber/50 text-[11px] tracking-widest uppercase">
        Empty
      </div>
    );
  }
  return (
    <div
      className="grid gap-1"
      style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(112px, 1fr))' }}
    >
      {repos.map((r) => (
        <FolderCell key={r.id || r.name} repo={r} onClick={onClick} />
      ))}
    </div>
  );
}

export default Finder;
