import { Html } from '@react-three/drei';
import { useApp } from '../context/AppContext';
import { HOTSPOTS } from '../data/watchData';

export default function HotspotMarkers() {
  const { viewMode, activeHotspot, setActiveHotspot, setCameraTarget } = useApp();
  if (viewMode !== 'explore') return null;

  const handleClick = (hotspot) => {
    if (activeHotspot?.id === hotspot.id) {
      setActiveHotspot(null);
      setCameraTarget({ position: [3, 1.5, 3], lookAt: [0, 0, 0] });
    } else {
      setActiveHotspot(hotspot);
      setCameraTarget({ position: hotspot.cameraPosition, lookAt: hotspot.cameraTarget });
    }
  };

  return (
    <group>
      {HOTSPOTS.map((hotspot) => (
        <Html key={hotspot.id} position={hotspot.position} center distanceFactor={4}
          style={{ pointerEvents: 'auto' }} occlude={false}>
          <div className={`hotspot-marker ${activeHotspot?.id === hotspot.id ? 'active' : ''}`}
            onClick={() => handleClick(hotspot)} title={hotspot.label} />
        </Html>
      ))}
    </group>
  );
}
