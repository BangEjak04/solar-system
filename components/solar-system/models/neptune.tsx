import { useRef } from "react";
import * as THREE from "three";

import modelMap from "@/public/textures/2k_neptune.jpg";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { PLANET_DATA } from "@/constants/planet-data";

interface ModelProps {
  onClick?: () => void;
}

export function NeptuneModel({ onClick }: ModelProps) {
  const modelRef = useRef<THREE.Mesh>(null!);

  const map = useTexture(modelMap.src);

  useFrame((_state, delta) => {
    modelRef.current.rotation.y += delta * 0.05;
  });

  return (
    <group>
      <mesh ref={modelRef}>
        <sphereGeometry args={[PLANET_DATA.Neptune.radius, 64, 64]} />
        <meshPhongMaterial map={map} />
      </mesh>
    </group>
  );
}
