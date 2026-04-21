import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import gsap from 'gsap';
import { useAudioStore } from '../stores/useAudioStore';
import { initAmbient, fadeInAmbient } from '../audio/index.js';

function Ring({ radius, thickness, pulseSpeed, pulseOffset, meshRef }) {
  const geometry = useMemo(
    () => new THREE.RingGeometry(radius, radius + thickness, 160, 1),
    [radius, thickness]
  );

  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    mesh.material.emissiveIntensity =
      2.4 + 0.55 * Math.sin(t * pulseSpeed + pulseOffset);
  });

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshStandardMaterial
        color="#000000"
        emissive="#A78BFA"
        emissiveIntensity={2.4}
        transparent
        opacity={0.92}
        toneMapped={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

function Scene({ ringRefs }) {
  return (
    <>
      <ambientLight intensity={0.15} />
      <Ring
        radius={1.15}
        thickness={0.035}
        pulseSpeed={1.4}
        pulseOffset={0}
        meshRef={ringRefs[0]}
      />
      <Ring
        radius={1.85}
        thickness={0.05}
        pulseSpeed={1.0}
        pulseOffset={1.6}
        meshRef={ringRefs[1]}
      />
      <Ring
        radius={2.65}
        thickness={0.065}
        pulseSpeed={0.75}
        pulseOffset={3.1}
        meshRef={ringRefs[2]}
      />
      <EffectComposer multisampling={4}>
        <Bloom
          intensity={1.7}
          luminanceThreshold={0.1}
          luminanceSmoothing={0.9}
          radius={0.85}
          mipmapBlur
        />
      </EffectComposer>
    </>
  );
}

export function Welcome() {
  const isBooted = useAudioStore((s) => s.isBooted);
  const setBooted = useAudioStore((s) => s.setBooted);
  const playSound = useAudioStore((s) => s.playSound);

  const overlayRef = useRef(null);
  const centerRef = useRef(null);
  const initialsRef = useRef(null);

  const ringRefs = [useRef(null), useRef(null), useRef(null)];

  const [dismissing, setDismissing] = useState(false);

  const handleEnter = useCallback(() => {
    if (dismissing) return;
    setDismissing(true);

    playSound('boot');
    initAmbient();
    fadeInAmbient(3000);

    const tl = gsap.timeline({
      defaults: { ease: 'power2.in' },
      onComplete: () => setBooted(true),
    });

    ringRefs.forEach((r, i) => {
      const mesh = r.current;
      if (!mesh) return;
      tl.to(
        mesh.scale,
        { x: 3, y: 3, z: 3, duration: 1.0 + i * 0.15, ease: 'power3.in' },
        0
      );
      tl.to(
        mesh.material,
        { opacity: 0, duration: 0.95, ease: 'power2.in' },
        0.15
      );
    });

    if (initialsRef.current) {
      tl.to(
        initialsRef.current,
        { scale: 1.18, opacity: 0, duration: 0.7 },
        0.1
      );
    }

    if (centerRef.current) {
      tl.to(
        centerRef.current,
        { y: -12, opacity: 0, duration: 0.55 },
        0.25
      );
    }

    if (overlayRef.current) {
      tl.to(
        overlayRef.current,
        { opacity: 0, duration: 0.55 },
        0.85
      );
    }
  }, [dismissing, playSound, ringRefs, setBooted]);

  useEffect(() => {
    if (isBooted) return;
    const onKey = (e) => {
      if (e.repeat) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (
        e.key === 'Enter' ||
        e.key === ' ' ||
        e.code === 'Space' ||
        e.key === 'Escape'
      ) {
        e.preventDefault();
        handleEnter();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isBooted, handleEnter]);

  if (isBooted) return null;

  return (
    <div
      ref={overlayRef}
      role="button"
      aria-label="Enter SativusCrocus OS"
      tabIndex={0}
      onClick={handleEnter}
      className="fixed inset-0 z-[100] overflow-hidden no-select cursor-pointer"
      style={{
        background:
          'radial-gradient(ellipse 80% 60% at 30% 10%, rgba(139,92,246,0.45) 0%, transparent 55%), radial-gradient(ellipse 65% 55% at 85% 30%, rgba(76,29,149,0.55) 0%, transparent 60%), radial-gradient(ellipse 60% 50% at 50% 105%, rgba(236,72,153,0.30) 0%, transparent 60%), linear-gradient(135deg, #0B0620 0%, #1A0A4A 50%, #2A0F63 100%)',
      }}
    >
      <Canvas
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6.5], fov: 50 }}
        className="absolute inset-0"
        style={{ pointerEvents: 'none' }}
      >
        <Scene ringRefs={ringRefs} />
      </Canvas>

      <div
        ref={centerRef}
        className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 text-center px-6"
      >
        <div
          ref={initialsRef}
          className="relative w-[92px] h-[92px] rounded-full flex items-center justify-center glass-strong glass-sheen glow-amber"
          style={{
            boxShadow:
              '0 0 0 1px rgba(196,181,253,0.60), 0 0 20px rgba(167,139,250,0.50), 0 0 50px rgba(139,92,246,0.30)',
          }}
        >
          <span className="font-heading text-3xl font-bold text-amber text-glow tracking-[0.15em] leading-none pl-1">
            SC
          </span>
        </div>

        <div className="flex flex-col items-center gap-2">
          <h1 className="font-heading text-[clamp(1.75rem,5vw,3rem)] font-semibold tracking-[0.14em] text-amber text-glow uppercase">
            SativusCrocus
          </h1>
          <p className="text-[10px] text-amber/60 tracking-[0.45em] uppercase font-mono">
            Deep&nbsp;Space · Developer&nbsp;OS
          </p>
        </div>

        <div className="mt-4 flex items-center gap-3 text-[10px] tracking-[0.5em] uppercase font-mono text-amber/80 animate-blink">
          <span>—&nbsp;enter&nbsp;—</span>
        </div>
      </div>
    </div>
  );
}

export default Welcome;
