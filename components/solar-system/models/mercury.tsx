import { useRef, useState } from "react";
import * as THREE from "three";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { PLANET_DATA } from "@/constants/planet-data";

interface ModelProps {
  onClick?: () => void;
  speedMultiplier?: number;
  isMarked?: boolean;
}

export function MercuryModel({ onClick, speedMultiplier = 1, isMarked = false }: ModelProps) {
  const modelRef = useRef<THREE.Mesh>(null!);
  const selectionRingRef = useRef<THREE.Mesh>(null!);
  const [isHovered, setIsHovered] = useState(false);
  const map = useTexture(PLANET_DATA.Mercury.texturePath);

  const radius = PLANET_DATA.Mercury.radius;
  const interactionRadius = Math.max(radius * 1.6, 0.6);

  useFrame((state, delta) => {
    modelRef.current.rotation.y += delta * PLANET_DATA.Mercury.rotationSpeed * speedMultiplier;
    if (selectionRingRef.current) {
      selectionRingRef.current.lookAt(state.camera.position);
      const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.05;
      selectionRingRef.current.scale.set(scale, scale, 1);
    }
  });

  return (
    <group rotation={[0, 0, PLANET_DATA.Mercury.axialTilt]}>
      {/* Visual Planet Mesh */}
      <mesh ref={modelRef}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshPhongMaterial
          map={map}
          shininess={15}
          specular={new THREE.Color(0x222222)}
        />
      </mesh>

      {/* Glow */}
      <mesh>
        <sphereGeometry args={[radius * 1.03, 32, 32]} />
        <meshBasicMaterial
          color={new THREE.Color(0xeedd99)}
          transparent
          opacity={0.06}
          side={THREE.BackSide}
          depthWrite={false}
        />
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
