import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useAudioStore } from '../stores/useAudioStore';

const CosmosIcon = ({ className = '' }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    <ellipse cx="12" cy="12" rx="9.5" ry="3.4" strokeWidth="1" opacity="0.85" />
    <ellipse
      cx="12" cy="12" rx="9.5" ry="3.4"
      strokeWidth="1" opacity="0.55"
      transform="rotate(60 12 12)"
    />
    <ellipse
      cx="12" cy="12" rx="9.5" ry="3.4"
      strokeWidth="1" opacity="0.55"
      transform="rotate(-60 12 12)"
    />
    <circle cx="21" cy="12" r="0.9" fill="currentColor" opacity="0.9" />
    <circle cx="7.2" cy="7.6" r="0.55" fill="currentColor" opacity="0.7" />
  </svg>
);

const SearchIcon = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="6.3" />
    <path d="M15.4 15.4L20 20" />
  </svg>
);

const ControlGridIcon = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
    <rect x="4"  y="4"  width="6" height="6" rx="1.2" />
    <rect x="14" y="4"  width="6" height="6" rx="1.2" />
    <rect x="4"  y="14" width="6" height="6" rx="1.2" />
    <rect x="14" y="14" width="6" height="6" rx="1.2" fill="currentColor" opacity="0.35" />
  </svg>
);

const SpeakerOnIcon = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9v6h3.5L13 19V5L7.5 9H4Z" fill="currentColor" fillOpacity="0.35" />
    <path d="M16.6 8.4a5 5 0 0 1 0 7.2" />
    <path d="M19.2 5.8a8.5 8.5 0 0 1 0 12.4" opacity="0.7" />
  </svg>
);

const SpeakerMutedIcon = ({ className = '' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 9v6h3.5L13 19V5L7.5 9H4Z" fill="currentColor" fillOpacity="0.35" />
    <path d="M17 9l5 6M22 9l-5 6" />
  </svg>
);

function formatTime(d) {
  return d
    .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
    .toUpperCase();
}

function formatDate(d) {
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function NavIconButton({ label, children, onClick, muted = false }) {
  const ref = useRef(null);

  const handleEnter = () => {
    if (!ref.current) return;
    gsap.to(ref.current, { scale: 1.12, duration: 0.2, ease: 'power2.out' });
  };
  const handleLeave = () => {
    if (!ref.current) return;
    gsap.to(ref.current, { scale: 1, duration: 0.25, ease: 'power2.out' });
  };
  const handleClick = () => {
    if (onClick) onClick();
    if (!ref.current) return;
    gsap.fromTo(
      ref.current,
      { scale: 1 },
      { scale: 1.3, duration: 0.1, yoyo: true, repeat: 1, ease: 'power1.inOut' }
    );
  };

  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={muted || undefined}
      onClick={handleClick}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={`flex items-center justify-center h-5 w-5 rounded-sm transition-colors will-change-transform ${
        muted ? 'text-danger' : 'text-amber/80 hover:text-amber'
      }`}
    >
      {children}
    </button>
  );
}

export function Navbar() {
  const [now, setNow] = useState(() => new Date());
  const isMuted = useAudioStore((s) => s.isMuted);
  const toggleMute = useAudioStore((s) => s.toggleMute);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <nav
      role="menubar"
      aria-label="SativusCrocus OS"
      className="fixed top-0 left-0 right-0 z-50 h-7 px-4 flex items-center justify-between glass no-select font-mono text-[11px] tracking-[0.12em]"
      style={{
        borderTop: 'none',
        borderLeft: 'none',
        borderRight: 'none',
      }}
    >
      <div className="flex items-center gap-3">
        <span className="inline-flex text-amber glow-amber">
          <CosmosIcon className="w-[14px] h-[14px]" />
        </span>
        <span className="font-heading font-semibold text-[11px] tracking-[0.18em] uppercase text-amber text-glow">
          SativusCrocus&nbsp;OS
        </span>
        <span className="hidden sm:inline text-amber/40">·</span>
        <span className="hidden sm:inline text-amber/60 uppercase tracking-[0.18em]">
          Finder
        </span>
      </div>

      <div className="flex items-center gap-3">
        <NavIconButton label="Search">
          <SearchIcon className="w-[14px] h-[14px]" />
        </NavIconButton>

        <NavIconButton label="Control Center">
          <ControlGridIcon className="w-[14px] h-[14px]" />
        </NavIconButton>

        <NavIconButton
          label={isMuted ? 'Unmute audio' : 'Mute audio'}
          onClick={toggleMute}
          muted={isMuted}
        >
          {isMuted
            ? <SpeakerMutedIcon className="w-[15px] h-[15px]" />
            : <SpeakerOnIcon className="w-[15px] h-[15px]" />}
        </NavIconButton>

        <span className="text-amber/55 uppercase" aria-label="date">
          {formatDate(now)}
        </span>
        <span
          className="text-amber tabular-nums font-mono tracking-[0.16em]"
          aria-label="time"
        >
          {formatTime(now)}
        </span>
      </div>
    </nav>
  );
}

export default Navbar;
