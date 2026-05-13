import { useRef } from "react";
import * as THREE from "three";

import modelMap from "@/public/textures/2k_saturn.jpg";
import ringMapTexture from "@/public/textures/2k_saturn_ring_alpha.png";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { PLANET_DATA } from "@/constants/planet-data";

interface ModelProps {
  onClick?: () => void;
}

export function SaturnModel({ onClick }: ModelProps) {
  const modelRef = useRef<THREE.Mesh>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);

  const [map, ringMap] = useTexture([modelMap.src, ringMapTexture.src]);

  useFrame((_state, delta) => {
    modelRef.current.rotation.y += delta * PLANET_DATA.Saturn.rotationSpeed;
    ringRef.current.rotation.z +=
      delta * (PLANET_DATA.Saturn.rotationSpeed * 0.5);
  });

  return (
    <group rotation={[0, 0, PLANET_DATA.Saturn.axialTilt]} onClick={onClick}>
      <mesh ref={modelRef}>
        <sphereGeometry args={[PLANET_DATA.Saturn.radius, 64, 64]} />
        <meshPhongMaterial map={map} />
      </mesh>

      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry
          args={[
            PLANET_DATA.Saturn.radius * 1.2,
            PLANET_DATA.Saturn.radius * 2.5,
            64,
          ]}
        />
        <meshPhongMaterial
          map={ringMap}
          alphaMap={ringMap}
          transparent={true}
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
