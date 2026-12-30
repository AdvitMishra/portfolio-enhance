import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { QualityTier } from '@/src/types/shell';

interface SceneEnvironmentProps {
  quality: QualityTier;
  isSoftwareGl: boolean;
}

export function SceneEnvironment({
  quality,
  isSoftwareGl,
}: SceneEnvironmentProps) {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmremGenerator = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [gl, scene]);

  const shadowMapSize = quality === 'high' && !isSoftwareGl ? 1024 : 512;

  return (
    <>
      <color attach="background" args={['#1b1f24']} />
      <fogExp2 attach="fog" args={['#1b1f24', 0.042]} />

      <hemisphereLight args={['#a7e3f2', '#14181c', 0.62]} />

      <directionalLight
        position={[6, 9, 7]}
        intensity={1.75}
        color="#f1f5f9"
        castShadow={!isSoftwareGl}
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-near={1}
        shadow-camera-far={28}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />

      <directionalLight
        position={[-7, 3, -5]}
        intensity={1.05}
        color="#3a6a8a"
      />

      <pointLight
        position={[0, 1.4, 2.2]}
        intensity={4.2}
        distance={14}
        decay={2}
        color="#a7e3f2"
      />
    </>
  );
}
