import { useRef } from "react";
import * as THREE from "three";

import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { PLANET_DATA } from "@/constants/planet-data";

interface ModelProps {
  onClick?: () => void;
}

export function MercuryModel({ onClick }: ModelProps) {
  const modelRef = useRef<THREE.Mesh>(null!);
  const map = useTexture(PLANET_DATA.Mercury.texturePath);

  useFrame((_state, delta) => {
    modelRef.current.rotation.y += delta * PLANET_DATA.Mercury.rotationSpeed;
  });

  return (
    <group rotation={[0, 0, PLANET_DATA.Mercury.axialTilt]}>
      <mesh ref={modelRef} onClick={onClick}>
        <sphereGeometry args={[PLANET_DATA.Mercury.radius, 64, 64]} />
        <meshPhongMaterial
          map={map}
          shininess={15}
          specular={new THREE.Color(0x222222)}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[PLANET_DATA.Mercury.radius * 1.03, 32, 32]} />
        <meshBasicMaterial
          color={new THREE.Color(0xeedd99)}
          transparent
          opacity={0.06}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
