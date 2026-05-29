import { PLANET_DATA } from "@/constants/planet-data";
import { useMemo, useRef } from "react";
import {
  BufferGeometry,
  Group,
  Line,
  LineBasicMaterial,
  Mesh,
  Vector3,
} from "three";

import MoonMap from "@/public/textures/2k_moon.jpg";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";

// interface ModelProps {}

const MOON_INITIAL_ANGLE = Math.random() * Math.PI * 2;

interface MoonModelProps {
  speedMultiplier?: number;
  showOrbits?: boolean;
}

export function MoonModel({ speedMultiplier = 1, showOrbits = true }: MoonModelProps) {
  const modelRef = useRef<Mesh>(null!);
  const groupRef = useRef<Group>(null!);
  const angleRef = useRef(MOON_INITIAL_ANGLE);

  const moonTexture = useTexture(MoonMap.src);

  const MOON_ORBIT_RADIUS = PLANET_DATA.Earth.radius * 5;
  const MOON_SIZE = PLANET_DATA.Earth.radius * 0.27;
  const MOON_ORBIT_SPEED = (2 * Math.PI) / 27.3; // 1 orbit in 27.3 Earth days

  const orbitLine = useMemo(() => {
    const pts: Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const a = (i / 128) * Math.PI * 2;
      pts.push(
        new Vector3(
          Math.cos(a) * MOON_ORBIT_RADIUS,
          0,
          Math.sin(a) * MOON_ORBIT_RADIUS,
        ),
      );
    }
    const geo = new BufferGeometry().setFromPoints(pts);
    const mat = new LineBasicMaterial({
      color: "#ffffff",
      opacity: 0.05,
      transparent: true,
    });
    return new Line(geo, mat);
  }, [MOON_ORBIT_RADIUS]);

  useFrame((_s, delta) => {
    if (groupRef.current && modelRef.current) {
      angleRef.current += delta * MOON_ORBIT_SPEED * speedMultiplier;

      const x = Math.cos(angleRef.current) * MOON_ORBIT_RADIUS;
      const z = Math.sin(angleRef.current) * MOON_ORBIT_RADIUS;
      groupRef.current.position.set(x, 0, z);

      modelRef.current.rotation.y = angleRef.current + Math.PI;
    }
  });

  return (
    <group>
      {showOrbits && <primitive object={orbitLine} />}

      <group ref={groupRef}>
        <mesh ref={modelRef}>
          <sphereGeometry args={[MOON_SIZE, 32, 32]} />
          <meshPhongMaterial map={moonTexture} shininess={5} />
        </mesh>
      </group>
    </group>
  );
}
