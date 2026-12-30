import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export interface RippleEvent {
  id: number;
  x: number;
  y: number;
  z: number;
}

interface RipplePulsesProps {
  rippleQueueRef: React.MutableRefObject<RippleEvent[]>;
  rippleVersion: number;
}

interface ActiveRipple {
  active: boolean;
  age: number;
  duration: number;
  x: number;
  y: number;
  z: number;
}

const POOL_SIZE = 4;

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  uniform float uProgress;
  uniform vec3 uColor;
  varying vec2 vUv;

  void main() {
    vec2 c = vUv * 2.0 - 1.0;
    float r = length(c);
    float ringCenter = 0.2 + uProgress * 0.72;
    float thickness = mix(0.08, 0.025, uProgress);
    float ring = 1.0 - smoothstep(0.0, thickness, abs(r - ringCenter));
    float innerRing = 1.0 - smoothstep(0.0, thickness * 0.7, abs(r - ringCenter * 0.68));
    float alpha = (ring + innerRing * 0.35) * (1.0 - uProgress) * 0.92;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(uColor * 1.4, alpha);
  }
`;

export function RipplePulses({
  rippleQueueRef,
  rippleVersion,
}: RipplePulsesProps) {
  const { invalidate } = useThree();
  const meshRefs = useRef<(THREE.Mesh | null)[]>([null, null, null, null]);
  const poolRef = useRef<ActiveRipple[]>(
    Array.from({ length: POOL_SIZE }, () => ({
      active: false,
      age: 0,
      duration: 1.05,
      x: 0,
      y: -1.96,
      z: 0,
    }))
  );
  const nextSlotRef = useRef(0);

  const { geometry, materials } = useMemo(() => {
    const geo = new THREE.PlaneGeometry(1, 1);
    geo.rotateX(-Math.PI / 2);

    const mats = Array.from({ length: POOL_SIZE }, () => {
      return new THREE.ShaderMaterial({
        uniforms: {
          uProgress: { value: 1 },
          uColor: { value: new THREE.Color('#a7e3f2') },
        },
        vertexShader: VERTEX_SHADER,
        fragmentShader: FRAGMENT_SHADER,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        blending: THREE.AdditiveBlending,
      });
    });

    return { geometry: geo, materials: mats };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      materials.forEach((m) => m.dispose());
    };
  }, [geometry, materials]);

  useEffect(() => {
    const queue = rippleQueueRef.current;
    if (queue.length === 0) return;

    while (queue.length > 0) {
      const evt = queue.shift();
      if (!evt) break;
      const idx = nextSlotRef.current % POOL_SIZE;
      nextSlotRef.current += 1;
      const slot = poolRef.current[idx];
      slot.active = true;
      slot.age = 0;
      slot.duration = 1.05;
      slot.x = evt.x;
      slot.y = evt.y;
      slot.z = evt.z;

      const mesh = meshRefs.current[idx];
      if (mesh) {
        mesh.visible = true;
        mesh.position.set(evt.x, evt.y, evt.z);
        mesh.scale.setScalar(1.2);
      }
      materials[idx].uniforms.uProgress.value = 0;
    }

    invalidate();
  }, [rippleVersion, rippleQueueRef, materials, invalidate]);

  useFrame((_, delta) => {
    let anyActive = false;
    const clampedDelta = Math.min(delta, 0.05);

    for (let i = 0; i < POOL_SIZE; i += 1) {
      const slot = poolRef.current[i];
      const mesh = meshRefs.current[i];
      if (!slot.active || !mesh) continue;

      slot.age += clampedDelta;
      const progress = Math.min(slot.age / slot.duration, 1);

      if (progress >= 1) {
        slot.active = false;
        mesh.visible = false;
        materials[i].uniforms.uProgress.value = 1;
      } else {
        anyActive = true;
        const eased = 1 - Math.pow(1 - progress, 2.2);
        mesh.scale.setScalar(1.2 + eased * 11.5);
        materials[i].uniforms.uProgress.value = progress;
      }
    }

    if (anyActive) {
      invalidate();
    }
  });

  return (
    <group>
      {materials.map((mat, index) => (
        <mesh
          key={index}
          ref={(el) => {
            meshRefs.current[index] = el;
          }}
          geometry={geometry}
          material={mat}
          visible={false}
          renderOrder={3}
        />
      ))}
    </group>
  );
}
