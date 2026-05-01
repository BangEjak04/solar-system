"use client";

import { useFrame, useLoader } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { AdditiveBlending, Color, Mesh, Sprite, TextureLoader } from "three";
import { createGlowTexture } from "../utils/glow-texture";
import { SUN_RADIUS } from "@/constants/planet-data";

interface ModelProps {
  position: [number, number, number];
}

const SUN_EMISSIVE = new Color(0xffaa44);
const SUN_COLOR = new Color(0xffff44);
const INNER_GLOW = new Color(0xffa500);
const OUTER_GLOW = new Color(0xff6600);
const CORONA_COLOR = new Color(0xffcc88);
const LIGHT_WARM = new Color(0xffee99);

export function SunModel({ position }: ModelProps) {
  const modelRef = useRef<Mesh>(null!);
  const innerGlowRef = useRef<Sprite>(null!);
  const outerGlowRef = useRef<Sprite>(null!);
  const glowRef = useRef<Sprite>(null!);

  const modelTexture = useLoader(TextureLoader, "/textures/2k_sun.jpg");
  const glowTexture = useMemo(() => createGlowTexture({ size: 512 }), []);

  const r = SUN_RADIUS;

  useFrame((state) => {
    if (modelRef.current) modelRef.current.rotation.y += 0.0005;

    const t = state.clock.elapsedTime;
    const s08 = Math.sin(t * 0.8);

    if (glowRef.current)
      glowRef.current.material.opacity = (0.7 + s08 * 0.2) * 0.45;
    if (innerGlowRef.current)
      innerGlowRef.current.material.opacity = 0.18 + Math.sin(t * 1.2) * 0.06;
    if (outerGlowRef.current)
      outerGlowRef.current.material.opacity = 0.09 + Math.sin(t * 0.6) * 0.03;
  });

  return (
    <group position={position}>
      {/* Bola matahari */}
      <mesh ref={modelRef}>
        <sphereGeometry args={[r, 48, 48]} />
        <meshPhongMaterial
          map={modelTexture}
          emissiveMap={modelTexture}
          emissive={SUN_EMISSIVE}
          emissiveIntensity={1.4}
          color={SUN_COLOR}
          shininess={0}
        />
      </mesh>

      {/* Inner corona glow */}
      <mesh ref={innerGlowRef}>
        <sphereGeometry args={[r * 1.04, 24, 24]} />
        <meshBasicMaterial
          color={INNER_GLOW}
          transparent
          opacity={0.18}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Outer corona glow */}
      <mesh ref={outerGlowRef}>
        <sphereGeometry args={[r * 1.15, 16, 16]} />
        <meshBasicMaterial
          color={OUTER_GLOW}
          transparent
          opacity={0.09}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </mesh>

      {/* Sprite corona */}
      <sprite ref={glowRef} scale={[r * 5, r * 5, 1]}>
        <spriteMaterial
          map={glowTexture}
          color={CORONA_COLOR}
          transparent
          opacity={0.45}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Cahaya utama point light */}
      <pointLight
        color={LIGHT_WARM}
        intensity={600}
        distance={500}
        decay={1.2}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={0.5}
        shadow-camera-far={400}
        shadow-bias={-0.0005}
      />

      {/* Ambient fill agar sisi gelap planet tidak hitam total */}
      <ambientLight color={0x111122} intensity={0.15} />
    </group>
  );
}
