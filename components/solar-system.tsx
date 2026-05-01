"use client";

import { Canvas } from "@react-three/fiber";
import { SunModel } from "./solar-system/models/sun";
import { OrbitControls } from "@react-three/drei";
import { useCallback, useMemo, useState } from "react";
import { getOptimalSettings } from "./solar-system/utils/performance-optimizer";
import AsteroidBelt from "./solar-system/models/asteroid-belt";
import CosmicDust from "./solar-system/models/cosmic-dust";
import SceneBackground from "./scene-background";

import backgroundPath from "@/public/textures/2k_stars.jpg";
import PlanetOrbit from "./solar-system/models/planet-orbit";
import { PLANET_DATA, PlanetConfig } from "@/constants/planet-data";
import { MercuryModel } from "./solar-system/models/mercury";
import { VenusModel } from "./solar-system/models/venus";
import { EarthModel } from "./solar-system/models/earth";
import { MarsModel } from "./solar-system/models/mars";
import { JupiterModel } from "./solar-system/models/jupiter";
import { SaturnModel } from "./solar-system/models/saturn";
import { NeptuneModel } from "./solar-system/models/neptune";

export default function SolarSystem() {
  const settings = useMemo(() => getOptimalSettings(), []);

  const [, setSelectedPlanet] = useState<PlanetConfig | null>(null);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const effectiveSpeed = isPaused ? 0 : speedMultiplier;

  const handlePlanetClick = useCallback((planet: PlanetConfig) => {
    setSelectedPlanet((prev) => (prev?.name === planet.name ? null : planet));
  }, []);

  const glConfig = useMemo(
    () => ({
      antialias: settings.antialias,
      alpha: false,
      powerPreference: settings.powerPreference,
      preserveDrawingBuffer: false,
      stencil: false,
      depth: true,
      logarithmicDepthBuffer: false,
    }),
    [settings.antialias, settings.powerPreference],
  );

  return (
    <Canvas
      camera={{ position: [-100, 0, 100], fov: 75 }}
      shadows={settings.shadows}
      dpr={settings.pixelRatio}
      gl={glConfig}
      performance={{ min: 0.5, max: 1, debounce: 200 }}
      flat
    >
      <OrbitControls />
      <SceneBackground texturePath={backgroundPath.src} />
      <SunModel position={[0, 0, 0]} />
      <PlanetOrbit
        orbitRadius={PLANET_DATA.Mercury.orbitRadius}
        orbitSpeed={PLANET_DATA.Mercury.orbitSpeed}
        initialAngle={PLANET_DATA.Mercury.initialAngle}
        showOrbitLine={showOrbits}
        speedMultiplier={effectiveSpeed}
      >
        <MercuryModel onClick={() => handlePlanetClick(PLANET_DATA.Mercury)} />
      </PlanetOrbit>
      <PlanetOrbit
        orbitRadius={PLANET_DATA.Venus.orbitRadius}
        orbitSpeed={PLANET_DATA.Venus.orbitSpeed}
        initialAngle={PLANET_DATA.Venus.initialAngle}
        showOrbitLine={showOrbits}
        speedMultiplier={effectiveSpeed}
      >
        <VenusModel onClick={() => handlePlanetClick(PLANET_DATA.Venus)} />
      </PlanetOrbit>
      <PlanetOrbit
        orbitRadius={PLANET_DATA.Earth.orbitRadius}
        orbitSpeed={PLANET_DATA.Earth.orbitSpeed}
        initialAngle={PLANET_DATA.Earth.initialAngle}
        showOrbitLine={showOrbits}
        speedMultiplier={effectiveSpeed}
      >
        <EarthModel onClick={() => handlePlanetClick(PLANET_DATA.Earth)} />
      </PlanetOrbit>
      <PlanetOrbit
        orbitRadius={PLANET_DATA.Mars.orbitRadius}
        orbitSpeed={PLANET_DATA.Mars.orbitSpeed}
        initialAngle={PLANET_DATA.Mars.initialAngle}
        showOrbitLine={showOrbits}
        speedMultiplier={effectiveSpeed}
      >
        <MarsModel onClick={() => handlePlanetClick(PLANET_DATA.Mars)} />
      </PlanetOrbit>
      <PlanetOrbit
        orbitRadius={PLANET_DATA.Jupiter.orbitRadius}
        orbitSpeed={PLANET_DATA.Jupiter.orbitSpeed}
        initialAngle={PLANET_DATA.Jupiter.initialAngle}
        showOrbitLine={showOrbits}
        speedMultiplier={effectiveSpeed}
      >
        <JupiterModel onClick={() => handlePlanetClick(PLANET_DATA.Jupiter)} />
      </PlanetOrbit>
      <PlanetOrbit
        orbitRadius={PLANET_DATA.Saturn.orbitRadius}
        orbitSpeed={PLANET_DATA.Saturn.orbitSpeed}
        initialAngle={PLANET_DATA.Saturn.initialAngle}
        showOrbitLine={showOrbits}
        speedMultiplier={effectiveSpeed}
      >
        <SaturnModel onClick={() => handlePlanetClick(PLANET_DATA.Saturn)} />
      </PlanetOrbit>
      <PlanetOrbit
        orbitRadius={PLANET_DATA.Neptune.orbitRadius}
        orbitSpeed={PLANET_DATA.Neptune.orbitSpeed}
        initialAngle={PLANET_DATA.Neptune.initialAngle}
        showOrbitLine={showOrbits}
        speedMultiplier={effectiveSpeed}
      >
        <NeptuneModel onClick={() => handlePlanetClick(PLANET_DATA.Neptune)} />
      </PlanetOrbit>
      <AsteroidBelt asteroidCount={settings.asteroidCount} />
      <CosmicDust particleCount={settings.particleCount} />
    </Canvas>
  );
}
