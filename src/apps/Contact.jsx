import { useRef, useState } from 'react';
import gsap from 'gsap';
import { useAudioStore } from '../stores/useAudioStore';

const PARTICLE_COUNT = 24;
import { email as CONTACT_EMAIL } from '../projects';

function FieldLabel({ children }) {
  return (
    <label className="block font-mono text-[10px] tracking-[0.25em] uppercase text-amber/55 mb-1.5">
      {children}
    </label>
  );
}

function InputShell({ children }) {
  const wrapRef = useRef(null);
  const handleFocus = () => {
    if (!wrapRef.current) return;
    gsap.to(wrapRef.current, {
      '--glow-alpha': 0.7,
      borderColor: 'rgba(167,139,250,0.75)',
      boxShadow: '0 0 0 1px rgba(167,139,250,0.40), 0 0 18px rgba(139,92,246,0.35)',
      duration: 0.25,
      ease: 'power2.out',
    });
  };
  const handleBlur = () => {
    if (!wrapRef.current) return;
    gsap.to(wrapRef.current, {
      borderColor: 'rgba(167,139,250,0.35)',
      boxShadow: '0 0 0 1px rgba(167,139,250,0)',
      duration: 0.3,
      ease: 'power2.out',
    });
  };
  return (
    <div
      ref={wrapRef}
      className="rounded-md"
      style={{
        border: '1px solid rgba(167,139,250,0.35)',
        background: 'rgba(20, 12, 48, 0.55)',
        transition: 'background 0.2s',
      }}
      onFocusCapture={handleFocus}
      onBlurCapture={handleBlur}
    >
      {children}
    </div>
  );
}

function ParticleBurst({ trigger, origin }) {
  const hostRef = useRef(null);

  if (!trigger || !origin) return null;

  return (
    <div
      ref={hostRef}
      className="pointer-events-none fixed inset-0"
      style={{ zIndex: 9999 }}
    >
      {Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
        const angle = (i / PARTICLE_COUNT) * Math.PI * 2 + Math.random() * 0.3;
        const dist = 90 + Math.random() * 80;
        const size = 3 + Math.random() * 5;
        const hues = ['#A78BFA', '#DDD6FE', '#EC4899', '#60A5FA'];
        const hue = hues[Math.floor(Math.random() * hues.length)];
        const duration = 0.7 + Math.random() * 0.5;
        return (
          <Particle
            key={`${trigger}-${i}`}
            x={origin.x}
            y={origin.y}
            tx={Math.cos(angle) * dist}
            ty={Math.sin(angle) * dist}
            size={size}
            color={hue}
            duration={duration}
          />
        );
      })}
    </div>
  );
}

function Particle({ x, y, tx, ty, size, color, duration }) {
  const ref = useRef(null);

  useBurstAnim(ref, tx, ty, duration);

  return (
    <span
      ref={ref}
      className="absolute rounded-full"
      style={{
        left: x, top: y,
        width: size, height: size,
        transform: 'translate(-50%, -50%)',
        background: color,
        boxShadow: `0 0 ${size * 2}px ${color}`,
        willChange: 'transform, opacity',
      }}
    />
  );
}

function useBurstAnim(ref, tx, ty, duration) {
  const didRef = useRef(false);
  if (!didRef.current && typeof window !== 'undefined') {
    didRef.current = true;
    requestAnimationFrame(() => {
      if (!ref.current) return;
      gsap.to(ref.current, {
        x: tx,
        y: ty,
        opacity: 0,
        scale: 0.4,
        duration,
        ease: 'power2.out',
      });
    });
  }
}

export function Contact() {
  const playSound = useAudioStore((s) => s.playSound);
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState('idle'); // idle | sent
  const [burstKey, setBurstKey] = useState(0);
  const [burstOrigin, setBurstOrigin] = useState(null);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      playSound('error');
      return;
    }
    const rect = e.currentTarget.querySelector('button[type="submit"]').getBoundingClientRect();
    const origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };

    // Compose mailto: — opens the user's email client with the message prefilled.
    const subject = `[SativusCrocus OS] Transmission from ${form.name}`;
    const body = `${form.message}\n\n— ${form.name} <${form.email}>`;
    const mailto = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (typeof window !== 'undefined') {
      window.location.href = mailto;
    }

    playSound('contactSend');
    setBurstOrigin(origin);
    setBurstKey((k) => k + 1);
    setStatus('sent');
  };

  const reset = () => {
    playSound('fileClick');
    setForm({ name: '', email: '', message: '' });
    setStatus('idle');
  };

  const inputClass =
    'w-full bg-transparent px-3 py-2 text-[13px] text-amber placeholder-amber/30 font-mono focus:outline-none';

  return (
    <div className="h-full overflow-auto p-7 text-amber">
      <div className="max-w-lg mx-auto">
        <div className="mb-6">
          <h1 className="font-heading text-2xl tracking-[0.12em] text-amber text-glow">
            Open Transmission
          </h1>
          <p className="mt-2 text-[11px] text-amber/55 tracking-[0.2em] uppercase">
            Direct channel · encrypted
          </p>
          <p className="mt-4 text-[12.5px] text-amber/75 leading-relaxed">
            Collaborations, commissions, or a hello across the void — send a signal.
            Submit opens your email client pre-filled for&nbsp;
            <span className="font-mono text-amber">{CONTACT_EMAIL}</span>.
          </p>
        </div>

        {status === 'idle' && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <FieldLabel>Name</FieldLabel>
              <InputShell>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange('name')}
                  placeholder="Commander…"
                  className={inputClass}
                />
              </InputShell>
            </div>

            <div>
              <FieldLabel>Email</FieldLabel>
              <InputShell>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="callsign@station.io"
                  className={inputClass}
                />
              </InputShell>
            </div>

            <div>
              <FieldLabel>Message</FieldLabel>
              <InputShell>
                <textarea
                  required
                  rows={5}
                  value={form.message}
                  onChange={handleChange('message')}
                  placeholder="Transmit payload…"
                  className={`${inputClass} resize-none`}
                />
              </InputShell>
            </div>

            <button
              type="submit"
              className="group relative w-full mt-1 px-5 py-3 rounded-md border border-amber/70 text-amber font-heading tracking-[0.3em] uppercase text-[11px] transition-all hover:shadow-glow-strong hover:bg-amber/10"
            >
              <span className="relative z-10">Send Transmission ↗</span>
            </button>
          </form>
        )}

        {status === 'sent' && (
          <div className="relative py-10 flex flex-col items-center gap-4 text-center">
            <div className="relative w-16 h-16 flex items-center justify-center">
              <span className="absolute inset-0 rounded-full border border-amber/60 animate-pulse-amber" />
              <svg className="w-8 h-8 text-amber glow-amber" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12l4 4L19 7" />
              </svg>
            </div>
            <h2 className="font-heading text-lg text-amber text-glow tracking-[0.15em]">
              Signal launched
            </h2>
            <p className="text-[11px] text-amber/60 tracking-widest uppercase max-w-xs">
              Your message is en route through the void
            </p>
            <button
              onClick={reset}
              className="mt-3 px-4 py-1.5 text-[10px] rounded border border-amber/50 text-amber/85 tracking-[0.2em] uppercase hover:border-amber hover:text-amber hover:shadow-glow transition"
            >
              Compose another
            </button>
          </div>
        )}
      </div>

      <ParticleBurst trigger={burstKey} origin={burstOrigin} />
    </div>
  );
}

export default Contact;
