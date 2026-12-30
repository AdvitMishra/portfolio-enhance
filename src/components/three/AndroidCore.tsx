import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MotionMode } from '@/src/types/shell';

interface AndroidCoreProps {
  motion: MotionMode;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number }>;
}

export function AndroidCore({
  motion,
  scrollProgressRef,
  pointerNdcRef,
}: AndroidCoreProps) {
  const rootRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreSphereRef = useRef<THREE.Mesh>(null);
  const headRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);
  const { invalidate } = useThree();

  const resources = useMemo(() => {
    const chestShape = new THREE.Shape();
    chestShape.moveTo(-0.78, 0.45);
    chestShape.lineTo(0.78, 0.45);
    chestShape.lineTo(0.56, -0.78);
    chestShape.lineTo(-0.56, -0.78);
    chestShape.closePath();

    const hole = new THREE.Path();
    hole.absarc(0, -0.06, 0.34, 0, Math.PI * 2, true);
    chestShape.holes.push(hole);

    const chestGeo = new THREE.ExtrudeGeometry(chestShape, {
      depth: 0.24,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.045,
      bevelSegments: 3,
      curveSegments: 24,
    });
    chestGeo.center();

    const shoulderGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.62, 16);
    shoulderGeo.rotateZ(Math.PI / 2);

    const spineGeo = new THREE.CylinderGeometry(0.09, 0.14, 1.35, 16);
    const ribGeo = new THREE.TorusGeometry(0.68, 0.032, 10, 28, Math.PI * 1.15);

    const outerRingGeo = new THREE.TorusGeometry(0.42, 0.024, 14, 48);
    const innerRingGeo = new THREE.TorusGeometry(0.28, 0.018, 12, 36);
    const coreGeo = new THREE.IcosahedronGeometry(0.16, 1);

    const headGeo = new THREE.CylinderGeometry(0.26, 0.2, 0.44, 8);
    const visorGeo = new THREE.BoxGeometry(0.38, 0.055, 0.12);
    const haloGeo = new THREE.TorusGeometry(0.48, 0.012, 8, 48);
    const pedestalGeo = new THREE.CylinderGeometry(1.1, 1.38, 0.18, 32);
    const pedestalRingGeo = new THREE.TorusGeometry(1.16, 0.016, 8, 48);

    const armorMat = new THREE.MeshStandardMaterial({
      color: '#252c36',
      roughness: 0.36,
      metalness: 0.84,
    });
    const steelMat = new THREE.MeshStandardMaterial({
      color: '#3a6a8a',
      roughness: 0.62,
      metalness: 0.38,
    });
    const darkJointMat = new THREE.MeshStandardMaterial({
      color: '#14181e',
      roughness: 0.72,
      metalness: 0.24,
    });
    const cyanEnergyMat = new THREE.MeshBasicMaterial({
      color: '#a7e3f2',
      toneMapped: false,
    });

    return {
      chestGeo,
      shoulderGeo,
      spineGeo,
      ribGeo,
      outerRingGeo,
      innerRingGeo,
      coreGeo,
      headGeo,
      visorGeo,
      haloGeo,
      pedestalGeo,
      pedestalRingGeo,
      armorMat,
      steelMat,
      darkJointMat,
      cyanEnergyMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      resources.chestGeo.dispose();
      resources.shoulderGeo.dispose();
      resources.spineGeo.dispose();
      resources.ribGeo.dispose();
      resources.outerRingGeo.dispose();
      resources.innerRingGeo.dispose();
      resources.coreGeo.dispose();
      resources.headGeo.dispose();
      resources.visorGeo.dispose();
      resources.haloGeo.dispose();
      resources.pedestalGeo.dispose();
      resources.pedestalRingGeo.dispose();
      resources.armorMat.dispose();
      resources.steelMat.dispose();
      resources.darkJointMat.dispose();
      resources.cyanEnergyMat.dispose();
    };
  }, [resources]);

  useFrame((_, delta) => {
    const root = rootRef.current;
    if (!root) return;

    const p = scrollProgressRef.current;
    const clampedDelta = Math.min(delta, 0.05);

    if (motion === 'reduced') {
      root.rotation.y = THREE.MathUtils.lerp(-0.28, 0.62, p);
      root.position.y = 0.05;
      return;
    }

    timeRef.current += clampedDelta;
    const t = timeRef.current;

    const targetRotY =
      THREE.MathUtils.lerp(-0.32, 0.68, p) + pointerNdcRef.current.x * 0.16;
    const targetRotX = -0.05 + pointerNdcRef.current.y * 0.06;

    root.rotation.y = THREE.MathUtils.damp(
      root.rotation.y,
      targetRotY,
      4.5,
      clampedDelta
    );
    root.rotation.x = THREE.MathUtils.damp(
      root.rotation.x,
      targetRotX,
      4.5,
      clampedDelta
    );
    root.position.y = Math.sin(t * 0.9) * 0.055;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += clampedDelta * (0.45 + p * 0.9);
      outerRingRef.current.rotation.x = Math.sin(t * 0.55) * 0.18;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.y -= clampedDelta * (0.95 + p * 1.1);
      innerRingRef.current.rotation.x += clampedDelta * 0.35;
    }
    if (coreSphereRef.current) {
      const pulse = 1 + Math.sin(t * 2.2) * 0.06 + p * 0.22;
      coreSphereRef.current.scale.setScalar(pulse);
      coreSphereRef.current.rotation.y += clampedDelta * 0.5;
    }
    if (headRef.current) {
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        pointerNdcRef.current.x * 0.26,
        5,
        clampedDelta
      );
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        -pointerNdcRef.current.y * 0.12,
        5,
        clampedDelta
      );
    }

    invalidate();
  });

  return (
    <group position={[1.45, -1.91, -1.2]}>
      {/* Grounded assembly pedestal sitting flush on circuit grid at y = -2.0 */}
      <mesh
        geometry={resources.pedestalGeo}
        material={resources.darkJointMat}
        position={[0, 0, 0]}
        receiveShadow
      />
      <mesh
        geometry={resources.pedestalRingGeo}
        material={resources.cyanEnergyMat}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0.095, 0]}
      />

      {/* Articulated unfinished android core sculpture */}
      <group ref={rootRef} position={[0, 2.05, 0]}>
        {/* Primary beveled chest chassis */}
        <mesh
          geometry={resources.chestGeo}
          material={resources.armorMat}
          castShadow
          receiveShadow
        />

        {/* Exposed spine column */}
        <mesh
          geometry={resources.spineGeo}
          material={resources.darkJointMat}
          position={[0, -0.58, -0.18]}
          castShadow
        />

        {/* Asymmetric shoulder mounts (unfinished feel) */}
        <mesh
          geometry={resources.shoulderGeo}
          material={resources.steelMat}
          position={[-0.95, 0.34, 0]}
          castShadow
        />
        <mesh
          geometry={resources.shoulderGeo}
          material={resources.armorMat}
          position={[0.88, 0.34, -0.02]}
          scale={[0.72, 0.88, 0.88]}
          castShadow
        />

        {/* Thoracic ribs curving beneath chassis */}
        <mesh
          geometry={resources.ribGeo}
          material={resources.steelMat}
          position={[0, -0.78, -0.04]}
          rotation={[Math.PI / 2, 0, Math.PI * 0.92]}
          scale={[0.84, 0.62, 1]}
        />
        <mesh
          geometry={resources.ribGeo}
          material={resources.steelMat}
          position={[0, -1.04, -0.06]}
          rotation={[Math.PI / 2, 0, Math.PI * 0.92]}
          scale={[0.7, 0.52, 1]}
        />

        {/* Restored Ice Cyan gyroscopic core */}
        <group position={[0, -0.04, 0.06]}>
          <mesh
            ref={outerRingRef}
            geometry={resources.outerRingGeo}
            material={resources.steelMat}
          />
          <mesh
            ref={innerRingRef}
            geometry={resources.innerRingGeo}
            material={resources.cyanEnergyMat}
          />
          <mesh
            ref={coreSphereRef}
            geometry={resources.coreGeo}
            material={resources.cyanEnergyMat}
          />
        </group>

        {/* Unfinished head unit with Ice Cyan optic slit */}
        <group ref={headRef} position={[0, 1.02, 0.02]}>
          <mesh
            geometry={resources.headGeo}
            material={resources.armorMat}
            castShadow
          />
          <mesh
            geometry={resources.visorGeo}
            material={resources.cyanEnergyMat}
            position={[0, 0.04, 0.19]}
          />
          <mesh
            geometry={resources.haloGeo}
            material={resources.steelMat}
            rotation={[Math.PI / 2.6, 0.18, 0]}
            position={[0, 0.28, -0.05]}
          />
        </group>
      </group>
    </group>
  );
}
