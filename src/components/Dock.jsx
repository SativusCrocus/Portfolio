import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useAudioStore } from '../stores/useAudioStore';
import { useWindowStore } from '../stores/useWindowStore';
import {
  FinderIcon,
  TerminalIcon,
  SafariIcon,
  ResumeIcon,
  ContactIcon,
} from './appIcons';

const DOCK_ITEMS = [
  { id: 'finder',   label: 'Finder',   Icon: FinderIcon,   width: 780, height: 520 },
  { id: 'terminal', label: 'Terminal', Icon: TerminalIcon, width: 640, height: 420 },
  { id: 'safari',   label: 'Safari',   Icon: SafariIcon,   width: 900, height: 580 },
  { id: 'resume',   label: 'Resume',   Icon: ResumeIcon,   width: 720, height: 840 },
  { id: 'contact',  label: 'Contact',  Icon: ContactIcon,  width: 480, height: 540 },
];

const MAGNIFY_RADIUS = 100;
const MAX_SCALE = 1.7;
const MAX_LIFT = 10;

const SPRING_TRANSITION =
  'transform 0.28s cubic-bezier(0.16, 1, 0.3, 1)';
const GLOW_TRANSITION = 'opacity 0.28s cubic-bezier(0.16, 1, 0.3, 1)';
const TOOLTIP_TRANSITION = 'opacity 0.18s cubic-bezier(0.16, 1, 0.3, 1)';

export function Dock() {
  const playSound = useAudioStore((s) => s.playSound);
  const openWindow = useWindowStore((s) => s.open);
  const openAppIds = useWindowStore((s) => {
    const ids = new Set();
    Object.values(s.windows).forEach((w) => { if (w.appId) ids.add(w.appId); });
    return ids;
  });

  const btnRefs = useRef([]);
  const glowRefs = useRef([]);
  const tooltipRefs = useRef([]);
  const inZoneRef = useRef(DOCK_ITEMS.map(() => false));
  const baseYRef = useRef(DOCK_ITEMS.map(() => 0));

  useEffect(() => {
    const applyState = (i, scale, lift, glow, tooltip) => {
      const btn = btnRefs.current[i];
      const glowEl = glowRefs.current[i];
      const tipEl = tooltipRefs.current[i];
      if (btn) btn.style.transform = `translate(0px, ${lift}px) scale(${scale})`;
      if (glowEl) glowEl.style.opacity = String(glow);
      if (tipEl) tipEl.style.opacity = String(tooltip);
      baseYRef.current[i] = lift;
    };

    const resetAll = () => {
      DOCK_ITEMS.forEach((_, i) => {
        applyState(i, 1, 0, 0, 0);
        inZoneRef.current[i] = false;
      });
    };

    const onMove = (e) => {
      const mx = e.clientX;
      const my = e.clientY;
      let activeIndex = -1;
      let activeDist = Infinity;

      const rects = btnRefs.current.map((b) => b && b.getBoundingClientRect());

      btnRefs.current.forEach((btn, i) => {
        if (!btn) return;
        const r = rects[i];
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const dist = Math.hypot(cx - mx, cy - my);

        const t = Math.max(0, Math.min(1, 1 - dist / MAGNIFY_RADIUS));
        const eased = t * t * (3 - 2 * t);
        const scale = 1 + (MAX_SCALE - 1) * eased;
        const lift = -MAX_LIFT * eased;
        const glow = eased;

        const inside = dist < MAGNIFY_RADIUS;
        if (inside && !inZoneRef.current[i]) {
          playSound('dockHover', i);
        }
        inZoneRef.current[i] = inside;

        const directlyOver =
          mx >= r.left && mx <= r.right && my >= r.top && my <= r.bottom;
        if (directlyOver && dist < activeDist) {
          activeDist = dist;
          activeIndex = i;
        }

        applyState(i, scale, lift, glow, i === activeIndex ? 1 : 0);
      });

      if (activeIndex !== -1) {
        DOCK_ITEMS.forEach((_, i) => {
          const tipEl = tooltipRefs.current[i];
          if (tipEl) tipEl.style.opacity = String(i === activeIndex ? 1 : 0);
        });
      } else {
        DOCK_ITEMS.forEach((_, i) => {
          const tipEl = tooltipRefs.current[i];
          if (tipEl) tipEl.style.opacity = '0';
        });
      }
    };

    resetAll();
    window.addEventListener('mousemove', onMove);
    document.addEventListener('mouseleave', resetAll);
    window.addEventListener('blur', resetAll);

    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', resetAll);
      window.removeEventListener('blur', resetAll);
    };
  }, [playSound]);

  const handleClick = (i) => {
    const item = DOCK_ITEMS[i];
    playSound('windowOpen');
    openWindow(item.id, {
      title: item.label,
      appId: item.id,
      width: item.width,
      height: item.height,
    });

    const btn = btnRefs.current[i];
    if (!btn) return;
    const baseY = baseYRef.current[i];
    gsap
      .timeline({ overwrite: 'auto', onComplete: () => { btn.style.transition = SPRING_TRANSITION; } })
      .set(btn, { transition: 'none' })
      .to(btn, { y: baseY - 14, duration: 0.1, ease: 'power2.out' })
      .to(btn, { y: baseY, duration: 0.34, ease: 'elastic.out(1, 0.5)' });
  };

  return (
    <div
      role="toolbar"
      aria-label="Dock"
      className="fixed left-1/2 -translate-x-1/2 bottom-4 z-40 no-select"
    >
      <div
        className="relative flex items-end gap-2 sm:gap-3 px-3 pt-3 pb-2 rounded-2xl glass-strong glass-sheen"
        style={{
          boxShadow:
            '0 24px 60px rgba(0,0,0,0.8), 0 0 0 1px rgba(167,139,250,0.25), inset 0 1px 0 rgba(255,255,255,0.14)',
        }}
      >
        {DOCK_ITEMS.map((item, i) => {
          const { Icon, label, id } = item;
          return (
            <div key={id} className="relative flex flex-col items-center">
              <span
                ref={(el) => (tooltipRefs.current[i] = el)}
                aria-hidden="true"
                className="pointer-events-none absolute -top-9 whitespace-nowrap px-2.5 py-1 rounded-md glass text-[10px] tracking-[0.2em] uppercase text-amber text-glow"
                style={{ opacity: 0, transition: TOOLTIP_TRANSITION }}
              >
                {label}
              </span>

              <button
                ref={(el) => (btnRefs.current[i] = el)}
                type="button"
                aria-label={label}
                onClick={() => handleClick(i)}
                className="relative w-12 h-12 flex items-center justify-center rounded-xl text-amber-glow will-change-transform"
                style={{
                  transformOrigin: 'center bottom',
                  transition: SPRING_TRANSITION,
                  background:
                    'linear-gradient(155deg, rgba(196,181,253,0.28) 0%, rgba(139,92,246,0.18) 50%, rgba(236,72,153,0.12) 100%)',
                  border: '1px solid rgba(167,139,250,0.38)',
                  backdropFilter: 'blur(10px) saturate(180%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.18)',
                }}
              >
                <span
                  ref={(el) => (glowRefs.current[i] = el)}
                  className="absolute inset-0 rounded-xl pointer-events-none"
                  style={{
                    boxShadow:
                      '0 0 18px #A78BFA, 0 0 44px rgba(167,139,250,0.70), inset 0 0 12px rgba(196,181,253,0.40)',
                    opacity: 0,
                    transition: GLOW_TRANSITION,
                  }}
                />
                <Icon className="relative z-10 w-6 h-6" strokeLinecap="round" strokeLinejoin="round" />
              </button>

              <span
                aria-hidden="true"
                className={`mt-1 h-[4px] w-[4px] rounded-full transition-all duration-300 ${
                  openAppIds.has(id)
                    ? 'bg-amber-glow shadow-[0_0_8px_#A78BFA,0_0_14px_rgba(167,139,250,0.65)] opacity-100 scale-100'
                    : 'bg-amber/60 opacity-0 scale-75'
                }`}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Dock;
