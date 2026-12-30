import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MotionMode } from '@/src/types/shell';

interface CircuitGridProps {
  visible: boolean;
  motion: MotionMode;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollProgressRef: React.MutableRefObject<number>;
}

const VERTEX_SHADER = `
  varying vec2 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPosition.xz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform vec2 uOffset;
  uniform vec3 uBaseColor;
  uniform vec3 uAccentColor;
  uniform vec3 uBgColor;
  uniform float uMotion;
  varying vec2 vWorldPos;

  float gridLine(vec2 coord, float scale, float width) {
    vec2 g = abs(fract(coord / scale - 0.5) - 0.5) / (fwidth(coord / scale) + 0.0001);
    float line = min(g.x, g.y);
    return 1.0 - min(line / width, 1.0);
  }

  void main() {
    vec2 p = vWorldPos + uOffset;

    float minor = gridLine(p, 1.0, 1.15);
    float major = gridLine(p, 4.0, 1.65);

    // Subtle circuit node intersections at major grid crossings.
    vec2 cell = fract(p / 4.0 - 0.5) - 0.5;
    float nodeDist = length(cell * 4.0);
    float node = 1.0 - smoothstep(0.06, 0.14, nodeDist);

    // Traveling circuit trace pulse across the floor.
    float distFromOrigin = length(vWorldPos);
    float scanWave = 0.0;
    if (uMotion > 0.5) {
      float wavePos = mod(uTime * 3.2, 34.0);
      scanWave = exp(-pow((distFromOrigin - wavePos) * 0.48, 2.0)) * 0.72;
    }

    float fade = 1.0 - smoothstep(8.0, 34.0, distFromOrigin);
    vec3 color = mix(uBgColor, uBaseColor, minor * 0.24 * fade);
    color = mix(color, uBaseColor * 1.18, major * 0.52 * fade);
    color += uAccentColor * (node * 0.42 + scanWave * (major * 0.7 + minor * 0.25)) * fade;

    float alpha = clamp((minor * 0.2 + major * 0.52 + node * 0.35 + scanWave * 0.18) * fade, 0.0, 0.9);
    gl_FragColor = vec4(color, alpha);
  }
`;

export function CircuitGrid({
  visible,
  motion,
  pointerNdcRef,
  scrollProgressRef,
}: CircuitGridProps) {
  const { invalidate } = useThree();
  const offsetXRef = useRef(0);
  const offsetZRef = useRef(0);
  const timeRef = useRef(0);

  const { geometry, material } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(78, 78, 1, 1);
    geo.rotateX(-Math.PI / 2);

    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOffset: { value: new THREE.Vector2(0, 0) },
        uBaseColor: { value: new THREE.Color('#3a6a8a') },
        uAccentColor: { value: new THREE.Color('#a7e3f2') },
        uBgColor: { value: new THREE.Color('#1b1f24') },
        uMotion: { value: 1 },
      },
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });

    return { geometry: geo, material: mat };
  }, []);

  useEffect(() => {
    material.uniforms.uMotion.value = motion === 'full' ? 1 : 0;
    invalidate();
  }, [motion, material, invalidate]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (!visible) return;
    if (motion === 'reduced') return;

    const clampedDelta = Math.min(delta, 0.05);
    timeRef.current += clampedDelta;

    const targetX = pointerNdcRef.current.x * 0.85;
    const targetZ =
      pointerNdcRef.current.y * 0.55 - scrollProgressRef.current * 4.5;

    offsetXRef.current = THREE.MathUtils.damp(
      offsetXRef.current,
      targetX,
      3.5,
      clampedDelta
    );
    offsetZRef.current = THREE.MathUtils.damp(
      offsetZRef.current,
      targetZ,
      3.5,
      clampedDelta
    );

    material.uniforms.uTime.value = timeRef.current;
    material.uniforms.uOffset.value.set(offsetXRef.current, offsetZRef.current);
    invalidate();
  });

  if (!visible) return null;

  return (
    <mesh
      geometry={geometry}
      material={material}
      position={[0, -2.02, -2]}
      renderOrder={0}
    />
  );
}
