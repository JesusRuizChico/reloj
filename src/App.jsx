import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { AppProvider } from './context/AppContext';
import Scene from './components/Scene';
import Header from './components/Header';
import InfoPanel from './components/InfoPanel';
import ExplodedInfoPanel from './components/ExplodedInfoPanel';
import ColorPicker from './components/ColorPicker';
import SpecsBar from './components/SpecsBar';
import ModeToggle from './components/ModeToggle';
import LoadingScreen from './components/LoadingScreen';
import InteractionHint from './components/InteractionHint';
import FeatureShowcase from './components/FeatureShowcase';
import './App.css';

function App() {
  return (
    <AppProvider>
      <div id="galaxy-watch8-viewer">
        <LoadingScreen />

        <div className="canvas-container">
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 1.2, 4.5], fov: 42, near: 0.1, far: 100 }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              toneMapping: 3,
              toneMappingExposure: 1.1,
            }}
            style={{ background: 'linear-gradient(180deg, #050508 0%, #0a0a14 40%, #08081a 100%)' }}
          >
            <Suspense fallback={null}>
              <Scene />
            </Suspense>
          </Canvas>
        </div>

        <Header />
        <InfoPanel />
        <ExplodedInfoPanel />
        <ColorPicker />
        <SpecsBar />
        <ModeToggle />
        <InteractionHint />
        <FeatureShowcase />

        <div className="ambient-bg" />
      </div>
    </AppProvider>
  );
}

export default App;
