import { useRef, useEffect } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { Environment, Float, OrbitControls, ContactShadows, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { useApp } from '../context/AppContext';
import WatchModel from './WatchModel';
import ExplodedView from './ExplodedView';
import HotspotMarkers from './HotspotMarkers';

function animateCamera(camera, controls, tp, tl, dur = 1400) {
  const sp = camera.position.clone(), st = controls.target.clone();
  const ep = new THREE.Vector3(...tp), el = new THREE.Vector3(...tl);
  const t0 = Date.now();
  const step = () => {
    const p = Math.min((Date.now() - t0) / dur, 1);
    const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
    camera.position.lerpVectors(sp, ep, e);
    controls.target.lerpVectors(st, el, e);
    controls.update();
    if (p < 1) requestAnimationFrame(step);
  };
  step();
}

export default function Scene() {
  const ref = useRef();
  const { viewMode, activeHotspot, cameraTarget } = useApp();
  const { camera } = useThree();

  useEffect(() => {
    if (cameraTarget && ref.current) animateCamera(camera, ref.current, cameraTarget.position, cameraTarget.lookAt);
  }, [cameraTarget, camera]);

  useEffect(() => {
    if (!ref.current) return;
    if (viewMode === 'exploded') animateCamera(camera, ref.current, [8, 3, 10], [0, 0, 0], 1200);
    else animateCamera(camera, ref.current, [0, 1.2, 4.5], [0, 0, 0], 1200);
  }, [viewMode]);

  return (
    <>
      {/* Studio HDRI — best for metallic surfaces */}
      <Environment preset="studio" environmentIntensity={1.2} background={false} />

      {/* Key — warm white, main light source */}
      <directionalLight position={[5, 10, 7]} intensity={2.2} color="#fff5e8" castShadow
        shadow-mapSize={[2048, 2048]} shadow-camera-far={50}
        shadow-camera-left={-6} shadow-camera-right={6}
        shadow-camera-top={6} shadow-camera-bottom={-6} />

      {/* Fill — blue, Samsung-style studio look */}
      <directionalLight position={[-6, 5, -4]} intensity={0.8} color="#90b8ff" />

      {/* Rim — edge definition */}
      <directionalLight position={[0, -4, -8]} intensity={0.5} color="#3060c0" />

      {/* Top spot — focused pool of light on watch face */}
      <spotLight position={[0, 8, 4]} angle={0.25} penumbra={0.8}
        intensity={1.5} color="#ffffff" castShadow />

      {/* Ambient base */}
      <ambientLight intensity={0.08} color="#080818" />

      {/* Accent point lights for colorful reflections on aluminum */}
      <pointLight position={[3.5, 0, 2]} intensity={0.18} color="#00C3FF" distance={12} decay={2} />
      <pointLight position={[-3.5, 0, 2]} intensity={0.12} color="#4169E1" distance={12} decay={2} />
      <pointLight position={[0, 4, 0]} intensity={0.06} color="#ffffff" distance={8} decay={2} />

      {viewMode === 'explore' ? (
        <Float speed={0.8} rotationIntensity={0.12} floatIntensity={0.25} floatingRange={[-0.04, 0.04]}>
          <AutoRotate enabled={!activeHotspot}>
            <group scale={0.82}>
              <WatchModel />
              <HotspotMarkers />
            </group>
          </AutoRotate>
        </Float>
      ) : (
        <group scale={0.72}>
          <ExplodedView />
        </group>
      )}

      <ContactShadows position={[0, -2.1, 0]} opacity={0.22} scale={16} blur={4} far={5} color="#000018" />
      <Sparkles count={25} scale={16} size={0.6} speed={0.1} opacity={0.04} color="#00C3FF" />

      <OrbitControls ref={ref} enableDamping dampingFactor={0.035}
        enablePan={true} minDistance={2.5} maxDistance={18}
        minPolarAngle={Math.PI / 6} maxPolarAngle={Math.PI / 1.4} makeDefault />
    </>
  );
}

function AutoRotate({ children, enabled }) {
  const ref = useRef();
  useFrame((_, d) => { if (ref.current && enabled) ref.current.rotation.y += d * 0.07; });
  return <group ref={ref}>{children}</group>;
}
