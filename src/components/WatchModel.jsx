import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring, animated } from '@react-spring/three';
import * as THREE from 'three';
import { useApp } from '../context/AppContext';
import { WATCH_COLORS } from '../data/watchData';

// High-quality rounded squircle — many segments for smooth silhouette
function createWatchShape(size = 1, cr = 0.42) {
  const shape = new THREE.Shape();
  const s = size / 2, r = Math.min(cr, s), N = 32;
  const arc = (cx, cy, startAngle) => {
    for (let i = 0; i <= N; i++) {
      const a = startAngle + (Math.PI / 2) * (i / N);
      shape.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a));
    }
  };
  shape.moveTo(s, s - r);
  arc(s - r, s - r, 0);
  arc(-(s - r), s - r, Math.PI / 2);
  arc(-(s - r), -(s - r), Math.PI);
  arc(s - r, -(s - r), 3 * Math.PI / 2);
  shape.closePath();
  return shape;
}

// ========== CASE BODY ==========
function WatchCase({ color, metalness, roughness }) {
  const outer = useMemo(() => createWatchShape(2.0, 0.82), []);
  const inner = useMemo(() => createWatchShape(1.76, 0.72), []);

  // Main body — thick bevel for smooth chamfered edges
  const caseExt = useMemo(() => ({
    depth: 0.18, bevelEnabled: true, bevelThickness: 0.05,
    bevelSize: 0.06, bevelOffset: 0, bevelSegments: 20,
  }), []);

  // Inner recess for screen
  const recessExt = useMemo(() => ({
    depth: 0.008, bevelEnabled: true, bevelThickness: 0.01,
    bevelSize: 0.01, bevelSegments: 8,
  }), []);

  return (
    <group>
      {/* Main case body — brushed aluminum */}
      <mesh castShadow receiveShadow>
        <extrudeGeometry args={[outer, caseExt]} />
        <meshPhysicalMaterial
          color={color} metalness={metalness} roughness={roughness}
          clearcoat={0.6} clearcoatRoughness={0.15}
          envMapIntensity={2.2}
          sheen={0.15} sheenRoughness={0.3} sheenColor="#ffffff"
        />
      </mesh>

      {/* Inner screen recess — dark matte */}
      <mesh position={[0, 0, 0.23]}>
        <extrudeGeometry args={[inner, recessExt]} />
        <meshPhysicalMaterial color="#020204" metalness={0.02} roughness={0.92} />
      </mesh>

      {/* Thin polished bezel ring */}
      <mesh position={[0, 0, 0.24]} rotation={[0, 0, 0]}>
        <torusGeometry args={[0.87, 0.012, 16, 96]} />
        <meshPhysicalMaterial
          color={color} metalness={Math.min(metalness + 0.08, 1)} roughness={0.05}
          clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={3}
        />
      </mesh>
    </group>
  );
}

// ========== GLASS DOME (Sapphire Crystal) ==========
function SapphireCrystal() {
  const inner = useMemo(() => createWatchShape(1.76, 0.72), []);
  const ext = useMemo(() => ({
    depth: 0.015, bevelEnabled: true, bevelThickness: 0.012,
    bevelSize: 0.008, bevelSegments: 12,
  }), []);

  return (
    <mesh position={[0, 0, 0.245]}>
      <extrudeGeometry args={[inner, ext]} />
      <meshPhysicalMaterial
        color="#ffffff"
        metalness={0} roughness={0}
        transparent opacity={0.08}
        transmission={0.95} thickness={0.3} ior={1.77}
        clearcoat={1} clearcoatRoughness={0}
        envMapIntensity={4}
        specularIntensity={1} specularColor="#ffffff"
      />
    </mesh>
  );
}

// ========== SCREEN ==========
function WatchScreen() {
  const ref = useRef();
  useFrame((s) => {
    if (ref.current) ref.current.material.emissiveIntensity = 0.12 + Math.sin(s.clock.elapsedTime * 0.25) * 0.02;
  });

  return (
    <mesh ref={ref} position={[0, 0, 0.24]}>
      <circleGeometry args={[0.82, 96]} />
      <meshPhysicalMaterial
        color="#020208" emissive="#080820" emissiveIntensity={0.12}
        metalness={0} roughness={0.05}
        clearcoat={0.8} clearcoatRoughness={0.01}
        envMapIntensity={1.5}
      />
    </mesh>
  );
}

// ========== WATCH FACE (accurate to reference photo) ==========
function WatchFace() {
  const secRef = useRef();
  useFrame((s) => { if (secRef.current) secRef.current.rotation.z = -s.clock.elapsedTime * 0.5; });

  return (
    <group position={[0, 0, 0.244]}>
      {/* Minute track — 60 tiny marks around edge */}
      {Array.from({ length: 60 }).map((_, i) => {
        const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
        const isMajor = i % 5 === 0;
        const r1 = isMajor ? 0.68 : 0.72;
        const r2 = 0.76;
        return (
          <mesh key={i} position={[(r1 + r2) / 2 * Math.cos(a), (r1 + r2) / 2 * Math.sin(a), 0]}
            rotation={[0, 0, a + Math.PI / 2]}>
            <boxGeometry args={[isMajor ? 0.015 : 0.006, r2 - r1, 0.001]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={isMajor ? 0.9 : 0.25} />
          </mesh>
        );
      })}

      {/* Hour hand */}
      <group rotation={[0, 0, Math.PI * 0.3]}>
        <mesh position={[0, 0.16, 0]}>
          <boxGeometry args={[0.035, 0.32, 0.001]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0.32, 0]}>
          <circleGeometry args={[0.0175, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Minute hand */}
      <group rotation={[0, 0, -Math.PI * 0.15]}>
        <mesh position={[0, 0.23, 0]}>
          <boxGeometry args={[0.024, 0.46, 0.001]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0, 0.46, 0]}>
          <circleGeometry args={[0.012, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>

      {/* Seconds hand — orange */}
      <group ref={secRef}>
        <mesh position={[0, 0.18, 0]}>
          <boxGeometry args={[0.005, 0.6, 0.001]} />
          <meshBasicMaterial color="#FF6B00" />
        </mesh>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[0.005, 0.2, 0.001]} />
          <meshBasicMaterial color="#FF6B00" />
        </mesh>
      </group>

      {/* Center dot */}
      <mesh position={[0, 0, 0.001]}>
        <circleGeometry args={[0.028, 24]} /><meshBasicMaterial color="#fff" />
      </mesh>
      <mesh position={[0, 0, 0.002]}>
        <circleGeometry args={[0.015, 16]} /><meshBasicMaterial color="#FF6B00" />
      </mesh>

      {/* SAT / 28 text simulation */}
      <group position={[0, -0.3, 0]}>
        <mesh><planeGeometry args={[0.1, 0.028]} /><meshBasicMaterial color="#fff" transparent opacity={0.4} /></mesh>
        <mesh position={[0, -0.04, 0]}><planeGeometry args={[0.06, 0.028]} /><meshBasicMaterial color="#fff" transparent opacity={0.6} /></mesh>
      </group>
    </group>
  );
}

// ========== SIDE BUTTONS (pill-shaped, chamfered) ==========
function SideButtons({ color, metalness, roughness }) {
  const btnMat = useMemo(() => ({
    color, metalness: Math.min(metalness + 0.05, 1), roughness: Math.max(roughness - 0.05, 0.05),
    clearcoat: 0.7, clearcoatRoughness: 0.08, envMapIntensity: 2.5,
  }), [color, metalness, roughness]);

  return (
    <group>
      {/* Top button — larger */}
      <group position={[1.03, 0.18, 0.14]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.038, 0.1, 12, 24]} />
          <meshPhysicalMaterial {...btnMat} />
        </mesh>
        {/* Button groove line */}
        <mesh position={[0.04, 0, 0]}>
          <boxGeometry args={[0.002, 0.08, 0.02]} />
          <meshBasicMaterial color="#000" transparent opacity={0.3} />
        </mesh>
      </group>

      {/* Bottom button — smaller */}
      <group position={[1.03, -0.18, 0.14]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.032, 0.07, 12, 24]} />
          <meshPhysicalMaterial {...btnMat} />
        </mesh>
      </group>

      {/* Microphone hole */}
      <mesh position={[1.04, 0, 0.14]}>
        <sphereGeometry args={[0.01, 12, 12]} />
        <meshBasicMaterial color="#0a0a0a" />
      </mesh>

      {/* Speaker grille — left side */}
      {[-0.06, -0.02, 0.02, 0.06].map((y, i) => (
        <group key={i} position={[-1.04, y, 0.14]}>
          <mesh><boxGeometry args={[0.02, 0.025, 0.008]} /><meshBasicMaterial color="#0a0a0a" /></mesh>
        </group>
      ))}
    </group>
  );
}

// ========== BACK SENSORS (BioActive 4th Gen) ==========
function BackSensors() {
  const ledRef = useRef();
  useFrame((s) => {
    if (!ledRef.current) return;
    const t = s.clock.elapsedTime;
    ledRef.current.children.forEach((c, i) => {
      if (c.material?.emissiveIntensity !== undefined) {
        c.material.emissiveIntensity = 0.35 + Math.sin(t * 1.2 + i * 0.7) * 0.2;
      }
    });
  });

  return (
    <group position={[0, 0, -0.02]}>
      {/* Back plate */}
      <mesh>
        <circleGeometry args={[0.9, 64]} />
        <meshPhysicalMaterial color="#1a1a20" metalness={0.7} roughness={0.25}
          clearcoat={0.2} envMapIntensity={1.5} />
      </mesh>

      {/* Outer raised rim with regulatory text */}
      <mesh rotation={[Math.PI, 0, 0]}>
        <torusGeometry args={[0.78, 0.05, 16, 64]} />
        <meshPhysicalMaterial color="#252530" metalness={0.8} roughness={0.2}
          clearcoat={0.3} envMapIntensity={1.8} />
      </mesh>

      {/* Text ring simulation */}
      <mesh rotation={[Math.PI, 0, 0]}>
        <torusGeometry args={[0.68, 0.06, 4, 64]} />
        <meshPhysicalMaterial color="#1e1e25" metalness={0.35} roughness={0.7} />
      </mesh>

      {/* Sensor glass window — recessed */}
      <mesh position={[0, 0, -0.015]}>
        <circleGeometry args={[0.42, 64]} />
        <meshPhysicalMaterial
          color="#080810" metalness={0.15} roughness={0.1}
          clearcoat={1} clearcoatRoughness={0.02}
          envMapIntensity={2}
        />
      </mesh>

      {/* Cross dividers on sensor glass */}
      <mesh position={[0, 0, -0.013]}>
        <boxGeometry args={[0.82, 0.006, 0.001]} />
        <meshPhysicalMaterial color="#2a2a35" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, -0.013]}>
        <boxGeometry args={[0.006, 0.82, 0.001]} />
        <meshPhysicalMaterial color="#2a2a35" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* LED array — in cross pattern like real GW8 */}
      <group ref={ledRef} position={[0, 0, -0.01]}>
        {/* Top-left quadrant: 2 Green LEDs */}
        <mesh position={[-0.14, 0.14, 0]}>
          <circleGeometry args={[0.038, 24]} />
          <meshPhysicalMaterial color="#00bb44" emissive="#00ff55" emissiveIntensity={0.4}
            metalness={0.05} roughness={0.2} clearcoat={0.8} />
        </mesh>
        <mesh position={[-0.05, 0.14, 0]}>
          <circleGeometry args={[0.038, 24]} />
          <meshPhysicalMaterial color="#00bb44" emissive="#00ff55" emissiveIntensity={0.35}
            metalness={0.05} roughness={0.2} clearcoat={0.8} />
        </mesh>
        {/* Top-right: 2 Blue LEDs */}
        <mesh position={[0.05, 0.14, 0]}>
          <circleGeometry args={[0.038, 24]} />
          <meshPhysicalMaterial color="#2255ee" emissive="#3388ff" emissiveIntensity={0.4}
            metalness={0.05} roughness={0.2} clearcoat={0.8} />
        </mesh>
        <mesh position={[0.14, 0.14, 0]}>
          <circleGeometry args={[0.038, 24]} />
          <meshPhysicalMaterial color="#2255ee" emissive="#3388ff" emissiveIntensity={0.35}
            metalness={0.05} roughness={0.2} clearcoat={0.8} />
        </mesh>
        {/* Bottom-left: Red LED */}
        <mesh position={[-0.09, -0.14, 0]}>
          <circleGeometry args={[0.038, 24]} />
          <meshPhysicalMaterial color="#dd2222" emissive="#ff3333" emissiveIntensity={0.4}
            metalness={0.05} roughness={0.2} clearcoat={0.8} />
        </mesh>
        {/* Bottom-right: IR/Green LED */}
        <mesh position={[0.09, -0.14, 0]}>
          <circleGeometry args={[0.038, 24]} />
          <meshPhysicalMaterial color="#88dd88" emissive="#aaffaa" emissiveIntensity={0.3}
            metalness={0.05} roughness={0.2} clearcoat={0.8} />
        </mesh>
      </group>

      {/* BIA titanium electrode pads */}
      {[0, 1, 2, 3].map(i => {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
        return (
          <mesh key={i} position={[Math.cos(a) * 0.55, Math.sin(a) * 0.55, -0.012]}>
            <circleGeometry args={[0.045, 16]} />
            <meshPhysicalMaterial color="#6a6a72" metalness={0.95} roughness={0.08}
              clearcoat={0.5} envMapIntensity={3} />
          </mesh>
        );
      })}
    </group>
  );
}

// ========== BAND (Dynamic Lug) ==========
function WatchBand({ color, yDir }) {
  const bandMat = useMemo(() => ({
    color, metalness: 0.04, roughness: 0.82,
  }), [color]);

  return (
    <group position={[0, yDir * 0.98, 0.14]}>
      {/* Lug — seamless connection */}
      <mesh castShadow>
        <boxGeometry args={[0.85, 0.08, 0.18]} />
        <meshPhysicalMaterial {...bandMat} />
      </mesh>
      {/* Band taper 1 */}
      <mesh position={[0, yDir * 0.28, -0.02]} castShadow>
        <boxGeometry args={[0.76, 0.5, 0.1]} />
        <meshPhysicalMaterial {...bandMat} />
      </mesh>
      {/* Band taper 2 */}
      <mesh position={[0, yDir * 0.72, -0.03]} castShadow>
        <boxGeometry args={[0.7, 0.42, 0.08]} />
        <meshPhysicalMaterial {...bandMat} />
      </mesh>
      {/* Band end */}
      <mesh position={[0, yDir * 1.1, -0.04]} castShadow>
        <boxGeometry args={[0.62, 0.38, 0.06]} />
        <meshPhysicalMaterial {...bandMat} />
      </mesh>

      {/* Strap holes */}
      {yDir > 0 && [0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((dy, i) => (
        <mesh key={i} position={[0, dy + 0.2, 0.05]}>
          <circleGeometry args={[0.022, 12]} />
          <meshBasicMaterial color="#0a0a0a" />
        </mesh>
      ))}
      {/* Buckle */}
      {yDir > 0 && (
        <group position={[0, 1.3, 0.04]}>
          <mesh castShadow>
            <boxGeometry args={[0.42, 0.04, 0.065]} />
            <meshPhysicalMaterial color="#aaa" metalness={0.92} roughness={0.1} envMapIntensity={2.5} />
          </mesh>
          <mesh position={[0, -0.03, 0]} castShadow>
            <boxGeometry args={[0.15, 0.03, 0.055]} />
            <meshPhysicalMaterial color="#999" metalness={0.9} roughness={0.12} />
          </mesh>
        </group>
      )}
    </group>
  );
}

// ========== FULL ASSEMBLY ==========
export default function WatchModel() {
  const { selectedColor, viewMode } = useApp();
  const cc = WATCH_COLORS.find(c => c.id === selectedColor) || WATCH_COLORS[0];
  const { scale } = useSpring({ scale: viewMode === 'explore' ? 1 : 0.85, config: { tension: 120, friction: 14 } });

  return (
    <animated.group scale={scale} rotation={[-Math.PI / 2, 0, 0]}>
      <WatchCase color={cc.bodyColor} metalness={cc.metalness} roughness={cc.roughness} />
      <SapphireCrystal />
      <WatchScreen />
      <WatchFace />
      <SideButtons color={cc.bezelColor} metalness={cc.metalness} roughness={cc.roughness} />
      <BackSensors />
      {viewMode === 'explore' && (
        <>
          <WatchBand color={cc.bandColor} yDir={1} />
          <WatchBand color={cc.bandColor} yDir={-1} />
        </>
      )}
    </animated.group>
  );
}
