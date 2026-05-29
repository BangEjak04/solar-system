"use client";

import { useFrame, useLoader } from "@react-three/fiber";
import { useMemo, useRef, useState } from "react";
import { AdditiveBlending, Color, Mesh, Sprite, TextureLoader } from "three";
import { createGlowTexture } from "../utils/glow-texture";
import { SUN_RADIUS, SUN_DATA } from "@/constants/planet-data";
import * as THREE from "three";

interface ModelProps {
  position: [number, number, number];
  onClick?: () => void;
  speedMultiplier?: number;
  isMarked?: boolean;
}

const SUN_EMISSIVE = new Color(0xffaa44);
const SUN_COLOR = new Color(0xffff44);
const INNER_GLOW = new Color(0xffa500);
const OUTER_GLOW = new Color(0xff6600);
const CORONA_COLOR = new Color(0xffcc88);
const LIGHT_WARM = new Color(0xffee99);

export function SunModel({ position, onClick, speedMultiplier = 1, isMarked = false }: ModelProps) {
  const modelRef = useRef<Mesh>(null!);
  const innerGlowRef = useRef<Sprite>(null!);
  const outerGlowRef = useRef<Sprite>(null!);
  const glowRef = useRef<Sprite>(null!);
  const selectionRingRef = useRef<Mesh>(null!);
  const [isHovered, setIsHovered] = useState(false);

  const modelTexture = useLoader(TextureLoader, "/textures/2k_sun.jpg");
  const glowTexture = useMemo(() => createGlowTexture({ size: 512 }), []);

  const r = SUN_RADIUS;
  const interactionRadius = r * 1.25;

  useFrame((state, delta) => {
    if (modelRef.current) modelRef.current.rotation.y += delta * SUN_DATA.rotationSpeed * speedMultiplier;

    const t = state.clock.elapsedTime;
    const s08 = Math.sin(t * 0.8);

    if (glowRef.current)
      glowRef.current.material.opacity = (0.7 + s08 * 0.2) * 0.45;
    if (innerGlowRef.current)
      innerGlowRef.current.material.opacity = 0.18 + Math.sin(t * 1.2) * 0.06;
    if (outerGlowRef.current)
      outerGlowRef.current.material.opacity = 0.09 + Math.sin(t * 0.6) * 0.03;

    if (selectionRingRef.current) {
      selectionRingRef.current.lookAt(state.camera.position);
      const scale = 1 + Math.sin(t * 4) * 0.05;
      selectionRingRef.current.scale.set(scale, scale, 1);
    }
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
      <sprite ref={glowRef} scale={[r * 3, r * 3, 1]}>
        <spriteMaterial
          map={glowTexture}
          color={CORONA_COLOR}
          transparent
          opacity={0.45}
          blending={AdditiveBlending}
          depthWrite={false}
        />
      </sprite>

      {/* Selection / Hover Indicator Ring */}
      {(isHovered || isMarked) && (
        <mesh ref={selectionRingRef}>
          <ringGeometry args={[r * 1.3, r * 1.3 + Math.max(r * 0.15, 0.06), 64]} />
          <meshBasicMaterial
            color={isMarked ? "#f97316" : "#ffffff"}
            side={THREE.DoubleSide}
            transparent
            opacity={isMarked ? 0.8 : 0.4}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Invisible Interactive Hit-box covering the Sun and its corona */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
          setIsHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          setIsHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
      >
        <sphereGeometry args={[interactionRadius, 32, 32]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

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
