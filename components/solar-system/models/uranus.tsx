import { useRef } from "react";
import * as THREE from "three";

import modelMap from "@/public/textures/2k_uranus.jpg";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { PLANET_DATA } from "@/constants/planet-data";

interface ModelProps {
  onClick?: () => void;
}

export function UranusModel({ onClick }: ModelProps) {
  const modelRef = useRef<THREE.Mesh>(null!);

  const map = useTexture(modelMap.src);

  useFrame((_state, delta) => {
    modelRef.current.rotation.y += delta * PLANET_DATA.Uranus.rotationSpeed;
  });

  return (
    <group rotation={[0, 0, PLANET_DATA.Uranus.axialTilt]} onClick={onClick}>
      <mesh ref={modelRef}>
        <sphereGeometry args={[PLANET_DATA.Uranus.radius, 64, 64]} />
        <meshPhongMaterial map={map} />
      </mesh>
    </group>
  );
}
