"use client";

import { Canvas } from "@react-three/fiber";
import { SunModel } from "./solar-system/models/sun";
import { OrbitControls } from "@react-three/drei";
import { useMemo } from "react";
import { getOptimalSettings } from "./solar-system/utils/performance-optimizer";
import AsteroidBelt from "./solar-system/models/asteroid-belt";
import CosmicDust from "./solar-system/models/cosmic-dust";
import SceneBackground from "./scene-background";

import backgroundPath from "@/public/textures/2k_stars.jpg";

export default function SolarSystem() {
  const settings = useMemo(() => getOptimalSettings(), []);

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
      <SunModel position={[0, 0, 0]} radius={1} />
      <AsteroidBelt asteroidCount={settings.asteroidCount} />
      <CosmicDust particleCount={settings.particleCount} />
    </Canvas>
  );
}
