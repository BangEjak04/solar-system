"use client";

import { useFrame, useLoader } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, Color, Mesh, Sprite, TextureLoader } from "three";
import { createGlowTexture } from "../utils/glow-texture";

interface ModelProps {
  position: [number, number, number];
  radius: number;
}

const SUN_EMISSIVE = new Color(0xffaa44);
const SUN_COLOR = new Color(0xffff44);
const INNER_GLOW_COLOR = new Color(0xffa500);
const OUTER_GLOW_COLOR = new Color(0xff6600);
const CORONA_COLOR = new Color(0xffcc88);
const LIGHT_WARM = new Color(0xffee99);

export function SunModel({ position, radius }: ModelProps) {
  const modelRef = useRef<Mesh>(null!);
  const innerGlowRef = useRef<Sprite>(null!);
  const outerGlowRef = useRef<Sprite>(null!);
  const glowRef = useRef<Sprite>(null!);

  const modelSphereArgs = useMemo(() => [radius, 48, 48] as const, [radius]);
  const innerGlowArgs = useMemo(
    () => [radius * 1.05, 24, 24] as const,
    [radius],
  );
  const outerGlowArgs = useMemo(
    () => [radius * 1.15, 16, 16] as const,
    [radius],
  );

  const glowScale = useMemo(
    () => [radius * 4, radius * 4, 1] as const,
    [radius],
  );

  const modelTexture = useLoader(TextureLoader, "/textures/2k_sun.jpg");
  const glowTexture = useMemo(() => createGlowTexture({ size: 256 }), []);

  useFrame((state) => {
    if (modelRef.current) {
      modelRef.current.rotation.y += 0.001;
    }

    const time = state.clock.elapsedTime;

    const sin08 = Math.sin(time * 0.8);

    if (glowRef.current) {
      glowRef.current.material.opacity = (0.7 + sin08 * 0.2) * 0.4;
    }

    if (innerGlowRef.current) {
      innerGlowRef.current.material.opacity =
        0.15 + Math.sin(time * 1.2) * 0.05;
    }

    if (outerGlowRef.current) {
      outerGlowRef.current.material.opacity =
        0.08 + Math.sin(time * 0.6) * 0.03;
    }
  });

  return (
    <group position={position}>
      <mesh ref={modelRef}>
        <sphereGeometry args={modelSphereArgs} />
        <meshPhongMaterial
          map={modelTexture}
          emissiveMap={modelTexture}
          emissive={SUN_EMISSIVE}
          emissiveIntensity={1.2}
          color={SUN_COLOR}
          shininess={0}
        />
      </mesh>

      <mesh ref={innerGlowRef}>
        <sphereGeometry args={innerGlowArgs} />
        <meshBasicMaterial
          color={INNER_GLOW_COLOR}
          transparent
          opacity={0.15}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={outerGlowRef}>
        <sphereGeometry args={outerGlowArgs} />
        <meshBasicMaterial
          color={OUTER_GLOW_COLOR}
          transparent
          opacity={0.08}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      <sprite ref={glowRef} scale={glowScale}>
        <spriteMaterial
          map={glowTexture}
          color={CORONA_COLOR}
          transparent
          opacity={0.4}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      <pointLight
        position={[0, 0, 0]}
        color={LIGHT_WARM}
        intensity={10}
        distance={1000}
        decay={0.2}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.5}
        shadow-camera-far={500}
        shadow-bias={-0.0001}
      />
    </group>
  );
}
