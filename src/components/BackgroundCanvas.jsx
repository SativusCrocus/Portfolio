import { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber';
import { Stars, Sparkles, shaderMaterial } from '@react-three/drei';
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

      vec3 violet = vec3(0.427, 0.157, 0.851);
      vec3 amber  = vec3(0.961, 0.620, 0.043);
      vec3 base = mix(violet * 0.35, amber * 0.95, smoothstep(0.4, 0.8, n));
      vec3 color = base * n * 1.25 * falloff;

      // Alpha = nebula density * falloff, capped
      float a = clamp(n * 0.18 * falloff, 0.0, 0.35);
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
      <Nebula mouseRef={mouseRef} />
      <StarField mouseRef={mouseRef} />
      <Sparkles
        count={LOW_POWER ? 60 : 120}
        size={1.1}
        speed={0.3}
        color="#F59E0B"
        scale={[28, 16, 14]}
        opacity={0.85}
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
