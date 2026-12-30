import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MotionMode } from '@/src/types/shell';

interface DroneCursorProps {
  enabled: boolean;
  motion: MotionMode;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number }>;
}

const _raycaster = new THREE.Raycaster();
const _ndc = new THREE.Vector2();
const _plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.6);
const _targetWorld = new THREE.Vector3(0, 1.2, 1.6);
const _prevPos = new THREE.Vector3(0, 1.2, 1.6);

export function DroneCursor({
  enabled,
  motion,
  pointerNdcRef,
}: DroneCursorProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const bobPhaseRef = useRef(0);
  const { camera, invalidate } = useThree();

  const resources = useMemo(() => {
    const coreGeo = new THREE.OctahedronGeometry(0.11, 1);
    const shroudGeo = new THREE.TorusGeometry(0.19, 0.02, 12, 32);
    const lensGeo = new THREE.SphereGeometry(0.052, 16, 16);
    const finGeo = new THREE.BoxGeometry(0.14, 0.018, 0.075);
    const tailGeo = new THREE.TorusGeometry(0.07, 0.012, 8, 18);

    const chassisMat = new THREE.MeshStandardMaterial({
      color: '#252c35',
      roughness: 0.34,
      metalness: 0.86,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#3a6a8a',
      roughness: 0.56,
      metalness: 0.52,
    });
    const lensMat = new THREE.MeshBasicMaterial({
      color: '#a7e3f2',
      toneMapped: false,
    });

    return {
      coreGeo,
      shroudGeo,
      lensGeo,
      finGeo,
      tailGeo,
      chassisMat,
      trimMat,
      lensMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      resources.coreGeo.dispose();
      resources.shroudGeo.dispose();
      resources.lensGeo.dispose();
      resources.finGeo.dispose();
      resources.tailGeo.dispose();
      resources.chassisMat.dispose();
      resources.trimMat.dispose();
      resources.lensMat.dispose();
    };
  }, [resources]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group || !enabled) return;

    const clampedDelta = Math.min(delta, 0.05);
    bobPhaseRef.current += clampedDelta;

    _ndc.set(pointerNdcRef.current.x, pointerNdcRef.current.y);
    _raycaster.setFromCamera(_ndc, camera);
    _raycaster.ray.intersectPlane(_plane, _targetWorld);

    _targetWorld.x = THREE.MathUtils.clamp(_targetWorld.x, -7.5, 7.5);
    _targetWorld.y = THREE.MathUtils.clamp(_targetWorld.y, -1.2, 4.4);

    _prevPos.copy(group.position);

    if (motion === 'reduced') {
      group.position.set(_targetWorld.x, _targetWorld.y, _targetWorld.z);
    } else {
      const hoverY = Math.sin(bobPhaseRef.current * 2.8) * 0.06;
      group.position.x = THREE.MathUtils.damp(
        group.position.x,
        _targetWorld.x,
        7.5,
        clampedDelta
      );
      group.position.y = THREE.MathUtils.damp(
        group.position.y,
        _targetWorld.y + hoverY,
        7.5,
        clampedDelta
      );
      group.position.z = THREE.MathUtils.damp(
        group.position.z,
        _targetWorld.z,
        7.5,
        clampedDelta
      );

      const vx = group.position.x - _prevPos.x;
      const vy = group.position.y - _prevPos.y;
      group.rotation.z = THREE.MathUtils.damp(
        group.rotation.z,
        THREE.MathUtils.clamp(-vx * 2.6, -0.55, 0.55),
        8,
        clampedDelta
      );
      group.rotation.x = THREE.MathUtils.damp(
        group.rotation.x,
        THREE.MathUtils.clamp(vy * 2.2, -0.45, 0.45),
        8,
        clampedDelta
      );
      group.rotation.y = THREE.MathUtils.damp(
        group.rotation.y,
        pointerNdcRef.current.x * 0.45,
        6,
        clampedDelta
      );

      if (ringRef.current) {
        ringRef.current.rotation.z += clampedDelta * 1.1;
      }

      if (
        Math.abs(group.position.x - _targetWorld.x) > 0.005 ||
        Math.abs(group.position.y - (_targetWorld.y + hoverY)) > 0.005
      ) {
        invalidate();
      }
    }
  });

  if (!enabled) return null;

  return (
    <group ref={groupRef} position={[1.8, 1.4, 1.6]}>
      {/* Primary faceted hull */}
      <mesh
        geometry={resources.coreGeo}
        material={resources.chassisMat}
        castShadow
      />
      {/* Rotating gyroscopic shroud */}
      <mesh
        ref={ringRef}
        geometry={resources.shroudGeo}
        material={resources.trimMat}
        rotation={[Math.PI / 2.2, 0, 0]}
      />
      {/* Forward optic sensor */}
      <mesh
        geometry={resources.lensGeo}
        material={resources.lensMat}
        position={[0, 0, 0.095]}
      />
      {/* Left stabilizer wing */}
      <mesh
        geometry={resources.finGeo}
        material={resources.trimMat}
        position={[-0.17, 0.02, -0.02]}
        rotation={[0, 0.25, 0.22]}
      />
      {/* Right stabilizer wing */}
      <mesh
        geometry={resources.finGeo}
        material={resources.trimMat}
        position={[0.17, 0.02, -0.02]}
        rotation={[0, -0.25, -0.22]}
      />
      {/* Rear thruster ring */}
      <mesh
        geometry={resources.tailGeo}
        material={resources.lensMat}
        position={[0, -0.01, -0.12]}
      />
    </group>
  );
}
