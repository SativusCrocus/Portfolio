import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber';
import { Stars, Sparkles, shaderMaterial, Float } from '@react-three/drei';
import {
  EffectComposer,
  Bloom,
  ChromaticAberration,
  Noise,
  Vignette,
  SMAA,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { useAudioStore } from '../stores/useAudioStore';

const LOW_POWER =
  typeof navigator !== 'undefined' && (navigator.hardwareConcurrency ?? 8) < 4;

const NebulaMaterial = shaderMaterial(
  {
    u_time: 0,
    u_mouse: new THREE.Vector2(0.5, 0.5),
    u_resolution: new THREE.Vector2(1, 1),
  },
  /* vertex */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  /* fragment */ `
    precision highp float;
    varying vec2 vUv;
    uniform float u_time;
    uniform vec2 u_mouse;
    uniform vec2 u_resolution;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      float a = hash(i);
      float b = hash(i + vec2(1.0, 0.0));
      float c = hash(i + vec2(0.0, 1.0));
      float d = hash(i + vec2(1.0, 1.0));
      return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float amp = 0.55;
      mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
      for (int i = 0; i < 5; i++) {
        v += amp * noise(p);
        p = rot * p * 2.02;
        amp *= 0.5;
      }
      return v;
    }

    void main() {
      vec2 uv = vUv;
      float aspect = u_resolution.x / max(u_resolution.y, 1.0);
      vec2 q = vec2(uv.x * aspect, uv.y) * 2.8;

      // Subtle reactive offset toward the cursor
      vec2 mouseOff = (u_mouse - 0.5) * 0.35;
      q += mouseOff;

      // Slow drift
      q += vec2(u_time * 0.025, u_time * 0.015);

      // Domain warp — fbm of fbm for nebula feel
      vec2 warp = vec2(
        fbm(q + vec2(0.0, u_time * 0.05)),
        fbm(q + vec2(5.2, u_time * 0.04))
      );
      float n = fbm(q + warp * 1.8);

      // Radial falloff so edges fade (vignette-friendly)
      vec2 centered = uv - 0.5;
      centered.x *= aspect;
      float r = length(centered);
      float falloff = 1.0 - smoothstep(0.2, 0.9, r);

      // Cursor-reactive bright spot — silk brightness
      vec2 mpos = u_mouse;
      mpos.x *= aspect;
      vec2 uvA = uv;
      uvA.x *= aspect;
      float d = length(uvA - mpos);
      float cursorGlow = smoothstep(0.35, 0.0, d) * 0.35;

      // Aurora band sweeping across, driven by time
      float band = sin(uv.y * 3.5 + u_time * 0.12 + n * 1.4) * 0.5 + 0.5;
      band = smoothstep(0.55, 1.0, band) * 0.6;

      vec3 violet = vec3(0.427, 0.157, 0.851);
      vec3 amber  = vec3(0.961, 0.620, 0.043);
      vec3 silk   = vec3(0.988, 0.827, 0.263); // amber-glow highlight
      vec3 base = mix(violet * 0.35, amber * 0.95, smoothstep(0.4, 0.8, n));
      base += silk * cursorGlow;
      base += amber * band * 0.35;
      vec3 color = base * n * 1.3 * falloff;

      // Alpha = nebula density * falloff, capped higher for richer presence
      float a = clamp(n * 0.22 * falloff + cursorGlow * 0.15 + band * 0.1, 0.0, 0.5);
      gl_FragColor = vec4(color, a);
    }
  `
);
extend({ NebulaMaterial });

function Nebula({ mouseRef }) {
  const matRef = useRef(null);
  const { size } = useThree();

  useEffect(() => {
    if (matRef.current) {
      matRef.current.uniforms.u_resolution.value.set(size.width, size.height);
    }
  }, [size.width, size.height]);

  useFrame((state) => {
    const m = matRef.current;
    if (!m) return;
    m.uniforms.u_time.value = state.clock.elapsedTime;
    m.uniforms.u_mouse.value.lerp(mouseRef.current, 0.06);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-10} position={[0, 0, -50]}>
      <planeGeometry args={[2, 2]} />
      <nebulaMaterial
        ref={matRef}
        transparent
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

function StarField({ mouseRef }) {
  const groupRef = useRef(null);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    g.rotation.y += 0.00008;
    const m = mouseRef.current;
    const targetX = (m.x - 0.5) * 0.015;
    const targetY = (m.y - 0.5) * 0.01;
    g.position.x += (targetX - g.position.x) * Math.min(1, delta * 4);
    g.position.y += (targetY - g.position.y) * Math.min(1, delta * 4);
  });

  return (
    <group ref={groupRef}>
      <Stars
        radius={150}
        depth={60}
        count={LOW_POWER ? 2400 : 6000}
        factor={3.5}
        saturation={0.3}
        fade
        speed={0.25}
      />
    </group>
  );
}

function GodRayBeacon() {
  return (
    <mesh position={[0, 4.5, -20]}>
      <sphereGeometry args={[0.35, 24, 24]} />
      <meshBasicMaterial color="#F59E0B" toneMapped={false} />
    </mesh>
  );
}

function OrbitalRing({ radius, tilt, speed, color, opacity = 0.55 }) {
  const ref = useRef(null);
  const geometry = useMemo(
    () => new THREE.TorusGeometry(radius, 0.02, 16, 200),
    [radius]
  );
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref.current) ref.current.rotation.z = t * speed;
  });
  return (
    <mesh ref={ref} rotation={tilt} geometry={geometry}>
      <meshStandardMaterial
        color="#000"
        emissive={color}
        emissiveIntensity={2.4}
        transparent
        opacity={opacity}
        toneMapped={false}
      />
    </mesh>
  );
}

function DesktopHero({ mouseRef }) {
  const groupRef = useRef(null);
  const coreRef = useRef(null);
  const shellRef = useRef(null);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    g.rotation.y = t * 0.12;
    g.rotation.x = Math.sin(t * 0.15) * 0.18;

    // Mouse parallax
    const m = mouseRef.current;
    const targetX = (m.x - 0.5) * 0.9;
    const targetY = (m.y - 0.5) * 0.6;
    g.position.x += (targetX - g.position.x) * Math.min(1, delta * 2.4);
    g.position.y += (targetY - g.position.y) * Math.min(1, delta * 2.4);

    if (coreRef.current) {
      const pulse = 1 + Math.sin(t * 1.6) * 0.04;
      coreRef.current.scale.setScalar(pulse);
      coreRef.current.material.emissiveIntensity = 3.2 + Math.sin(t * 1.3) * 0.5;
    }
    if (shellRef.current) {
      shellRef.current.rotation.x = -t * 0.07;
      shellRef.current.rotation.y = t * 0.09;
    }
  });

  return (
    <group ref={groupRef} position={[0, -0.2, -2.5]}>
      <Float speed={0.6} rotationIntensity={0.3} floatIntensity={0.6}>
        {/* Core nucleus */}
        <mesh ref={coreRef}>
          <sphereGeometry args={[0.48, 48, 48]} />
          <meshStandardMaterial
            color="#0A0A15"
            emissive="#FCD34D"
            emissiveIntensity={3.2}
            roughness={0.2}
            metalness={0.4}
            toneMapped={false}
          />
        </mesh>

        {/* Orbital rings — three interlocking tori */}
        <OrbitalRing radius={1.05} tilt={[Math.PI / 2.2, 0, 0]} speed={0.35} color="#F59E0B" opacity={0.7} />
        <OrbitalRing radius={1.45} tilt={[Math.PI / 2.7, Math.PI / 3, 0]} speed={-0.25} color="#FCD34D" opacity={0.55} />
        <OrbitalRing radius={1.85} tilt={[Math.PI / 3.3, -Math.PI / 3, 0]} speed={0.18} color="#F59E0B" opacity={0.4} />

        {/* Outer wireframe icosahedron */}
        <mesh ref={shellRef}>
          <icosahedronGeometry args={[2.6, 1]} />
          <meshBasicMaterial color="#F59E0B" wireframe transparent opacity={0.14} toneMapped={false} />
        </mesh>

        {/* Inner secondary shell */}
        <mesh rotation={[Math.PI / 5, Math.PI / 4, 0]}>
          <octahedronGeometry args={[0.9, 0]} />
          <meshBasicMaterial color="#FCD34D" wireframe transparent opacity={0.22} toneMapped={false} />
        </mesh>

        {/* Point-light glow on core */}
        <pointLight color="#F59E0B" intensity={1.8} distance={6} decay={2} />
      </Float>
    </group>
  );
}

function MouseTracker({ mouseRef }) {
  const setPan = useAudioStore((s) => s.setPan);
  useEffect(() => {
    const onMove = (e) => {
      mouseRef.current.x = e.clientX / window.innerWidth;
      mouseRef.current.y = 1 - e.clientY / window.innerHeight;
      setPan((e.clientX / window.innerWidth) * 2 - 1);
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [mouseRef, setPan]);
  return null;
}

function Scene({ mouseRef }) {
  return (
    <>
      <color attach="background" args={['#05050A']} />
      <ambientLight intensity={0.18} />
      <Nebula mouseRef={mouseRef} />
      <StarField mouseRef={mouseRef} />
      <DesktopHero mouseRef={mouseRef} />
      <Sparkles
        count={LOW_POWER ? 60 : 140}
        size={1.25}
        speed={0.32}
        color="#F59E0B"
        scale={[28, 16, 14]}
        opacity={0.9}
      />
      <GodRayBeacon />
      {!LOW_POWER && (
        <EffectComposer multisampling={4}>
          <SMAA />
          <Bloom
            intensity={1.6}
            luminanceThreshold={0.2}
            luminanceSmoothing={0.9}
            radius={0.7}
            mipmapBlur
          />
          <ChromaticAberration
            blendFunction={BlendFunction.NORMAL}
            offset={[0.0008, 0.0008]}
            radialModulation={false}
            modulationOffset={0}
          />
          <Noise opacity={0.04} blendFunction={BlendFunction.OVERLAY} />
          <Vignette darkness={0.6} offset={0.4} />
        </EffectComposer>
      )}
      {LOW_POWER && (
        <EffectComposer multisampling={0}>
          <SMAA />
          <Vignette darkness={0.55} offset={0.5} />
        </EffectComposer>
      )}
    </>
  );
}

export function BackgroundCanvas() {
  const mouseRef = useRef(new THREE.Vector2(0.5, 0.5));

  const glProps = useMemo(
    () => ({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
    }),
    []
  );

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0"
      style={{ zIndex: 0, pointerEvents: 'none' }}
    >
      <MouseTracker mouseRef={mouseRef} />
      <Canvas
        gl={glProps}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 8], fov: 55, near: 0.1, far: 200 }}
      >
        <Scene mouseRef={mouseRef} />
      </Canvas>
    </div>
  );
}

export default BackgroundCanvas;
