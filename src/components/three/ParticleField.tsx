import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MotionMode, QualityTier } from '@/src/types/shell';

interface ParticleFieldProps {
  quality: QualityTier;
  motion: MotionMode;
  scrollProgressRef: React.MutableRefObject<number>;
}

interface ParticleSeed {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  phase: number;
  driftAmp: number;
  isCyan: boolean;
}

const MAX_PARTICLES = 420;
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _steelColor = new THREE.Color('#3a6a8a');
const _cyanColor = new THREE.Color('#a7e3f2');

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function ParticleField({
  quality,
  motion,
  scrollProgressRef,
}: ParticleFieldProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const clockRef = useRef(0);
  const { invalidate } = useThree();

  const count = quality === 'high' ? MAX_PARTICLES : Math.floor(MAX_PARTICLES / 2);

  const { geometry, material, seeds } = useMemo(() => {
    const geo = new THREE.OctahedronGeometry(0.055, 0);
    const mat = new THREE.MeshBasicMaterial({
      color: '#ffffff',
      transparent: true,
      opacity: 0.78,
      toneMapped: false,
      depthWrite: false,
    });

    const list: ParticleSeed[] = [];
    for (let i = 0; i < MAX_PARTICLES; i += 1) {
      const r1 = seededRandom(i * 3 + 1);
      const r2 = seededRandom(i * 3 + 2);
      const r3 = seededRandom(i * 3 + 3);
      const r4 = seededRandom(i * 3 + 4);
      const r5 = seededRandom(i * 3 + 5);

      const angle = r1 * Math.PI * 2;
      const radius = 3.2 + r2 * 22;
      const height = -1.2 + r3 * 13;

      list.push({
        x: Math.cos(angle) * radius,
        y: height,
        z: Math.sin(angle) * radius - 4.5,
        scale: 0.55 + r4 * 1.45,
        speed: 0.18 + r5 * 0.42,
        phase: r1 * Math.PI * 2,
        driftAmp: 0.16 + r3 * 0.34,
        isCyan: i % 4 === 0,
      });
    }

    return { geometry: geo, material: mat, seeds: list };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < count; i += 1) {
      const p = seeds[i];
      _dummy.position.set(p.x, p.y, p.z);
      _dummy.scale.setScalar(p.scale);
      _dummy.rotation.set(p.phase, p.phase * 0.5, 0);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);

      _color.copy(p.isCyan ? _cyanColor : _steelColor);
      if (p.isCyan) {
        _color.multiplyScalar(1.35);
      } else {
        _color.multiplyScalar(0.95);
      }
      mesh.setColorAt(i, _color);
    }

    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [count, seeds, invalidate]);

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    if (!mesh) return;

    if (motion === 'reduced') return;

    const clampedDelta = Math.min(delta, 0.05);
    clockRef.current += clampedDelta;
    const t = clockRef.current;
    const scrollLift = scrollProgressRef.current * 2.2;

    for (let i = 0; i < count; i += 1) {
      const p = seeds[i];
      const y = p.y + Math.sin(t * p.speed + p.phase) * p.driftAmp + scrollLift * 0.25;
      const x = p.x + Math.cos(t * p.speed * 0.6 + p.phase) * p.driftAmp * 0.45;
      _dummy.position.set(x, y, p.z);
      _dummy.scale.setScalar(
        p.scale * (0.88 + 0.12 * Math.sin(t * 1.4 + p.phase))
      );
      _dummy.rotation.set(t * 0.25 + p.phase, t * 0.18 + p.phase * 0.7, 0);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
    invalidate();
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, MAX_PARTICLES]}
      frustumCulled={false}
      renderOrder={1}
    />
  );
}
