"use client";

import { useLoader } from "@react-three/fiber";
import { EquirectangularReflectionMapping, TextureLoader } from "three";

interface Props {
  texturePath: string;
}

export default function SceneBackground({ texturePath }: Props) {
  const texture = useLoader(TextureLoader, texturePath);

  return (
    <primitive
      attach="background"
      object={texture}
      mapping={EquirectangularReflectionMapping}
      flipY={false}
    />
  );
}
