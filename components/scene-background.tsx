import { useLoader } from "@react-three/fiber";
import { useMemo } from "react";
import { EquirectangularReflectionMapping, TextureLoader } from "three";

interface Props {
  texturePath: string;
}

export default function SceneBackground({ texturePath }: Props) {
  const texture = useLoader(TextureLoader, texturePath);

  const mappedTexture = useMemo(() => {
    const t = texture.clone();
    t.mapping = EquirectangularReflectionMapping;
    return t;
  }, [texture]);

  return (
    // <primitive
    //   attach="background"
    //   object={texture}
    //   mapping={EquirectangularReflectionMapping}
    //   flipY={false}
    // />
    // <Environment files={ texturePath} background />
    <primitive attach="background" object={mappedTexture} />
  );
}
