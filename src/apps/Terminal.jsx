import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAudioStore } from '../stores/useAudioStore';
import { useWindowStore } from '../stores/useWindowStore';

const VERSION = '0.1.0';

const BANNER = [
  '',
  '  ╔═══════════════════════════════════════╗',
  '  ║   SativusCrocus OS · Terminal v' + VERSION + '   ║',
  '  ╚═══════════════════════════════════════╝',
  '',
  "  Type `help` to list commands.",
  '',
];

const BUILTIN_COMMANDS = [
  'help', 'whoami', 'about', 'skills', 'projects',
  'open', 'stack', 'clear', 'echo', 'date', 'neofetch',
];

const PROJECT_LIST = [
  { name: 'AletheiaProtocol', note: 'ZK validity ledger · Base' },
  { name: 'ARC-Protocol',      note: 'Bitcoin-native AI-agent identity' },
  { name: 'Inflara',           note: 'CPI-pegged flatcoin · Solana' },
  { name: 'TimeChainWiki',     note: 'On-chain-anchored living wiki' },
  { name: 'SkillRoot',         note: 'ZK-proven skills on Base' },
  { name: 'crocus',            note: 'PoW chain · Rust' },
  { name: 'sativuscrocus-os',  note: 'This portfolio OS' },
];

const STACK_LINES = [
  'languages  TypeScript · Rust · Python · Solidity · JavaScript · Bash',
  'web3       Bitcoin · Lightning · Solana · Base · Ethereum · ZK · Pyth',
  'frontend   React 18 · Next.js · Vite · Tailwind · GSAP · Zustand',
  'graphics   react-three-fiber · Three.js · GLSL · Post-processing',
  'audio      Web Audio API · Tone.js · Howler.js',
  'backend    Node · Bun · FastAPI · Postgres · Redis · IPFS',
];

const APP_IDS = ['finder', 'safari', 'resume', 'contact', 'terminal'];

const APP_META = {
  finder:   { title: 'Finder',   width: 780, height: 520 },
  safari:   { title: 'Safari',   width: 900, height: 580 },
  resume:   { title: 'Resume',   width: 720, height: 840 },
  contact:  { title: 'Contact',  width: 480, height: 540 },
  terminal: { title: 'Terminal', width: 640, height: 420 },
};

function Line({ kind, text }) {
  const cls = {
    prompt: 'text-amber',
    out:    'text-amber/85',
    err:    'text-danger',
    dim:    'text-amber/45',
  }[kind] ?? 'text-amber/80';
  return <div className={`whitespace-pre-wrap leading-[1.55] ${cls}`}>{text}</div>;
}

export function Terminal() {
  const playSound = useAudioStore((s) => s.playSound);
  const openWindow = useWindowStore((s) => s.open);

  const [history, setHistory] = useState([]);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState([]);
  const [cursor, setCursor] = useState(-1);
  const [booting, setBooting] = useState(true);
  const inputRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [history]);

  const append = useCallback((lines) => {
    setHistory((prev) => [...prev, ...(Array.isArray(lines) ? lines : [lines])]);
  }, []);

  // Boot typing animation — reveals banner line by line, then focuses input
  useEffect(() => {
    let cancelled = false;
    let i = 0;
    const step = () => {
      if (cancelled) return;
      if (i >= BANNER.length) {
        setBooting(false);
        inputRef.current?.focus();
        return;
      }
      setHistory((prev) => [...prev, { kind: 'dim', text: BANNER[i] }]);
      i++;
      setTimeout(step, 55);
    };
    // small initial delay for cinematic feel
    const initial = setTimeout(step, 120);
    return () => { cancelled = true; clearTimeout(initial); };
  }, []);

  const focus = () => inputRef.current?.focus();

  const runCommand = useCallback(
    (raw) => {
      const trimmed = raw.trim();
      append({ kind: 'prompt', text: `sc@crocus-os ~ $ ${trimmed}` });
      if (!trimmed) return;

      setCmdHistory((prev) => [...prev, trimmed]);
      setCursor(-1);

      const [cmd, ...args] = trimmed.split(/\s+/);
      const arg = args.join(' ');

      switch (cmd) {
        case 'help': {
          append([
            { kind: 'out',  text: 'available commands' },
            { kind: 'dim',  text: '  help            this screen' },
            { kind: 'dim',  text: '  whoami          print user identity' },
            { kind: 'dim',  text: '  about           short bio' },
            { kind: 'dim',  text: '  skills · stack  tech stack summary' },
            { kind: 'dim',  text: '  projects        selected real projects' },
            { kind: 'dim',  text: '  open <app>      open an OS window: ' + APP_IDS.join(' · ') },
            { kind: 'dim',  text: '  echo <text>     print text' },
            { kind: 'dim',  text: '  date            current time' },
            { kind: 'dim',  text: '  neofetch        system info' },
            { kind: 'dim',  text: '  clear           clear the screen' },
          ]);
          playSound('fileClick');
          break;
        }
        case 'whoami': {
          append({ kind: 'out', text: 'sativuscrocus  (protocol engineer · web3 · verifiable systems)' });
          playSound('fileClick');
          break;
        }
        case 'about': {
          append([
            { kind: 'out', text: 'Protocol engineer. Building verifiable economic and identity' },
            { kind: 'out', text: 'primitives across Bitcoin, Solana, Base, and Ethereum.' },
            { kind: 'out', text: 'Zero-knowledge credentials. Oracle-backed pegs. Trust-minimized' },
            { kind: 'out', text: 'settlement. Interfaces that emit light and signal.' },
          ]);
          playSound('fileClick');
          break;
        }
        case 'skills':
        case 'stack': {
          append(STACK_LINES.map((t) => ({ kind: 'out', text: '  ' + t })));
          playSound('fileClick');
          break;
        }
        case 'projects': {
          append({ kind: 'out', text: 'selected projects (run `open finder` to browse all live):' });
          append(
            PROJECT_LIST.map((p) => ({
              kind: 'out',
              text: `  ${p.name.padEnd(22)}  ${p.note}`,
            }))
          );
          playSound('fileClick');
          break;
        }
        case 'open': {
          const id = arg.trim().toLowerCase();
          if (!id) {
            append({ kind: 'err', text: 'usage: open <app>  (' + APP_IDS.join(' · ') + ')' });
            playSound('error');
            break;
          }
          if (!APP_IDS.includes(id)) {
            append({ kind: 'err', text: `unknown app: ${id}` });
            playSound('error');
            break;
          }
          const meta = APP_META[id];
          openWindow(id, { ...meta, appId: id });
          playSound('windowOpen');
          append({ kind: 'dim', text: `→ opening ${meta.title}` });
          break;
        }
        case 'echo': {
          append({ kind: 'out', text: arg });
          playSound('fileClick');
          break;
        }
        case 'date': {
          append({ kind: 'out', text: new Date().toString() });
          playSound('fileClick');
          break;
        }
        case 'neofetch': {
          append([
            { kind: 'out', text: '┌──────────────────────────────┐' },
            { kind: 'out', text: '│   SativusCrocus OS  v' + VERSION + '    │' },
            { kind: 'out', text: '└──────────────────────────────┘' },
            { kind: 'out', text: 'shell       : cosm-sh' },
            { kind: 'out', text: 'de          : cinematic deep-space' },
            { kind: 'out', text: 'renderer    : R3F + postprocessing (Bloom, Chromatic, SMAA)' },
            { kind: 'out', text: 'audio       : Howler (ambient) + Tone.js (events)' },
            { kind: 'out', text: 'theme       : amber-gold · violet-nebula · near-black' },
            { kind: 'out', text: 'uptime      : since boot chord' },
          ]);
          playSound('fileClick');
          break;
        }
        case 'clear': {
          setHistory([]);
          playSound('fileClick');
          break;
        }
        case 'ls':
        case 'pwd':
        case 'cd': {
          append({ kind: 'err', text: `${cmd}: no filesystem here. try 'open finder' or 'projects'` });
          playSound('error');
          break;
        }
        default: {
          append({ kind: 'err', text: `command not found: ${cmd}` });
          playSound('error');
          break;
        }
      }
    },
    [append, openWindow, playSound]
  );

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = input;
      setInput('');
      runCommand(val);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!cmdHistory.length) return;
      const nextCursor = cursor === -1 ? cmdHistory.length - 1 : Math.max(0, cursor - 1);
      setCursor(nextCursor);
      setInput(cmdHistory[nextCursor] ?? '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!cmdHistory.length) return;
      if (cursor === -1) return;
      const nextCursor = cursor + 1;
      if (nextCursor >= cmdHistory.length) {
        setCursor(-1);
        setInput('');
      } else {
        setCursor(nextCursor);
        setInput(cmdHistory[nextCursor] ?? '');
      }
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const match = BUILTIN_COMMANDS.find((c) => c.startsWith(input));
      if (match) setInput(match + ' ');
    } else if (e.key === 'l' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      setHistory([]);
    }
  };

  return (
    <div
      className="h-full flex flex-col text-amber font-mono text-[12.5px]"
      style={{ background: 'rgba(11, 6, 32, 0.55)' }}
      onClick={focus}
    >
      <div className="shrink-0 px-3 py-1.5 border-b border-amber/10 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-amber glow-amber" />
        <span className="text-[10px] tracking-[0.25em] uppercase text-amber/55">
          sc@crocus-os · ~
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-auto px-4 py-3">
        {history.map((line, i) => (
          <Line key={i} kind={line.kind} text={line.text} />
        ))}
        {!booting && (
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="text-amber">sc@crocus-os ~ $</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              autoFocus
              spellCheck={false}
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              className="flex-1 min-w-0 bg-transparent border-none outline-none text-amber placeholder-amber/30"
              aria-label="Terminal input"
            />
            <span className="inline-block w-[7px] h-[13px] bg-amber animate-pulse-amber" aria-hidden="true" />
          </div>
        )}
        <div ref={endRef} />
      </div>
    </div>
  );
}

export default Terminal;
