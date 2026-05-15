import { createContext, useContext, useState, useCallback } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [viewMode, setViewMode] = useState('explore'); // 'explore' | 'exploded' | 'xray'
  const [selectedColor, setSelectedColor] = useState('silver');
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [cameraTarget, setCameraTarget] = useState(null);
  const [selectedPart, setSelectedPart] = useState(null);
  const [showBands, setShowBands] = useState(true);

  const resetView = useCallback(() => {
    setActiveHotspot(null);
    setCameraTarget(null);
    setSelectedPart(null);
  }, []);

  const value = {
    viewMode, setViewMode,
    selectedColor, setSelectedColor,
    activeHotspot, setActiveHotspot,
    isLoaded, setIsLoaded,
    loadingProgress, setLoadingProgress,
    cameraTarget, setCameraTarget,
    selectedPart, setSelectedPart,
    showBands, setShowBands,
    resetView,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
