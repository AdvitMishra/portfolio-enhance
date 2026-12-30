import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { MotionMode, QualityTier } from '@/src/types/shell';
import { detectWebGLCapabilities } from '@/src/utils/webgl';
import { SceneEnvironment } from './SceneEnvironment';
import { ParticleField } from './ParticleField';
import { CircuitGrid } from './CircuitGrid';
import { RippleEvent, RipplePulses } from './RipplePulses';
import { DroneCursor } from './DroneCursor';
import { AndroidCore } from './AndroidCore';

interface BackgroundCanvasProps {
  quality: QualityTier;
  motion: MotionMode;
  gridVisible: boolean;
  droneEnabled: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  resetSignal: number;
  onQualityChange: (tier: QualityTier) => void;
  onCanvasPulse: () => void;
}

const _camTargetPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0.55, 0.25, -1.2);
const _resetDefaultPos = new THREE.Vector3(0, 1.35, 7.6);

interface CameraRigProps {
  motion: MotionMode;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number }>;
  resetSignal: number;
}

function CameraRig({
  motion,
  scrollProgressRef,
  pointerNdcRef,
  resetSignal,
}: CameraRigProps) {
  const { camera, invalidate, size } = useThree();
  const lastResetRef = useRef(resetSignal);
  const resettingRef = useRef(false);
  const lastScrollRef = useRef(-1);

  useEffect(() => {
    if (resetSignal !== lastResetRef.current) {
      lastResetRef.current = resetSignal;
      resettingRef.current = true;
      if (motion === 'reduced') {
        camera.position.copy(_resetDefaultPos);
        _currentLookAt.set(0.55, 0.25, -1.2);
        camera.lookAt(_currentLookAt);
        resettingRef.current = false;
      }
      invalidate();
    }
  }, [resetSignal, motion, camera, invalidate]);

  useEffect(() => {
    const isNarrow = size.width < 768;
    const baseZ = isNarrow ? 9.4 : 7.6;
    _resetDefaultPos.set(isNarrow ? 0.25 : 0, isNarrow ? 1.55 : 1.35, baseZ);
    invalidate();
  }, [size.width, invalidate]);

  useFrame((_, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    const p = scrollProgressRef.current;
    const isNarrow = size.width < 768;

    const baseX = isNarrow ? 0.35 : 0;
    const baseZ = isNarrow ? 9.4 : 7.6;

    // Gentle scroll-linked arc across the scene.
    const scrollX = resettingRef.current
      ? _resetDefaultPos.x
      : baseX + Math.sin(p * Math.PI * 1.15) * (isNarrow ? 0.9 : 1.75);
    const scrollY = resettingRef.current
      ? _resetDefaultPos.y
      : (isNarrow ? 1.55 : 1.35) + Math.sin(p * Math.PI) * 0.55 - p * 0.4;
    const scrollZ = resettingRef.current
      ? _resetDefaultPos.z
      : baseZ - p * 1.6;

    const parallaxX =
      motion === 'full' && !resettingRef.current ? pointerNdcRef.current.x * 0.42 : 0;
    const parallaxY =
      motion === 'full' && !resettingRef.current ? pointerNdcRef.current.y * 0.24 : 0;

    _camTargetPos.set(scrollX + parallaxX, scrollY + parallaxY, scrollZ);
    _camLookAt.set(
      (isNarrow ? 0.2 : 0.72) - p * 0.42,
      0.22 + p * 0.14,
      -1.2
    );

    if (motion === 'reduced') {
      if (Math.abs(p - lastScrollRef.current) > 0.0005 || resettingRef.current) {
        camera.position.copy(_camTargetPos);
        _currentLookAt.copy(_camLookAt);
        camera.lookAt(_currentLookAt);
        lastScrollRef.current = p;
        resettingRef.current = false;
      }
      return;
    }

    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      _camTargetPos.x,
      3.8,
      clampedDelta
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      _camTargetPos.y,
      3.8,
      clampedDelta
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      _camTargetPos.z,
      3.8,
      clampedDelta
    );

    _currentLookAt.x = THREE.MathUtils.damp(
      _currentLookAt.x,
      _camLookAt.x,
      4.2,
      clampedDelta
    );
    _currentLookAt.y = THREE.MathUtils.damp(
      _currentLookAt.y,
      _camLookAt.y,
      4.2,
      clampedDelta
    );
    _currentLookAt.z = THREE.MathUtils.damp(
      _currentLookAt.z,
      _camLookAt.z,
      4.2,
      clampedDelta
    );

    camera.lookAt(_currentLookAt);

    const dist = camera.position.distanceTo(_camTargetPos);
    if (resettingRef.current && dist < 0.02) {
      resettingRef.current = false;
    }
    if (dist > 0.005 || Math.abs(p - lastScrollRef.current) > 0.0005) {
      lastScrollRef.current = p;
      invalidate();
    }
  });

  return null;
}

interface CanvasSceneContentProps {
  quality: QualityTier;
  motion: MotionMode;
  gridVisible: boolean;
  droneEnabled: boolean;
  isSoftwareGl: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
  pointerNdcRef: React.MutableRefObject<{ x: number; y: number }>;
  rippleQueueRef: React.MutableRefObject<RippleEvent[]>;
  rippleVersion: number;
  resetSignal: number;
  onQualityChange: (tier: QualityTier) => void;
  onEmitRipple: (x: number, y: number, z: number) => void;
}

function CanvasSceneContent({
  quality,
  motion,
  gridVisible,
  droneEnabled,
  isSoftwareGl,
  scrollProgressRef,
  pointerNdcRef,
  rippleQueueRef,
  rippleVersion,
  resetSignal,
  onQualityChange,
  onEmitRipple,
}: CanvasSceneContentProps) {
  const { invalidate } = useThree();
  const hitPlaneGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(120, 120);
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      hitPlaneGeo.dispose();
    };
  }, [hitPlaneGeo]);

  useEffect(() => {
    invalidate();
  }, [quality, motion, gridVisible, droneEnabled, resetSignal, invalidate]);

  useEffect(() => {
    const onScroll = () => invalidate();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [invalidate]);

  const handleFloorPointerDown = useCallback(
    (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      const pt = e.point;
      onEmitRipple(
        THREE.MathUtils.clamp(pt.x, -16, 16),
        -1.95,
        THREE.MathUtils.clamp(pt.z, -18, 12)
      );
    },
    [onEmitRipple]
  );

  return (
    <PerformanceMonitor
      flipflops={3}
      onDecline={() => onQualityChange('low')}
      onIncline={() => onQualityChange('high')}
    >
      <SceneEnvironment quality={quality} isSoftwareGl={isSoftwareGl} />
      <CameraRig
        motion={motion}
        scrollProgressRef={scrollProgressRef}
        pointerNdcRef={pointerNdcRef}
        resetSignal={resetSignal}
      />
      <ParticleField
        quality={quality}
        motion={motion}
        scrollProgressRef={scrollProgressRef}
      />
      <CircuitGrid
        visible={gridVisible}
        motion={motion}
        pointerNdcRef={pointerNdcRef}
        scrollProgressRef={scrollProgressRef}
      />
      <AndroidCore
        motion={motion}
        scrollProgressRef={scrollProgressRef}
        pointerNdcRef={pointerNdcRef}
      />
      <RipplePulses
        rippleQueueRef={rippleQueueRef}
        rippleVersion={rippleVersion}
      />
      <DroneCursor
        enabled={droneEnabled}
        motion={motion}
        pointerNdcRef={pointerNdcRef}
      />

      {/* Transparent floor plane for empty-canvas click/tap ripples */}
      <mesh
        geometry={hitPlaneGeo}
        position={[0, -2.0, -2]}
        onPointerDown={handleFloorPointerDown}
      >
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {quality === 'high' && !isSoftwareGl && (
        <EffectComposer multisampling={0}>
          <Bloom
            mipmapBlur
            luminanceThreshold={1.0}
            intensity={0.45}
            radius={0.62}
          />
        </EffectComposer>
      )}
    </PerformanceMonitor>
  );
}

class CanvasErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticFallback({ gridVisible }: { gridVisible: boolean }) {
  return (
    <div
      className={`h-full w-full ${gridVisible ? 'fallback-grid' : 'reduced-motion-grid bg-[#1b1f24]'}`}
      role="img"
      aria-label="Ambient grid backdrop for Unfinished portfolio"
    />
  );
}

export function BackgroundCanvas({
  quality,
  motion,
  gridVisible,
  droneEnabled,
  scrollProgressRef,
  resetSignal,
  onQualityChange,
  onCanvasPulse,
}: BackgroundCanvasProps) {
  const caps = useMemo(() => detectWebGLCapabilities(), []);
  const [contextLost, setContextLost] = useState(false);
  const [rippleVersion, setRippleVersion] = useState(0);
  const pointerNdcRef = useRef({ x: 0, y: 0 });
  const rippleQueueRef = useRef<RippleEvent[]>([]);
  const nextRippleIdRef = useRef(1);

  const emitRipple = useCallback(
    (x: number, y: number, z: number) => {
      rippleQueueRef.current.push({
        id: nextRippleIdRef.current++,
        x,
        y,
        z,
      });
      setRippleVersion((v) => v + 1);
      onCanvasPulse();
    },
    [onCanvasPulse]
  );

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (window.innerWidth === 0 || window.innerHeight === 0) return;
      pointerNdcRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdcRef.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, []);

  if (!caps.supported || contextLost) {
    return (
      <div className="sticky top-0 h-[100dvh] w-full">
        <StaticFallback gridVisible={gridVisible} />
      </div>
    );
  }

  return (
    <div className="sticky top-0 h-[100dvh] w-full">
      <CanvasErrorBoundary fallback={<StaticFallback gridVisible={gridVisible} />}>
        <Canvas
          frameloop="demand"
          dpr={caps.isSoftwareGl ? 1 : [1, 2]}
          shadows={!caps.isSoftwareGl}
          camera={{ position: [0, 1.35, 7.6], fov: 42, near: 0.1, far: 120 }}
          gl={{
            antialias: !caps.isSoftwareGl,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onPointerMissed={(e) => {
            if (e.type !== 'pointerdown') return;
            const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
            emitRipple(nx * 5.2, -1.95, -1.6);
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const onLost = (event: Event) => {
              event.preventDefault();
              setContextLost(true);
            };
            const onRestored = () => {
              setContextLost(false);
            };
            canvas.addEventListener('webglcontextlost', onLost, false);
            canvas.addEventListener('webglcontextrestored', onRestored, false);
          }}
        >
          <CanvasSceneContent
            quality={quality}
            motion={motion}
            gridVisible={gridVisible}
            droneEnabled={droneEnabled}
            isSoftwareGl={caps.isSoftwareGl}
            scrollProgressRef={scrollProgressRef}
            pointerNdcRef={pointerNdcRef}
            rippleQueueRef={rippleQueueRef}
            rippleVersion={rippleVersion}
            resetSignal={resetSignal}
            onQualityChange={onQualityChange}
            onEmitRipple={emitRipple}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
}
