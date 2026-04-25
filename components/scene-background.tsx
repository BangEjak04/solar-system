"use client";

import { Environment } from "@react-three/drei";

interface Props {
  texturePath: string;
}

export default function SceneBackground({ texturePath }: Props) {
  return (
    <Environment
      background={true} // Mengatur agar gambar ini jadi background scene
      files={texturePath} // Path ke file gambarmu (misal: "/textures/2k_stars.jpg")
    />
  );
}
