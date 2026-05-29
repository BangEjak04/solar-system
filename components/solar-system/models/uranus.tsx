import { useRef, useState } from "react";
import * as THREE from "three";

import modelMap from "@/public/textures/2k_uranus.jpg";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { PLANET_DATA } from "@/constants/planet-data";

interface ModelProps {
  onClick?: () => void;
  speedMultiplier?: number;
  isMarked?: boolean;
}

export function UranusModel({ onClick, speedMultiplier = 1, isMarked = false }: ModelProps) {
  const modelRef = useRef<THREE.Mesh>(null!);
  const selectionRingRef = useRef<THREE.Mesh>(null!);
  const [isHovered, setIsHovered] = useState(false);
  const map = useTexture(modelMap.src);

  const radius = PLANET_DATA.Uranus.radius;
  const interactionRadius = Math.max(radius * 1.6, 0.6);

  useFrame((state, delta) => {
    modelRef.current.rotation.y += delta * PLANET_DATA.Uranus.rotationSpeed * speedMultiplier;
    if (selectionRingRef.current) {
      selectionRingRef.current.lookAt(state.camera.position);
      const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.05;
      selectionRingRef.current.scale.set(scale, scale, 1);
    }
  });

  return (
    <group rotation={[0, 0, PLANET_DATA.Uranus.axialTilt]}>
      {/* Visual Planet Mesh */}
      <mesh ref={modelRef}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshPhongMaterial map={map} />
      </mesh>

      {/* Selection / Hover Indicator Ring */}
      {(isHovered || isMarked) && (
        <mesh ref={selectionRingRef}>
          <ringGeometry args={[radius * 1.3, radius * 1.3 + Math.max(radius * 0.15, 0.06), 64]} />
          <meshBasicMaterial
            color={isMarked ? "#f97316" : "#ffffff"}
            side={THREE.DoubleSide}
            transparent
            opacity={isMarked ? 0.8 : 0.4}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Invisible Interactive Hit-box */}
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
    </group>
  );
}
