import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useSpring, animated } from '@react-spring/three';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useApp } from '../context/AppContext';
import { EXPLODED_PARTS } from '../data/watchData';

function createShape(size, cr) {
  const shape = new THREE.Shape();
  const s = size / 2, r = Math.min(cr, s), N = 24;
  const arc = (cx, cy, sa) => { for (let i = 0; i <= N; i++) { const a = sa + (Math.PI / 2) * (i / N); shape.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } };
  shape.moveTo(s, s - r); arc(s - r, s - r, 0); arc(-(s - r), s - r, Math.PI / 2); arc(-(s - r), -(s - r), Math.PI); arc(s - r, -(s - r), 3 * Math.PI / 2);
  shape.closePath(); return shape;
}

/* ===== Realistic green FR-4 PCB with copper heat spreader ===== */
function PCBBoard({ width, height, depth = 0.04, hasHeatSpreader = false }) {
  const shape = useMemo(() => createShape(width, width * 0.2), [width]);
  const ext = useMemo(() => ({ depth, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 4 }), [depth]);

  const traces = useMemo(() => {
    const t = []; const seed = width * 1000;
    for (let i = 0; i < 50; i++) {
      const s = Math.sin(seed + i * 7.3) * 0.5 + 0.5;
      const c = Math.cos(seed + i * 11.1) * 0.5 + 0.5;
      const horiz = i % 2 === 0;
      t.push({
        x: (s - 0.5) * width * 0.75, y: (c - 0.5) * height * 0.75,
        w: horiz ? 0.03 + s * 0.08 : 0.002, h: horiz ? 0.002 : 0.03 + c * 0.08,
      });
    }
    return t;
  }, [width, height]);

  return (
    <group>
      {/* FR-4 substrate — darker green matching real PCB */}
      <mesh castShadow receiveShadow>
        <extrudeGeometry args={[shape, ext]} />
        <meshPhysicalMaterial color="#0d5e2d" metalness={0.12} roughness={0.65}
          clearcoat={0.2} clearcoatRoughness={0.4} envMapIntensity={0.7} />
      </mesh>
      {/* Solder mask sheen layer */}
      <mesh position={[0, 0, depth + 0.0005]}>
        <planeGeometry args={[width * 0.85, height * 0.85]} />
        <meshPhysicalMaterial color="#0a6e30" metalness={0.05} roughness={0.4}
          transparent opacity={0.15} clearcoat={0.3} />
      </mesh>
      {/* Large copper/gold heat spreader — visible on reference photos */}
      {hasHeatSpreader && (
        <group position={[0.05, -0.02, depth + 0.002]}>
          <mesh>
            <planeGeometry args={[width * 0.55, height * 0.52]} />
            <meshPhysicalMaterial color="#c4a442" metalness={0.82} roughness={0.18}
              clearcoat={0.2} envMapIntensity={2.2} />
          </mesh>
          {/* Dark die window in center */}
          <mesh position={[0, 0.02, 0.001]}>
            <planeGeometry args={[width * 0.38, height * 0.35]} />
            <meshPhysicalMaterial color="#080810" metalness={0.3} roughness={0.15}
              clearcoat={0.5} envMapIntensity={1} />
          </mesh>
          {/* Clip notch at top */}
          <mesh position={[0, height * 0.27, 0.001]}>
            <boxGeometry args={[0.04, 0.025, 0.003]} />
            <meshPhysicalMaterial color="#b0383a" metalness={0.4} roughness={0.3} />
          </mesh>
        </group>
      )}
      {/* Copper traces */}
      {traces.map((t, i) => (
        <mesh key={i} position={[t.x, t.y, depth + 0.001]}>
          <boxGeometry args={[t.w, t.h, 0.0008]} />
          <meshPhysicalMaterial color="#b8960b" metalness={0.88} roughness={0.15}
            transparent opacity={0.5} envMapIntensity={1.8} />
        </mesh>
      ))}
      {/* SMD components — varied sizes and colors */}
      {Array.from({ length: 28 }).map((_, i) => {
        const s = Math.sin(i * 13.7 + width * 100) * 0.5 + 0.5;
        const c = Math.cos(i * 17.3 + width * 100) * 0.5 + 0.5;
        const type = i % 5;
        const sz = type === 0 ? [0.025, 0.012, 0.008] : type === 1 ? [0.015, 0.008, 0.006] : type === 2 ? [0.01, 0.01, 0.005] : type === 3 ? [0.018, 0.01, 0.007] : [0.008, 0.006, 0.004];
        const col = type === 0 ? '#1a1a1a' : type === 1 ? '#8B6914' : type === 2 ? '#2a2a2e' : type === 3 ? '#444' : '#1e1e22';
        return (
          <mesh key={i} position={[(s - 0.5) * width * 0.65, (c - 0.5) * height * 0.65, depth + sz[2] / 2 + 0.001]}>
            <boxGeometry args={sz} />
            <meshPhysicalMaterial color={col} metalness={type === 1 ? 0.7 : 0.25} roughness={0.4} />
          </mesh>
        );
      })}
      {/* Edge connector pads — gold plated */}
      {[-1, 1].map(side => (
        <group key={side} position={[side * width * 0.42, 0, depth + 0.001]}>
          {Array.from({ length: 6 }).map((_, i) => (
            <mesh key={i} position={[0, (i - 2.5) * 0.03, 0]}>
              <boxGeometry args={[0.02, 0.015, 0.001]} />
              <meshPhysicalMaterial color="#d4aa30" metalness={0.92} roughness={0.08} envMapIntensity={2.5} />
            </mesh>
          ))}
        </group>
      ))}
      {/* Vias */}
      {Array.from({ length: 22 }).map((_, i) => {
        const s = Math.sin(i * 9.1 + width * 50) * 0.5 + 0.5;
        const c = Math.cos(i * 7.7 + width * 50) * 0.5 + 0.5;
        return (
          <mesh key={i} position={[(s - 0.5) * width * 0.7, (c - 0.5) * height * 0.7, depth + 0.001]}>
            <circleGeometry args={[0.003, 8]} />
            <meshPhysicalMaterial color="#c9a96e" metalness={0.9} roughness={0.1} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ===== BGA Chip Package ===== */
function ChipBGA({ size, position = [0, 0, 0], label }) {
  const padsPerSide = Math.max(4, Math.floor(size * 25));
  return (
    <group position={position}>
      {/* Molded epoxy body */}
      <mesh>
        <boxGeometry args={[size, size, 0.015]} />
        <meshPhysicalMaterial color="#0a0a0e" metalness={0.65} roughness={0.12}
          clearcoat={0.4} clearcoatRoughness={0.05} envMapIntensity={2} />
      </mesh>
      {/* Die exposure / marking */}
      <mesh position={[0, 0, 0.0081]}>
        <boxGeometry args={[size * 0.55, size * 0.55, 0.001]} />
        <meshBasicMaterial color="#151518" />
      </mesh>
      {/* Pin-1 indicator */}
      <mesh position={[-size * 0.4, size * 0.4, 0.0082]}>
        <circleGeometry args={[0.008, 8]} />
        <meshBasicMaterial color="#333" />
      </mesh>
      {/* BGA solder balls underneath */}
      {Array.from({ length: padsPerSide * padsPerSide }).map((_, i) => {
        const row = Math.floor(i / padsPerSide);
        const col = i % padsPerSide;
        const x = (col / (padsPerSide - 1) - 0.5) * size * 0.8;
        const y = (row / (padsPerSide - 1) - 0.5) * size * 0.8;
        return (
          <mesh key={i} position={[x, y, -0.009]}>
            <sphereGeometry args={[0.004, 6, 6]} />
            <meshPhysicalMaterial color="#c0c0c0" metalness={0.95} roughness={0.05} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ===== Li-Ion Pouch Battery Cell (EB-BL330ABY 435mAh) ===== */
function BatteryCell() {
  const shape = useMemo(() => createShape(1.15, 0.22), []);
  const ext = useMemo(() => ({ depth: 0.07, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 8 }), []);
  return (
    <group>
      {/* Pouch body — brushed silver aluminum laminate */}
      <mesh castShadow>
        <extrudeGeometry args={[shape, ext]} />
        <meshPhysicalMaterial color="#9a9aa2" metalness={0.55} roughness={0.35}
          clearcoat={0.15} envMapIntensity={1.2} sheen={0.1} sheenColor="#c0c0d0" />
      </mesh>
      {/* White label sticker area */}
      <mesh position={[0, 0.02, 0.076]}>
        <planeGeometry args={[0.82, 0.52]} />
        <meshPhysicalMaterial color="#f0efe8" metalness={0} roughness={0.9} clearcoat={0.05} />
      </mesh>
      {/* Label text lines simulation */}
      {[0.18, 0.12, 0.06, 0, -0.06, -0.12, -0.18].map((y, i) => (
        <mesh key={i} position={[i < 3 ? -0.05 : 0.02, y + 0.02, 0.0765]}>
          <planeGeometry args={[i === 0 ? 0.55 : i < 4 ? 0.45 : 0.35, 0.012]} />
          <meshBasicMaterial color={i === 0 ? '#222' : '#666'} transparent opacity={i === 0 ? 0.6 : 0.35} />
        </mesh>
      ))}
      {/* QR/barcode block */}
      <mesh position={[-0.22, -0.14, 0.0766]}>
        <planeGeometry args={[0.1, 0.1]} />
        <meshBasicMaterial color="#111" transparent opacity={0.4} />
      </mesh>
      {/* Date stamp */}
      <mesh position={[0.15, -0.2, 0.0766]}>
        <planeGeometry args={[0.18, 0.025]} />
        <meshBasicMaterial color="#333" transparent opacity={0.3} />
      </mesh>
      {/* Gold flex tab connector — top right */}
      <group position={[0.52, 0.18, 0.035]}>
        <mesh castShadow>
          <boxGeometry args={[0.12, 0.06, 0.01]} />
          <meshPhysicalMaterial color="#cc9b30" metalness={0.88} roughness={0.12} envMapIntensity={2.5} />
        </mesh>
        {/* Contact pins */}
        {[-0.03, -0.01, 0.01, 0.03].map((x, i) => (
          <mesh key={i} position={[x, 0, 0.006]}>
            <boxGeometry args={[0.008, 0.04, 0.002]} />
            <meshPhysicalMaterial color="#e8c860" metalness={0.95} roughness={0.05} />
          </mesh>
        ))}
      </group>
      {/* Second flex connector — bottom */}
      <mesh position={[0, -0.56, 0.035]} castShadow>
        <boxGeometry args={[0.22, 0.04, 0.008]} />
        <meshPhysicalMaterial color="#cc9b30" metalness={0.85} roughness={0.15} envMapIntensity={2} />
      </mesh>
      {/* Protection circuit (green mini PCB) */}
      <mesh position={[-0.38, -0.22, 0.072]}>
        <boxGeometry args={[0.12, 0.06, 0.01]} />
        <meshPhysicalMaterial color="#0a5c2a" metalness={0.15} roughness={0.55} clearcoat={0.1} />
      </mesh>
      {/* Screw holes at corners */}
      {[[0.48, 0.42], [-0.48, 0.42], [0.48, -0.42], [-0.48, -0.42]].map(([x, y], i) => (
        <mesh key={i} position={[x, y, 0.076]}>
          <circleGeometry args={[0.02, 12]} />
          <meshPhysicalMaterial color="#8a7a40" metalness={0.9} roughness={0.1} envMapIntensity={2} />
        </mesh>
      ))}
    </group>
  );
}

/* ===== Individual exploded part ===== */
function ExplodedPart({ part, isExploded, isSelected, onSelect }) {
  const meshRef = useRef();
  const g = useMemo(() => {
    const map = {
      'crystal':         { s: 1.85, r: 0.76, d: 0.02 },
      'display':         { s: 1.76, r: 0.72, d: 0.025 },
      'touch-digitizer': { s: 1.74, r: 0.7,  d: 0.008 },
      'aod-engine':      { s: 0.75, r: 0.22, d: 0.01 },
      'bezel':           { s: 2.0,  r: 0.82, d: 0.18 },
      'mainboard':       { s: 1.55, r: 0.55, d: 0.04 },
      'rf-module':       { s: 1.35, r: 0.48, d: 0.02 },
      'battery':         { s: 1.3,  r: 0.45, d: 0.06 },
      'thermal':         { s: 1.65, r: 0.6,  d: 0.004 },
      'sensors-module':  { s: 1.1,  r: 0.42, d: 0.028 },
      'back-case':       { s: 1.9,  r: 0.78, d: 0.05 },
    };
    return map[part.id] || { s: 1.5, r: 0.5, d: 0.04 };
  }, [part.id]);

  const shape = useMemo(() => createShape(g.s, g.r), [g.s, g.r]);
  const ext = useMemo(() => ({
    depth: g.d, bevelEnabled: true, bevelThickness: Math.min(g.d * 0.3, 0.02),
    bevelSize: Math.min(g.d * 0.3, 0.02), bevelSegments: 8,
  }), [g.d]);

  const { posY } = useSpring({
    posY: isExploded ? part.explodedY : part.normalY,
    config: { tension: 38, friction: 26, mass: 2.2 },
  });

  useFrame(() => {
    if (meshRef.current) {
      const target = isSelected ? 0.12 + Math.sin(Date.now() * 0.003) * 0.05 : 0;
      meshRef.current.material.emissiveIntensity += (target - meshRef.current.material.emissiveIntensity) * 0.1;
    }
  });

  const isPCB = part.id === 'mainboard' || part.id === 'rf-module' || part.id === 'aod-engine';
  const isCrystal = part.id === 'crystal';
  const isThermal = part.id === 'thermal';
  const isBattery = part.id === 'battery';

  return (
    <animated.group position-y={posY}>
      {/* Custom render for battery */}
      {isBattery ? (
        <group
          onClick={(e) => { e.stopPropagation(); onSelect(part.id); }}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = 'default'; }}
        >
          <BatteryCell />
        </group>
      ) : isPCB ? (
        /* PCB parts — green board with components */
        <group
          onClick={(e) => { e.stopPropagation(); onSelect(part.id); }}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = 'default'; }}
        >
          <PCBBoard width={g.s * 0.85} height={g.s * 0.85} depth={g.d} hasHeatSpreader={part.id === 'mainboard'} />
          {part.id === 'mainboard' && (
            <>
              <ChipBGA size={0.3} position={[0, 0.05, g.d + 0.008]} />
              <ChipBGA size={0.14} position={[0.38, 0.2, g.d + 0.008]} />
              <ChipBGA size={0.11} position={[-0.3, -0.2, g.d + 0.008]} />
              <ChipBGA size={0.09} position={[0.25, -0.28, g.d + 0.008]} />
              {/* ePoP stacked RAM */}
              <mesh position={[0, 0.05, g.d + 0.02]}>
                <boxGeometry args={[0.22, 0.22, 0.008]} />
                <meshPhysicalMaterial color="#0e0e15" metalness={0.7} roughness={0.15}
                  clearcoat={0.3} envMapIntensity={2} />
              </mesh>
            </>
          )}
          {part.id === 'rf-module' && (
            <>
              {/* NFC coil */}
              <mesh position={[0, 0, g.d + 0.003]}>
                <torusGeometry args={[0.35, 0.004, 4, 48]} />
                <meshPhysicalMaterial color="#b8860b" metalness={0.9} roughness={0.1} />
              </mesh>
              <mesh position={[0, 0, g.d + 0.003]}>
                <torusGeometry args={[0.32, 0.004, 4, 48]} />
                <meshPhysicalMaterial color="#b8860b" metalness={0.9} roughness={0.1} transparent opacity={0.7} />
              </mesh>
              <ChipBGA size={0.12} position={[-0.1, -0.08, g.d + 0.008]} />
            </>
          )}
          {part.id === 'aod-engine' && (
            <ChipBGA size={0.16} position={[0, 0, g.d + 0.008]} />
          )}
        </group>
      ) : (
        /* Per-part realistic rendering */
        <group
          onClick={(e) => { e.stopPropagation(); onSelect(part.id); }}
          onPointerOver={(e) => { e.stopPropagation(); document.body.style.cursor = 'pointer'; }}
          onPointerOut={() => { document.body.style.cursor = 'default'; }}
        >
          {/* Base shape */}
          <mesh ref={meshRef} castShadow receiveShadow>
            <extrudeGeometry args={[shape, ext]} />
            <meshPhysicalMaterial
              color={part.id === 'crystal' ? '#e8f0ff' : part.id === 'display' ? '#0a0a12' : part.id === 'touch-digitizer' ? '#1a2a1a' : part.id === 'bezel' ? '#B8B8B8' : part.id === 'thermal' ? '#8a5a2a' : part.id === 'back-case' ? '#28282e' : part.color}
              metalness={part.id === 'bezel' ? 0.9 : part.id === 'back-case' ? 0.3 : part.id === 'thermal' ? 0.82 : part.id === 'crystal' ? 0 : 0.15}
              roughness={part.id === 'bezel' ? 0.15 : part.id === 'back-case' ? 0.7 : part.id === 'thermal' ? 0.2 : part.id === 'crystal' ? 0 : 0.4}
              transparent={part.id === 'crystal' || part.id === 'touch-digitizer'}
              opacity={part.id === 'crystal' ? 0.08 : part.id === 'touch-digitizer' ? 0.5 : 1}
              transmission={part.id === 'crystal' ? 0.92 : 0}
              ior={part.id === 'crystal' ? 1.77 : 1.5}
              clearcoat={part.id === 'crystal' ? 1 : part.id === 'bezel' ? 0.7 : part.id === 'thermal' ? 0.4 : 0.1}
              clearcoatRoughness={part.id === 'crystal' ? 0 : 0.15}
              envMapIntensity={part.id === 'crystal' ? 5 : part.id === 'bezel' ? 2.8 : part.id === 'thermal' ? 2 : 1}
              emissive={isSelected ? '#00C3FF' : '#000'} emissiveIntensity={0}
              sheen={part.id === 'bezel' ? 0.15 : 0} sheenColor="#fff"
            />
          </mesh>
        </group>
      )}

      {/* Display — realistic AMOLED panel with flex cable */}
      {part.id === 'display' && (
        <group position={[0, 0, g.d + 0.001]}>
          {/* Active AMOLED area */}
          <mesh><circleGeometry args={[0.72, 48]} /><meshPhysicalMaterial color="#050510" metalness={0.05} roughness={0.05} clearcoat={0.9} clearcoatRoughness={0.01} envMapIntensity={1.5} /></mesh>
          {/* Subtle pixel structure */}
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh key={i} position={[0, (i - 3.5) * 0.18, 0.0005]}>
              <boxGeometry args={[1.3, 0.0008, 0.0003]} />
              <meshBasicMaterial color="#111122" transparent opacity={0.15} />
            </mesh>
          ))}
          {/* Flex cable ribbon — long orange/gold */}
          <mesh position={[0, -0.82, -0.005]}>
            <boxGeometry args={[0.22, 0.2, 0.003]} />
            <meshPhysicalMaterial color="#c48820" metalness={0.7} roughness={0.25} envMapIntensity={1.8} />
          </mesh>
          {/* Flex cable traces */}
          {Array.from({ length: 8 }).map((_, i) => (
            <mesh key={i} position={[(i - 3.5) * 0.022, -0.85, -0.003]}>
              <boxGeometry args={[0.008, 0.16, 0.001]} />
              <meshPhysicalMaterial color="#d4a830" metalness={0.9} roughness={0.1} />
            </mesh>
          ))}
          {/* ZIF connector at end */}
          <mesh position={[0, -0.95, -0.005]}>
            <boxGeometry args={[0.28, 0.04, 0.008]} />
            <meshPhysicalMaterial color="#1a1a1e" metalness={0.3} roughness={0.5} />
          </mesh>
          {/* Edge adhesive tape */}
          <mesh position={[0, 0, 0.0003]}><torusGeometry args={[0.74, 0.015, 4, 48]} /><meshBasicMaterial color="#222" transparent opacity={0.3} /></mesh>
        </group>
      )}

      {/* Touch digitizer — realistic ITO film with flex cable */}
      {part.id === 'touch-digitizer' && (
        <group position={[0, 0, g.d + 0.001]}>
          {/* Visible ITO grid — denser pattern */}
          {Array.from({ length: 16 }).map((_, i) => (
            <mesh key={`h${i}`} position={[0, (i - 7.5) * 0.1, 0]}>
              <boxGeometry args={[g.s * 0.82, 0.002, 0.0005]} />
              <meshPhysicalMaterial color="#556655" metalness={0.3} roughness={0.3} transparent opacity={0.2} />
            </mesh>
          ))}
          {Array.from({ length: 16 }).map((_, i) => (
            <mesh key={`v${i}`} position={[(i - 7.5) * 0.1, 0, 0]}>
              <boxGeometry args={[0.002, g.s * 0.82, 0.0005]} />
              <meshPhysicalMaterial color="#556655" metalness={0.3} roughness={0.3} transparent opacity={0.2} />
            </mesh>
          ))}
          {/* Flex cable connector */}
          <mesh position={[-0.72, 0.1, -0.002]}>
            <boxGeometry args={[0.18, 0.06, 0.003]} />
            <meshPhysicalMaterial color="#c48820" metalness={0.75} roughness={0.2} envMapIntensity={2} />
          </mesh>
          {/* IC driver chip on flex */}
          <mesh position={[-0.65, 0.1, 0.001]}>
            <boxGeometry args={[0.04, 0.03, 0.004]} />
            <meshPhysicalMaterial color="#0e0e14" metalness={0.5} roughness={0.2} />
          </mesh>
          {/* Edge bonding pads */}
          {Array.from({ length: 12 }).map((_, i) => (
            <mesh key={i} position={[(i - 5.5) * 0.12, -0.78, 0]}>
              <boxGeometry args={[0.015, 0.01, 0.001]} />
              <meshPhysicalMaterial color="#b8960b" metalness={0.9} roughness={0.1} />
            </mesh>
          ))}
        </group>
      )}

      {/* Thermal — copper/graphite composite pad */}
      {isThermal && (
        <group position={[0, 0, g.d + 0.001]}>
          {/* Copper heat spreader zone */}
          <mesh><planeGeometry args={[g.s * 0.7, g.s * 0.7]} /><meshPhysicalMaterial color="#a06820" metalness={0.85} roughness={0.2} envMapIntensity={2} /></mesh>
          {/* Graphite center pad */}
          <mesh position={[0, 0, 0.001]}><planeGeometry args={[g.s * 0.45, g.s * 0.45]} /><meshPhysicalMaterial color="#2a2a30" metalness={0.4} roughness={0.5} /></mesh>
          {/* Thermal compound traces */}
          {Array.from({ length: 6 }).map((_, i) => (
            <mesh key={i} position={[(i - 2.5) * 0.15, 0, 0.0015]}>
              <boxGeometry args={[0.008, g.s * 0.5, 0.0005]} />
              <meshBasicMaterial color="#888" transparent opacity={0.2} />
            </mesh>
          ))}
          {/* Adhesive border tape */}
          <mesh position={[0, 0, 0.0005]}><torusGeometry args={[g.s * 0.38, 0.012, 4, 32]} /><meshBasicMaterial color="#444" transparent opacity={0.25} /></mesh>
        </group>
      )}

      {/* Sensors — BioActive 4th Gen matching teardown */}
      {part.id === 'sensors-module' && (
        <group position={[0, 0, g.d + 0.003]}>
          {/* Flex PCB substrate — dark brown/orange */}
          <mesh><circleGeometry args={[0.45, 32]} /><meshPhysicalMaterial color="#2a1a0a" metalness={0.15} roughness={0.7} /></mesh>
          {/* Central photodiode cluster */}
          <mesh position={[0, 0, 0.001]}><circleGeometry args={[0.06, 20]} /><meshPhysicalMaterial color="#0a0a18" metalness={0.4} roughness={0.15} clearcoat={0.8} /></mesh>
          {/* PPG LEDs — green pair */}
          <mesh position={[-0.14, 0.12, 0.001]}><circleGeometry args={[0.032, 16]} /><meshPhysicalMaterial color="#00bb44" emissive="#00ff55" emissiveIntensity={0.5} clearcoat={0.9} /></mesh>
          <mesh position={[-0.05, 0.14, 0.001]}><circleGeometry args={[0.032, 16]} /><meshPhysicalMaterial color="#00bb44" emissive="#00ff55" emissiveIntensity={0.4} clearcoat={0.9} /></mesh>
          {/* PPG LEDs — blue pair */}
          <mesh position={[0.05, 0.14, 0.001]}><circleGeometry args={[0.032, 16]} /><meshPhysicalMaterial color="#2255ee" emissive="#3388ff" emissiveIntensity={0.5} clearcoat={0.9} /></mesh>
          <mesh position={[0.14, 0.12, 0.001]}><circleGeometry args={[0.032, 16]} /><meshPhysicalMaterial color="#2255ee" emissive="#3388ff" emissiveIntensity={0.4} clearcoat={0.9} /></mesh>
          {/* Red LED */}
          <mesh position={[-0.09, -0.14, 0.001]}><circleGeometry args={[0.032, 16]} /><meshPhysicalMaterial color="#dd2222" emissive="#ff3333" emissiveIntensity={0.5} clearcoat={0.9} /></mesh>
          {/* IR LED */}
          <mesh position={[0.09, -0.14, 0.001]}><circleGeometry args={[0.032, 16]} /><meshPhysicalMaterial color="#88dd88" emissive="#aaffaa" emissiveIntensity={0.3} clearcoat={0.9} /></mesh>
          {/* BIA electrode contact pads — titanium */}
          {[0, 1, 2, 3].map(i => {
            const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
            return (
              <group key={i} position={[Math.cos(a) * 0.32, Math.sin(a) * 0.32, 0.001]}>
                <mesh><circleGeometry args={[0.028, 12]} /><meshPhysicalMaterial color="#6a6a72" metalness={0.95} roughness={0.06} envMapIntensity={3} /></mesh>
                <mesh><circleGeometry args={[0.015, 8]} /><meshPhysicalMaterial color="#555560" metalness={0.9} roughness={0.1} /></mesh>
              </group>
            );
          })}
          {/* Flex cable ribbon */}
          <mesh position={[-0.35, -0.2, 0]}>
            <boxGeometry args={[0.12, 0.025, 0.002]} />
            <meshPhysicalMaterial color="#cc9b30" metalness={0.85} roughness={0.15} envMapIntensity={2} />
          </mesh>
          {/* Temperature sensor — small black IC */}
          <mesh position={[0.22, -0.05, 0.002]}>
            <boxGeometry args={[0.03, 0.02, 0.005]} />
            <meshPhysicalMaterial color="#0e0e12" metalness={0.4} roughness={0.3} />
          </mesh>
        </group>
      )}

      {/* Back case — internal frame matching teardown reference */}
      {part.id === 'back-case' && (
        <group position={[0, 0, g.d + 0.002]}>
          {/* Outer raised rim */}
          <mesh><torusGeometry args={[0.72, 0.06, 12, 56]} /><meshPhysicalMaterial color="#252530" metalness={0.78} roughness={0.2} clearcoat={0.3} envMapIntensity={1.5} /></mesh>
          {/* Inner dark composite surface */}
          <mesh><circleGeometry args={[0.65, 48]} /><meshPhysicalMaterial color="#1a1a22" metalness={0.2} roughness={0.7} /></mesh>
          {/* Sensor glass window — recessed */}
          <mesh position={[0, 0, 0.003]}><circleGeometry args={[0.35, 48]} /><meshPhysicalMaterial color="#080810" metalness={0.12} roughness={0.08} clearcoat={1} clearcoatRoughness={0.02} envMapIntensity={2} /></mesh>
          {/* Gold screws at corners */}
          {[[0.5, 0.5], [-0.5, 0.5], [0.5, -0.5], [-0.5, -0.5]].map(([x, y], i) => (
            <group key={i} position={[x, y, 0.003]}>
              <mesh><circleGeometry args={[0.03, 12]} /><meshPhysicalMaterial color="#b8960b" metalness={0.92} roughness={0.08} envMapIntensity={3} /></mesh>
              <mesh><circleGeometry args={[0.012, 6]} /><meshPhysicalMaterial color="#8a7a30" metalness={0.85} roughness={0.15} /></mesh>
            </group>
          ))}
          {/* Flex cable connector — left side */}
          <group position={[-0.42, 0.12, 0.004]}>
            <mesh><boxGeometry args={[0.08, 0.04, 0.005]} /><meshPhysicalMaterial color="#cc9b30" metalness={0.88} roughness={0.12} envMapIntensity={2.5} /></mesh>
            <mesh position={[0, -0.03, 0]}><boxGeometry args={[0.06, 0.015, 0.003]} /><meshPhysicalMaterial color="#1a6630" metalness={0.15} roughness={0.5} /></mesh>
          </group>
          {/* Flex cable connector — bottom left */}
          <group position={[-0.32, -0.32, 0.004]}>
            <mesh><boxGeometry args={[0.1, 0.03, 0.004]} /><meshPhysicalMaterial color="#d4a830" metalness={0.9} roughness={0.1} envMapIntensity={2} /></mesh>
          </group>
          {/* QR code marking */}
          <mesh position={[0.35, -0.2, 0.003]}><planeGeometry args={[0.08, 0.08]} /><meshBasicMaterial color="#eee" transparent opacity={0.25} /></mesh>
          {/* Spring contacts — gold dots */}
          {[[0.28, 0.25], [0.32, 0.08], [-0.15, -0.38]].map(([x, y], i) => (
            <mesh key={i} position={[x, y, 0.004]}><circleGeometry args={[0.015, 10]} /><meshPhysicalMaterial color="#d4aa30" metalness={0.95} roughness={0.05} envMapIntensity={3} /></mesh>
          ))}
          {/* Internal routing channels — dark lines */}
          <mesh position={[0, 0.32, 0.002]}><boxGeometry args={[0.5, 0.008, 0.002]} /><meshPhysicalMaterial color="#2a2a35" metalness={0.3} roughness={0.6} /></mesh>
          <mesh position={[0.25, 0, 0.002]}><boxGeometry args={[0.008, 0.45, 0.002]} /><meshPhysicalMaterial color="#2a2a35" metalness={0.3} roughness={0.6} /></mesh>
        </group>
      )}

      {/* Bezel — full chassis detail */}
      {part.id === 'bezel' && (
        <group>
          {/* Side buttons */}
          <mesh position={[1.02, 0.15, g.d / 2]} castShadow>
            <capsuleGeometry args={[0.035, 0.08, 10, 20]} />
            <meshPhysicalMaterial color={part.color} metalness={0.9} roughness={0.1} clearcoat={0.7} envMapIntensity={2.5} />
          </mesh>
          <mesh position={[1.02, -0.15, g.d / 2]} castShadow>
            <capsuleGeometry args={[0.028, 0.06, 10, 20]} />
            <meshPhysicalMaterial color={part.color} metalness={0.9} roughness={0.1} clearcoat={0.7} envMapIntensity={2.5} />
          </mesh>
          {/* Microphone hole */}
          <mesh position={[1.04, 0, g.d / 2]}>
            <sphereGeometry args={[0.01, 8, 8]} />
            <meshBasicMaterial color="#080808" />
          </mesh>
          {/* Speaker grille — left side */}
          {[-0.06, -0.02, 0.02, 0.06].map((y, i) => (
            <mesh key={i} position={[-1.04, y, g.d / 2]}>
              <boxGeometry args={[0.02, 0.022, 0.006]} />
              <meshBasicMaterial color="#0a0a0a" />
            </mesh>
          ))}
          {/* Inner screen recess */}
          <mesh position={[0, 0, g.d + 0.001]}>
            <torusGeometry args={[0.82, 0.02, 8, 48]} />
            <meshPhysicalMaterial color="#1a1a20" metalness={0.5} roughness={0.4} />
          </mesh>
          {/* Screw mounting posts */}
          {[[0.65, 0.65], [-0.65, 0.65], [0.65, -0.65], [-0.65, -0.65]].map(([x, y], i) => (
            <mesh key={i} position={[x, y, g.d + 0.001]}>
              <cylinderGeometry args={[0.025, 0.025, 0.01, 8]} />
              <meshPhysicalMaterial color="#888" metalness={0.8} roughness={0.2} />
            </mesh>
          ))}
          {/* Inner shelf / lip */}
          <mesh position={[0, 0, 0.001]}>
            <torusGeometry args={[0.88, 0.03, 4, 48]} />
            <meshPhysicalMaterial color="#a0a0a0" metalness={0.85} roughness={0.2} envMapIntensity={2} />
          </mesh>
        </group>
      )}

      {/* Labels */}
      {isExploded && (
        <>
          {/* Connecting line from part to label */}
          <mesh position={[1.1, 0, g.d / 2]}>
            <boxGeometry args={[0.6, 0.001, 0.001]} />
            <meshBasicMaterial color="#00C3FF" transparent opacity={0.15} />
          </mesh>
          <Html position={[1.8, 0, g.d / 2]} center distanceFactor={8} style={{ pointerEvents: 'auto' }}>
            <div className={`exploded-label ${isSelected ? 'selected' : ''}`} onClick={() => onSelect(part.id)}>
              <div className="exploded-label-name">{part.name}</div>
            </div>
          </Html>
        </>
      )}
    </animated.group>
  );
}

export default function ExplodedView() {
  const { viewMode, selectedPart, setSelectedPart } = useApp();
  const isExploded = viewMode === 'exploded';
  return (
    <group rotation={[-Math.PI / 2, 0, 0]}>
      {EXPLODED_PARTS.map(part => (
        <ExplodedPart key={part.id} part={part} isExploded={isExploded}
          isSelected={selectedPart === part.id}
          onSelect={(id) => setSelectedPart(selectedPart === id ? null : id)} />
      ))}
      {isExploded && (
        <mesh position={[0, 0, 0.1]}>
          <cylinderGeometry args={[0.002, 0.002, 12, 4]} />
          <meshBasicMaterial color="#00C3FF" transparent opacity={0.04} />
        </mesh>
      )}
    </group>
  );
}
