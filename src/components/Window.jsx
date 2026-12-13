import { useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { Draggable } from 'gsap/Draggable';
import { useAudioStore } from '../stores/useAudioStore';
import { useWindowStore } from '../stores/useWindowStore';

gsap.registerPlugin(Draggable);

const REST_SHADOW =
  '0 32px 64px rgba(0,0,0,0.9), 0 0 0 1px rgba(167,139,250,0.30), 0 0 24px rgba(139,92,246,0.18)';
const ACTIVE_SHADOW =
  '0 32px 64px rgba(0,0,0,0.9), 0 0 0 1px rgba(167,139,250,0.60), 0 0 40px rgba(139,92,246,0.30)';
const DRAG_SHADOW =
  '0 48px 96px rgba(0,0,0,0.85), 0 0 0 1px rgba(196,181,253,0.75), 0 0 64px rgba(167,139,250,0.55)';

export function Window({ id, title, icon, children }) {
  const win = useWindowStore((s) => s.windows[id]);
  const topZIndex = useWindowStore((s) => s.topZIndex);
  const close = useWindowStore((s) => s.close);
  const minimize = useWindowStore((s) => s.minimize);
  const toggleMaximize = useWindowStore((s) => s.toggleMaximize);
  const bringToFront = useWindowStore((s) => s.bringToFront);
  const updatePosition = useWindowStore((s) => s.updatePosition);
  const playSound = useAudioStore((s) => s.playSound);

  const wrapperRef = useRef(null);
  const titleBarRef = useRef(null);
  const dragHandleRef = useRef({ token: 0, current: null });
  const setRotX = useRef(null);
  const setRotY = useRef(null);
  const draggableRef = useRef(null);

  const isActive = !!win && win.zIndex === topZIndex;

  useLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    gsap.set(el, {
      transformPerspective: 1200,
      transformStyle: 'preserve-3d',
      transformOrigin: '50% 50%',
    });
    setRotX.current = gsap.quickTo(el, 'rotationX', { duration: 0.12, ease: 'power2.out' });
    setRotY.current = gsap.quickTo(el, 'rotationY', { duration: 0.12, ease: 'power2.out' });

    if (win && win.origin && typeof win.origin.x === 'number' && typeof win.origin.y === 'number') {
      // File windows: scale from the click origin on Finder
      const rect = el.getBoundingClientRect();
      const originX = Math.max(0, Math.min(rect.width,  win.origin.x - rect.left));
      const originY = Math.max(0, Math.min(rect.height, win.origin.y - rect.top));
      gsap.set(el, { transformOrigin: `${originX}px ${originY}px` });
      gsap.fromTo(
        el,
        { scale: 0.12, opacity: 0.2, filter: 'blur(10px)' },
        {
          scale: 1,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.55,
          ease: 'expo.out',
          onComplete: () => {
            gsap.set(el, { transformOrigin: '50% 50%', clearProps: 'filter' });
          },
        }
      );
    } else {
      // Default silky open: gentle upward scale with a soft blur-in
      gsap.fromTo(
        el,
        { scale: 0.94, opacity: 0, y: 12, filter: 'blur(6px)' },
        {
          scale: 1,
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.55,
          ease: 'expo.out',
          onComplete: () => {
            gsap.set(el, { clearProps: 'filter' });
          },
        }
      );
    }
  }, []);

  useLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    gsap.set(el, { x: 0, y: 0 });
  }, [win?.x, win?.y]);

  useEffect(() => {
    const el = wrapperRef.current;
    const handle = titleBarRef.current;
    if (!el || !handle) return;

    const [d] = Draggable.create(el, {
      trigger: handle,
      type: 'x,y',
      edgeResistance: 0.65,
      inertia: false,
      onDragStart() {
        bringToFront(id);

        const token = ++dragHandleRef.current.token;
        Promise.resolve(playSound('windowDrag')).then((res) => {
          if (dragHandleRef.current.token !== token) {
            res?.stop?.();
            return;
          }
          dragHandleRef.current.current = res;
        });

        gsap.to(el, {
          boxShadow: DRAG_SHADOW,
          duration: 0.2,
          ease: 'power2.out',
        });
      },
      onDrag() {
        const pe = this.pointerEvent;
        if (!pe) return;
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = pe.clientX - cx;
        const dy = pe.clientY - cy;
        setRotY.current?.(dx * 0.008);
        setRotX.current?.(dy * 0.008);
      },
      onDragEnd() {
        dragHandleRef.current.token++;
        const handleObj = dragHandleRef.current.current;
        if (handleObj && handleObj.stop) {
          handleObj.stop();
          dragHandleRef.current.current = null;
        }

        const state = useWindowStore.getState();
        const w = state.windows[id];
        if (w) {
          updatePosition(id, { x: w.x + this.x, y: w.y + this.y });
        }

        gsap.to(el, {
          rotationX: 0,
          rotationY: 0,
          boxShadow: isActive ? ACTIVE_SHADOW : REST_SHADOW,
          duration: 0.45,
          ease: 'elastic.out(1, 0.55)',
        });
      },
    });

    draggableRef.current = d;
    return () => {
      d?.kill();
      draggableRef.current = null;
    };
  }, [id, bringToFront, playSound, updatePosition, isActive]);

  if (!win || win.minimized) return null;

  const stop = (e) => e.stopPropagation();

  const handleClose = (e) => {
    stop(e);
    playSound('windowClose');
    const el = wrapperRef.current;
    if (!el) { close(id); return; }
    gsap.to(el, {
      scale: 0.9,
      opacity: 0,
      y: -8,
      filter: 'blur(6px)',
      duration: 0.28,
      ease: 'power2.in',
      onComplete: () => close(id),
    });
  };
  const handleMinimize = (e) => {
    stop(e);
    playSound('windowClose');
    const el = wrapperRef.current;
    if (!el) { minimize(id); return; }
    gsap.to(el, {
      scale: 0.82,
      opacity: 0,
      y: 40,
      filter: 'blur(4px)',
      duration: 0.32,
      ease: 'power2.in',
      onComplete: () => minimize(id),
    });
  };
  const handleMaximize = (e) => {
    stop(e);
    playSound('fileClick');
    toggleMaximize(id);
  };

  return (
    <div
      ref={wrapperRef}
      role="dialog"
      aria-label={title}
      onMouseDown={() => {
        if (!isActive) bringToFront(id);
      }}
      className="absolute glass rounded-xl overflow-hidden flex flex-col will-change-transform"
      style={{
        left: win.maximized ? 0 : `clamp(0px, ${win.x}px, 100vw - min(100vw, ${win.width}px))`,
        top: win.maximized ? 28 : `clamp(28px, ${win.y}px, 100dvh - 96px - min(100dvh - 124px, ${win.height}px))`,
        width: win.maximized ? '100vw' : `min(100vw, ${win.width}px)`,
        height: win.maximized ? 'calc(100vh - 124px)' : `min(100dvh - 124px, ${win.height}px)`,
        zIndex: win.zIndex,
        boxShadow: isActive ? ACTIVE_SHADOW : REST_SHADOW,
        transition: 'box-shadow 0.2s ease-out',
      }}
    >
      <div
        ref={titleBarRef}
        onDoubleClick={handleMaximize}
        className="relative flex items-center gap-3 h-9 px-3 border-b border-amber/15 no-select"
        style={{ cursor: 'move' }}
      >
        <div className="flex items-center gap-2 group">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close window"
            className="w-3 h-3 rounded-full flex items-center justify-center transition-colors"
            style={{
              background: 'radial-gradient(circle at 30% 30%, #FF8585, #E23F3F)',
              boxShadow: '0 0 0 0.5px rgba(0,0,0,0.35), inset 0 0.5px 0 rgba(255,255,255,0.4)',
              color: '#4A0A0A',
            }}
          >
            <svg className="w-2 h-2 opacity-0 group-hover:opacity-100" viewBox="0 0 10 10" fill="none" stroke="currentColor">
              <path d="M2.8 2.8 L7.2 7.2 M7.2 2.8 L2.8 7.2" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={handleMinimize}
            aria-label="Minimize window"
            className="w-3 h-3 rounded-full flex items-center justify-center transition-colors"
            style={{
              background: 'radial-gradient(circle at 30% 30%, #FFD98A, #E9A42E)',
              boxShadow: '0 0 0 0.5px rgba(0,0,0,0.35), inset 0 0.5px 0 rgba(255,255,255,0.4)',
              color: '#3A2A05',
            }}
          >
            <svg className="w-2 h-2 opacity-0 group-hover:opacity-100" viewBox="0 0 10 10" fill="none" stroke="currentColor">
              <path d="M2 5 L8 5" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            onClick={handleMaximize}
            aria-label="Maximize window"
            className="w-3 h-3 rounded-full flex items-center justify-center transition-colors"
            style={{
              background: 'radial-gradient(circle at 30% 30%, #8EE78A, #2CB22F)',
              boxShadow: '0 0 0 0.5px rgba(0,0,0,0.35), inset 0 0.5px 0 rgba(255,255,255,0.4)',
              color: '#063A0A',
            }}
          >
            <svg className="w-2 h-2 opacity-0 group-hover:opacity-100" viewBox="0 0 10 10" fill="none" stroke="currentColor">
              <rect x="2.5" y="2.5" width="5" height="5" strokeWidth="1.4" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center gap-2 text-amber/80 overflow-hidden">
          {icon && (
            <span className="w-3.5 h-3.5 inline-flex items-center justify-center shrink-0">
              {icon}
            </span>
          )}
          <span className="font-heading text-[11px] tracking-[0.16em] uppercase truncate">
            {title}
          </span>
        </div>

        <div className="w-[46px] shrink-0" aria-hidden="true" />
      </div>

      <div className="flex-1 min-h-0 overflow-auto">{children}</div>
    </div>
  );
}

export default Window;
