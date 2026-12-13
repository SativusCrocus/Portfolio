import { useAudioStore } from '../stores/useAudioStore';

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

function formatDate(iso) {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return null;
  }
}

export function FileWindow({ payload }) {
  const playSound = useAudioStore((s) => s.playSound);

  if (!payload) {
    return (
      <div className="h-full flex items-center justify-center text-amber/50 text-[11px] uppercase tracking-widest">
        No file selected
      </div>
    );
  }

  const repo = payload;
  const languageColor = LANGUAGE_COLORS[repo.language] ?? '#A78BFA';
  const viewCodeUrl = repo.html_url ?? `https://github.com/SativusCrocus/${repo.name}`;
  const liveDemoUrl = repo.homepage && repo.homepage.length > 0 ? repo.homepage : null;
  const updated = formatDate(repo.updated_at || repo.pushed_at);

  const handleCTA = (url) => {
    playSound('fileClick');
    if (url && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="h-full flex flex-col text-amber">
      <div
        className="shrink-0 flex items-center gap-3 px-5 py-4 border-b border-amber/10"
        style={{ background: 'rgba(16, 10, 40, 0.55)' }}
      >
        <svg viewBox="0 0 28 34" fill="none" stroke="currentColor" className="w-8 h-10 text-amber glow-amber">
          <path d="M4 2 L18 2 L24 8 L24 32 L4 32 Z" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M18 2 L18 8 L24 8" strokeWidth="1.5" strokeLinejoin="round" />
          <line x1="8" y1="14" x2="20" y2="14" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="8" y1="18" x2="20" y2="18" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="8" y1="22" x2="16" y2="22" strokeWidth="1.2" strokeLinecap="round" />
        </svg>

        <div className="min-w-0">
          <h2 className="font-heading text-xl text-amber text-glow tracking-wide truncate">
            {repo.name}
          </h2>
          <p className="text-[10px] text-amber/50 tracking-[0.25em] uppercase font-mono">
            Repository · SativusCrocus
          </p>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-auto p-5">
        <p className="text-[13px] leading-relaxed text-amber/85 max-w-prose">
          {repo.description || (
            <span className="italic text-amber/45">No description provided for this project.</span>
          )}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          {repo.language && (
            <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md border border-amber/35 font-mono text-[10.5px] tracking-widest text-amber">
              <span className="w-2 h-2 rounded-full" style={{ background: languageColor }} />
              {repo.language}
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[11px] text-amber/70 font-mono tracking-wider">
            ★ {repo.stargazers_count ?? "—"}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-amber/70 font-mono tracking-wider">
            ⑂ {repo.forks_count ?? "—"}
          </span>
          {repo.open_issues_count != null && (
            <span className="inline-flex items-center gap-1 text-[11px] text-amber/60 font-mono tracking-wider">
              ◐ {repo.open_issues_count} issues
            </span>
          )}
          {updated && (
            <span className="text-[10px] text-amber/40 font-mono tracking-widest uppercase ml-auto">
              Updated {updated}
            </span>
          )}
        </div>

        <div className="my-5 h-[1px] bg-gradient-to-r from-transparent via-amber/40 to-transparent" />

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => handleCTA(viewCodeUrl)}
            className="group inline-flex items-center gap-2 px-4 py-2 rounded border border-amber/60 text-amber tracking-[0.2em] uppercase text-[11px] transition duration-200 hover:bg-amber/10"
            style={{ transition: 'filter 0.2s ease-out, box-shadow 0.2s ease-out' }}
            onMouseEnter={(e) => { e.currentTarget.style.filter = 'drop-shadow(0 0 10px #A78BFA) drop-shadow(0 0 24px rgba(167,139,250,0.60))'; }}
            onMouseLeave={(e) => { e.currentTarget.style.filter = ''; }}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 6L4 10L8 14" />
              <path d="M12 6L16 10L12 14" />
            </svg>
            View&nbsp;Code
          </button>

          <button
            type="button"
            onClick={() => liveDemoUrl && handleCTA(liveDemoUrl)}
            disabled={!liveDemoUrl}
            className={`group inline-flex items-center gap-2 px-4 py-2 rounded border tracking-[0.2em] uppercase text-[11px] transition duration-200 ${
              liveDemoUrl
                ? 'border-amber/60 text-amber hover:bg-amber/10'
                : 'border-amber/20 text-amber/35 cursor-not-allowed'
            }`}
            style={{ transition: 'filter 0.2s ease-out, box-shadow 0.2s ease-out' }}
            onMouseEnter={(e) => { if (liveDemoUrl) e.currentTarget.style.filter = 'drop-shadow(0 0 10px #A78BFA) drop-shadow(0 0 24px rgba(167,139,250,0.60))'; }}
            onMouseLeave={(e) => { e.currentTarget.style.filter = ''; }}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 3h6v6" />
              <path d="M17 3L9 11" />
              <path d="M15 11v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5" />
            </svg>
            {liveDemoUrl ? 'Live Demo' : 'No Demo'}
          </button>
        </div>

        <div className="mt-8 p-4 rounded-lg border border-amber/15 bg-amber/[0.03] font-mono text-[10.5px] leading-relaxed text-amber/65">
          <p className="mb-1 text-amber/40 tracking-[0.22em] uppercase text-[9px]">README preview</p>
          <p>
            $ git clone {viewCodeUrl}.git<br />
            $ cd {repo.name}<br />
            $ pnpm install && pnpm dev
          </p>
        </div>
      </div>
    </div>
  );
}

export default FileWindow;
