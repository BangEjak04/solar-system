"use client";

import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { SunModel } from "./solar-system/models/sun";
import { Html, OrbitControls } from "@react-three/drei";

function CameraController({
  selectedPlanet,
  planetRefs,
}: {
  selectedPlanet: PlanetConfig | null;
  planetRefs: React.MutableRefObject<Record<string, THREE.Group>>;
}) {
  const { camera, controls } = useThree() as any;
  const prevSelectedPlanetRef = useRef<string | null>(null);
  const prevPlanetPosRef = useRef<THREE.Vector3 | null>(null);
  
  const isTransitioningRef = useRef<boolean>(false);
  const transitionStartTimeRef = useRef<number>(0);
  
  const isResettingRef = useRef<boolean>(false);
  const resetStartTimeRef = useRef<number>(0);

  useFrame((state) => {
    // 1. Get current planet world position
    const currentPos = new THREE.Vector3(0, 0, 0);
    if (selectedPlanet) {
      if (selectedPlanet.name !== "Sun") {
        const group = planetRefs.current[selectedPlanet.name];
        if (group) {
          group.getWorldPosition(currentPos);
        }
      }
    }

    if (selectedPlanet) {
      // 2. Check if selected planet changed
      if (prevSelectedPlanetRef.current !== selectedPlanet.name) {
        prevSelectedPlanetRef.current = selectedPlanet.name;
        prevPlanetPosRef.current = currentPos.clone();
        isTransitioningRef.current = true;
        isResettingRef.current = false;
        transitionStartTimeRef.current = state.clock.getElapsedTime();
      }

      // 3. Calculate orbital delta displacement of the planet
      const delta = new THREE.Vector3(0, 0, 0);
      if (prevPlanetPosRef.current) {
        delta.copy(currentPos).sub(prevPlanetPosRef.current);
      }
      prevPlanetPosRef.current = currentPos.clone();

      // 4. Handle transitions vs tracking
      const elapsed = state.clock.getElapsedTime() - transitionStartTimeRef.current;
      if (isTransitioningRef.current && elapsed > 0.8) {
        isTransitioningRef.current = false;
      }

      if (isTransitioningRef.current) {
        // Move camera and target along with the planet first (prevents orbital lag/jitter)
        camera.position.add(delta);
        if (controls) {
          controls.target.add(delta);
        }

        // Target camera position
        const offsetDist = Math.max(selectedPlanet.radius * 6, 8);
        const camOffset = new THREE.Vector3(offsetDist, offsetDist * 0.4, offsetDist);
        const targetCamPos = currentPos.clone().add(camOffset);

        // Lerp camera and controls target
        camera.position.lerp(targetCamPos, 0.08);
        if (controls) {
          controls.target.lerp(currentPos, 0.08);
          controls.update();
        }
      } else {
        // Continuous tracking (Transition complete)
        // Shift camera by delta to follow the planet's orbit
        camera.position.add(delta);
        if (controls) {
          controls.target.copy(currentPos);
          controls.update();
        }
      }
    } else {
      // Reset phase (No planet selected)
      if (prevSelectedPlanetRef.current !== null) {
        prevSelectedPlanetRef.current = null;
        prevPlanetPosRef.current = null;
        isTransitioningRef.current = false;
        isResettingRef.current = true;
        resetStartTimeRef.current = state.clock.getElapsedTime();
      }

      if (isResettingRef.current) {
        const defaultCamPos = new THREE.Vector3(-100, 20, 100);
        const defaultTarget = new THREE.Vector3(0, 0, 0);

        const elapsed = state.clock.getElapsedTime() - resetStartTimeRef.current;
        if (elapsed > 0.8) {
          isResettingRef.current = false;
          camera.position.copy(defaultCamPos);
          if (controls) {
            controls.target.copy(defaultTarget);
            controls.update();
          }
        } else {
          camera.position.lerp(defaultCamPos, 0.08);
          if (controls) {
            controls.target.lerp(defaultTarget, 0.08);
            controls.update();
          }
        }
      }
    }
  });

  return null;
}
import {
  Fragment,
  useCallback,
  useMemo,
  useState,
  useEffect,
  useRef,
} from "react";
import { getOptimalSettings } from "./solar-system/utils/performance-optimizer";
import AsteroidBelt from "./solar-system/models/asteroid-belt";
import CosmicDust from "./solar-system/models/cosmic-dust";
import SceneBackground from "./scene-background";
import * as THREE from "three";
import { createXRStore, XR, useXR, useXRHitTest } from "@react-three/xr";

import backgroundPath from "@/public/textures/2k_stars.jpg";
import PlanetOrbit from "./solar-system/models/planet-orbit";
import { SUN_DATA, PlanetConfig, PLANETS } from "@/constants/planet-data";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import SolarSystemControls from "./solar-system-controls";

export const xrStore = createXRStore({
  hitTest: true,
});

function ARSessionSync({
  setIsArActive,
}: {
  setIsArActive: (active: boolean) => void;
}) {
  const xr = useXR();
  const isSessionActive = !!xr.session;

  useEffect(() => {
    setIsArActive(isSessionActive);
  }, [isSessionActive, setIsArActive]);

  return null;
}

function ARBackgroundSync() {
  const xr = useXR();
  const isSessionActive = !!xr.session;

  return !isSessionActive ? (
    <>
      <color attach="background" args={["#0a0a0c"]} />
      <gridHelper args={[40, 40, "#f97316", "#27272a"]} position={[0, -2, 0]} />
    </>
  ) : null;
}

interface ARSimulatedElementsProps {
  isArPlaced: boolean;
  setIsArPlaced: (placed: boolean) => void;
  isSurfaceDetected: boolean;
  setPlacedPosition: (pos: [number, number, number]) => void;
}

function ARSimulatedElements({
  isArPlaced,
  setIsArPlaced,
  isSurfaceDetected,
  setPlacedPosition,
}: ARSimulatedElementsProps) {
  const xr = useXR();
  const isSessionActive = !!xr.session;

  if (isSessionActive || isArPlaced) return null;

  return (
    <>
      {isSurfaceDetected && (
        <group position={[0, -1.95, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.3, 1.4, 32]} />
            <meshBasicMaterial color="#f97316" side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.3, 0.4, 32]} />
            <meshBasicMaterial
              color="#fb923c"
              side={THREE.DoubleSide}
              transparent
              opacity={0.5}
            />
          </mesh>
        </group>
      )}

      {isSurfaceDetected && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -1.99, 0]}
          onClick={(e) => {
            e.stopPropagation();
            setPlacedPosition([0, -1.8, 0]);
            setIsArPlaced(true);
          }}
        >
          <planeGeometry args={[100, 100]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}
    </>
  );
}

interface ARSimulatedPlacedObjectProps {
  isArPlaced: boolean;
  arTargetType: "all" | "planet";
  arSelectedPlanetName: string;
  effectiveSpeed: number;
}

function ARSimulatedPlacedObject({
  isArPlaced,
  arTargetType,
  arSelectedPlanetName,
  effectiveSpeed,
}: ARSimulatedPlacedObjectProps) {
  const xr = useXR();
  const isSessionActive = !!xr.session;

  if (isSessionActive || !isArPlaced) return null;

  return (
    <group position={[0, 0, 0]}>
      {arTargetType === "all" ? (
        <group position={[0, -1.8, 0]} scale={0.08}>
          <SunModel position={[0, 0, 0]} speedMultiplier={effectiveSpeed} />
          {PLANETS.map(({ data, Model }) => {
            const PlanetModel = Model as any;
            return (
              <Fragment key={data.name}>
                <PlanetOrbit
                  orbitRadius={data.orbitRadius}
                  orbitSpeed={(2 * Math.PI) / data.orbitalPeriodDays}
                  initialAngle={data.initialAngle}
                  showOrbitLine={true}
                  speedMultiplier={effectiveSpeed}
                >
                  <PlanetModel speedMultiplier={effectiveSpeed} />
                </PlanetOrbit>
              </Fragment>
            );
          })}
        </group>
      ) : (
        (() => {
          if (arSelectedPlanetName === "Sun") {
            return (
              <group position={[0, -0.5, 0]} scale={0.35}>
                <SunModel position={[0, 0, 0]} speedMultiplier={effectiveSpeed} />
              </group>
            );
          }

          const targetPlanet = PLANETS.find(
            (p) => p.data.name === arSelectedPlanetName,
          );
          if (!targetPlanet) return null;
          const PlanetModel = targetPlanet.Model as any;
          const scaleFactor = 1.5 / targetPlanet.data.radius;

          return (
            <group
              position={[0, -2 + targetPlanet.data.radius * scaleFactor, 0]}
              scale={scaleFactor}
            >
              <PlanetModel speedMultiplier={effectiveSpeed} />
            </group>
          );
        })()
      )}
    </group>
  );
}

interface ARSceneContentProps {
  isArPlaced: boolean;
  setIsArPlaced: (placed: boolean) => void;
  placedPosition: [number, number, number];
  setPlacedPosition: (pos: [number, number, number]) => void;
  isSurfaceDetected: boolean;
  arTargetType: "all" | "planet";
  arSelectedPlanetName: string;
  effectiveSpeed: number;
}

function ARSceneContent({
  isArPlaced,
  setIsArPlaced,
  placedPosition,
  setPlacedPosition,
  isSurfaceDetected,
  arTargetType,
  arSelectedPlanetName,
  effectiveSpeed,
}: ARSceneContentProps) {
  const xr = useXR();
  const isSessionActive = !!xr.session;
  const reticleRef = useRef<THREE.Group>(null!);

  const matrixHelper = useMemo(() => new THREE.Matrix4(), []);

  useXRHitTest((results, getWorldMatrix) => {
    if (
      isSessionActive &&
      !isArPlaced &&
      results.length > 0 &&
      reticleRef.current
    ) {
      getWorldMatrix(matrixHelper, results[0]);
      matrixHelper.decompose(
        reticleRef.current.position,
        reticleRef.current.quaternion,
        reticleRef.current.scale,
      );
      reticleRef.current.visible = true;
    }
  }, "viewer");

  if (!isSessionActive) return null;

  return (
    <>
      {!isArPlaced && isSurfaceDetected && (
        <group ref={reticleRef} visible={false}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.15, 0.2, 32]} />
            <meshBasicMaterial color="#f97316" side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.03, 0.05, 32]} />
            <meshBasicMaterial
              color="#fb923c"
              side={THREE.DoubleSide}
              transparent
              opacity={0.5}
            />
          </mesh>
        </group>
      )}

      {!isArPlaced && isSurfaceDetected && (
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -1.99, 0]}
          onClick={(e) => {
            e.stopPropagation();
            if (reticleRef.current && reticleRef.current.visible) {
              setPlacedPosition([
                reticleRef.current.position.x,
                reticleRef.current.position.y,
                reticleRef.current.position.z,
              ]);
              setIsArPlaced(true);
            }
          }}
        >
          <planeGeometry args={[100, 100]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>
      )}

      {isArPlaced && (
        <group position={placedPosition}>
          {arTargetType === "all" ? (
            <group scale={0.08} position={[0, 0.2, 0]}>
              <SunModel position={[0, 0, 0]} speedMultiplier={effectiveSpeed} />
              {PLANETS.map(({ data, Model }) => {
                const PlanetModel = Model as any;
                return (
                  <Fragment key={data.name}>
                    <PlanetOrbit
                      orbitRadius={data.orbitRadius}
                      orbitSpeed={(2 * Math.PI) / data.orbitalPeriodDays}
                      initialAngle={data.initialAngle}
                      showOrbitLine={true}
                      speedMultiplier={effectiveSpeed}
                    >
                      <PlanetModel speedMultiplier={effectiveSpeed} />
                    </PlanetOrbit>
                  </Fragment>
                );
              })}
            </group>
          ) : (
            (() => {
              if (arSelectedPlanetName === "Sun") {
                return (
                  <group scale={0.35} position={[0, 0.5, 0]}>
                    <SunModel position={[0, 0, 0]} speedMultiplier={effectiveSpeed} />
                  </group>
                );
              }

              const targetPlanet = PLANETS.find(
                (p) => p.data.name === arSelectedPlanetName,
              );
              if (!targetPlanet) return null;
              const PlanetModel = targetPlanet.Model as any;
              const scaleFactor = 1.5 / targetPlanet.data.radius;

              return (
                <group
                  position={[0, targetPlanet.data.radius * scaleFactor, 0]}
                  scale={scaleFactor}
                >
                  <PlanetModel speedMultiplier={effectiveSpeed} />
                </group>
              );
            })()
          )}
        </group>
      )}
    </>
  );
}

export default function SolarSystem() {
  const settings = useMemo(() => getOptimalSettings(), []);

  const [selectedPlanet, setSelectedPlanet] = useState<PlanetConfig | null>(
    null,
  );
  const [markedPlanet, setMarkedPlanet] = useState<PlanetConfig | null>(null);
  const planetRefs = useRef<Record<string, THREE.Group>>({});

  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [showOrbits, setShowOrbits] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  const [isArActive, setIsArActive] = useState(false);
  const [arTargetType, setArTargetType] = useState<"all" | "planet">("all");
  const [arSelectedPlanetName, setArSelectedPlanetName] =
    useState<string>("Earth");
  const [isArPlaced, setIsArPlaced] = useState(false);
  const [isSurfaceDetected, setIsSurfaceDetected] = useState(false);
  const [placedPosition, setPlacedPosition] = useState<
    [number, number, number]
  >([0, -2, 0]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsSurfaceDetected(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [isArActive]);

  const effectiveSpeed = isPaused ? 0 : speedMultiplier;

  const handlePlanetClick = useCallback((planet: PlanetConfig) => {
    if (markedPlanet?.name === planet.name) {
      // Second click: Zoom and open details sheet
      setSelectedPlanet(planet);
    } else {
      // First click: Just mark the planet
      setMarkedPlanet(planet);
      setSelectedPlanet(null);
    }
  }, [markedPlanet]);

  const handleSetSelectedPlanet = useCallback((planet: PlanetConfig | null) => {
    setSelectedPlanet(planet);
    if (planet === null) {
      setMarkedPlanet(null);
    }
  }, []);

  const glConfig = useMemo(
    () => ({
      antialias: settings.antialias,
      alpha: true,
      powerPreference: settings.powerPreference,
      preserveDrawingBuffer: false,
      stencil: false,
      depth: true,
      logarithmicDepthBuffer: false,
    }),
    [settings.antialias, settings.powerPreference],
  );

  return (
    <div className="relative w-dvw h-dvh overflow-hidden bg-black flex flex-col dark">
      <div className="absolute inset-0 z-0">
        <Canvas
          onPointerMissed={(e) => {
            const target = e.target as HTMLElement;
            // Ignore if clicked on any interactive UI elements (pointer-events-auto) or details sheet
            if (target && (target.closest('[data-slot="sheet-content"]') || target.closest('.pointer-events-auto'))) {
              return;
            }
            setMarkedPlanet(null);
            setSelectedPlanet(null);
          }}
          camera={{
            position: isArActive ? [-15, 8, 15] : [-100, 20, 100],
            fov: isArActive ? 60 : 75,
          }}
          shadows={settings.shadows}
          dpr={settings.pixelRatio}
          gl={glConfig}
          performance={{ min: 0.5, max: 1, debounce: 200 }}
          flat
        >
          <CameraController selectedPlanet={selectedPlanet} planetRefs={planetRefs} />
          
          <OrbitControls
            makeDefault
            maxDistance={isArActive ? 40 : 500}
            minDistance={
              selectedPlanet
                ? Math.max(selectedPlanet.radius * 1.5, 0.5)
                : (isArActive ? 2 : 5)
            }
            enablePan={!selectedPlanet}
          />

          <XR store={xrStore}>
            <ARSessionSync setIsArActive={setIsArActive} />

            {isArActive ? (
              <>
                <ARBackgroundSync />
                <ambientLight intensity={1.2} />
                <directionalLight
                  position={[5, 10, 5]}
                  intensity={1.5}
                  castShadow
                />
                <ARSimulatedElements
                  isArPlaced={isArPlaced}
                  setIsArPlaced={setIsArPlaced}
                  isSurfaceDetected={isSurfaceDetected}
                  setPlacedPosition={setPlacedPosition}
                />
                <ARSceneContent
                  isArPlaced={isArPlaced}
                  setIsArPlaced={setIsArPlaced}
                  placedPosition={placedPosition}
                  setPlacedPosition={setPlacedPosition}
                  isSurfaceDetected={isSurfaceDetected}
                  arTargetType={arTargetType}
                  arSelectedPlanetName={arSelectedPlanetName}
                  effectiveSpeed={effectiveSpeed}
                />
                <ARSimulatedPlacedObject
                  isArPlaced={isArPlaced}
                  arTargetType={arTargetType}
                  arSelectedPlanetName={arSelectedPlanetName}
                  effectiveSpeed={effectiveSpeed}
                />
              </>
            ) : (
              <>
                <SceneBackground texturePath={backgroundPath.src} />
                <SunModel
                  position={[0, 0, 0]}
                  onClick={() => handlePlanetClick(SUN_DATA)}
                  speedMultiplier={effectiveSpeed}
                  isMarked={markedPlanet?.name === SUN_DATA.name && !selectedPlanet}
                />

                {PLANETS.map(({ data, Model }) => {
                  const PlanetModel = Model as any;
                  return (
                    <Fragment key={data.name}>
                      <PlanetOrbit
                        orbitRadius={data.orbitRadius}
                        orbitSpeed={(2 * Math.PI) / data.orbitalPeriodDays}
                        initialAngle={data.initialAngle}
                        showOrbitLine={showOrbits}
                        speedMultiplier={effectiveSpeed}
                        onRegisterRef={(group) => {
                           planetRefs.current[data.name] = group;
                        }}
                      >
                        <PlanetModel
                          onClick={() => handlePlanetClick(data)}
                          speedMultiplier={effectiveSpeed}
                          isMarked={markedPlanet?.name === data.name && !selectedPlanet}
                          showOrbits={showOrbits}
                        />
                        {showOrbits && (
                          <Html center position={[0, data.radius - 1.5, 0]} pointerEvents="none">
                            <span 
                              className="text-white text-[10px] sm:text-xs select-none cursor-pointer font-semibold px-2 py-0.5 rounded-lg bg-black/60 border border-zinc-800/20 backdrop-blur-xs whitespace-nowrap pointer-events-auto hover:bg-orange-600 hover:border-orange-500 hover:text-white transition-all shadow-md"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePlanetClick(data);
                              }}
                            >
                              {data.name}
                            </span>
                          </Html>
                        )}
                      </PlanetOrbit>
                    </Fragment>
                  );
                })}

                <AsteroidBelt
                  asteroidCount={settings.asteroidCount}
                  speedMultiplier={effectiveSpeed}
                />
                <CosmicDust particleCount={settings.particleCount} />

                <EffectComposer>
                  <Bloom
                    intensity={1.2}
                    luminanceThreshold={0.2}
                    luminanceSmoothing={0.9}
                    mipmapBlur
                  />
                </EffectComposer>
              </>
            )}
          </XR>
        </Canvas>
      </div>

      <SolarSystemControls
        selectedPlanet={selectedPlanet}
        setSelectedPlanet={handleSetSelectedPlanet}
        speedMultiplier={speedMultiplier}
        setSpeedMultiplier={setSpeedMultiplier}
        showOrbits={showOrbits}
        setShowOrbits={setShowOrbits}
        isPaused={isPaused}
        setIsPaused={setIsPaused}
        isArActive={isArActive}
        setIsArActive={setIsArActive}
        arTargetType={arTargetType}
        setArTargetType={setArTargetType}
        arSelectedPlanetName={arSelectedPlanetName}
        setArSelectedPlanetName={setArSelectedPlanetName}
        isArPlaced={isArPlaced}
        setIsArPlaced={setIsArPlaced}
        isSurfaceDetected={isSurfaceDetected}
      />
    </div>
  );
}
