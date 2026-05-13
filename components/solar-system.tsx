"use client";

import { Canvas } from "@react-three/fiber";
import { SunModel } from "./solar-system/models/sun";
import { Html, OrbitControls } from "@react-three/drei";
import { Fragment, useCallback, useMemo, useState } from "react";
import { getOptimalSettings } from "./solar-system/utils/performance-optimizer";
import AsteroidBelt from "./solar-system/models/asteroid-belt";
import CosmicDust from "./solar-system/models/cosmic-dust";
import SceneBackground from "./scene-background";

import backgroundPath from "@/public/textures/2k_stars.jpg";
import PlanetOrbit from "./solar-system/models/planet-orbit";
import { PLANET_DATA, PlanetConfig, PLANETS } from "@/constants/planet-data";
import { MercuryModel } from "./solar-system/models/mercury";
import { VenusModel } from "./solar-system/models/venus";
import { EarthModel } from "./solar-system/models/earth";
import { MarsModel } from "./solar-system/models/mars";
import { JupiterModel } from "./solar-system/models/jupiter";
import { SaturnModel } from "./solar-system/models/saturn";
import { NeptuneModel } from "./solar-system/models/neptune";
import { Bloom, EffectComposer } from "@react-three/postprocessing";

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
      camera={{ position: [-100, 20, 100], fov: 75 }}
      shadows={settings.shadows}
      dpr={settings.pixelRatio}
      gl={glConfig}
      performance={{ min: 0.5, max: 1, debounce: 200 }}
      flat
    >
      <OrbitControls />
      <SceneBackground texturePath={backgroundPath.src} />
      <SunModel position={[0, 0, 0]} />
      {PLANETS.map(({ data, Model }, index) => (
        <Fragment key={data.name}>
          <PlanetOrbit
            orbitRadius={data.orbitRadius}
            orbitSpeed={data.orbitSpeed}
            initialAngle={data.initialAngle}
            showOrbitLine={showOrbits}
            speedMultiplier={effectiveSpeed}
          >
            <Model />
            {showOrbits && (
              <Html center position={[0, data.radius - 1.5, 0]}>
                <span className="text-white">{data.name}</span>
              </Html>
            )}
          </PlanetOrbit>
        </Fragment>
      ))}
      <AsteroidBelt asteroidCount={settings.asteroidCount} />
      <CosmicDust particleCount={settings.particleCount} />

      <EffectComposer>
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
      </EffectComposer>
    </Canvas>
  );
}
