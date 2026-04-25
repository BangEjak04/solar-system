"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Color, Group, InstancedMesh, MathUtils, Object3D } from "three";

interface ModelProps {
  asteroidCount: number;
}

const MESH_COLOR = new Color(0x8b4513);
const INNER_RADIUS = 3.5;
const OUTER_RADIUS = 3.5;

export default function AsteroidBelt({ asteroidCount = 500 }: ModelProps) {
  const modelRef = useRef<InstancedMesh>(null!);
  const groupRef = useRef<Group>(null!);
  const tempObject = useMemo(() => new Object3D(), []);

  const asteroidDataRef = useRef<{
    positions: Float32Array;
    rotations: Float32Array;
    rotationSpeeds: Float32Array;
    scales: Float32Array;
  } | null>(null);

  // const asteroidData = useMemo(() => {
  //   const positions = new Float32Array(asteroidCount * 3);
  //   const rotations = new Float32Array(asteroidCount * 3);
  //   const rotationSpeeds = new Float32Array(asteroidCount * 3);
  //   const scales = new Float32Array(asteroidCount);

  //   for (let i = 0; i < asteroidCount; i++) {
  //     const angle = (i / asteroidCount) * Math.PI * 2;
  //   }
  //   return { positions, rotations, rotationSpeeds, scales };
  // }, [asteroidCount]);

  useEffect(() => {
    const positions = new Float32Array(asteroidCount * 3);
    const rotations = new Float32Array(asteroidCount * 3);
    const rotationSpeeds = new Float32Array(asteroidCount * 3);
    const scales = new Float32Array(asteroidCount);

    for (let i = 0; i < asteroidCount; i++) {
      const angle = (i / asteroidCount) * Math.PI * 2;
      const radius = MathUtils.lerp(INNER_RADIUS, OUTER_RADIUS, Math.random());

      const i3 = i * 3;
      positions[i3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.5;
      positions[i3 + 1] = (Math.random() - 0.5) * 0.3;
      positions[i3 + 2] =
        Math.sin(angle) * radius + (Math.random() - 0.5) * 0.5;

      rotations[i3] = Math.random() * Math.PI;
      rotations[i3 + 1] = Math.random() * Math.PI;
      rotations[i3 + 2] = Math.random() * Math.PI;

      rotationSpeeds[i3] = (Math.random() - 0.5) * 0.02;
      rotationSpeeds[i3 + 1] = (Math.random() - 0.5) * 0.02;
      rotationSpeeds[i3 + 2] = (Math.random() - 0.5) * 0.02;

      scales[i] = MathUtils.lerp(0.02, 0.08, Math.random());
    }

    asteroidDataRef.current = { positions, rotations, rotationSpeeds, scales };

    if (modelRef.current) {
      for (let i = 0; i < asteroidCount; i++) {
        const i3 = i * 3;
        tempObject.position.set(
          positions[i3],
          positions[i3 + 1],
          positions[i3 + 2],
        );
        tempObject.rotation.set(
          rotations[i3],
          rotations[i3 + 1],
          rotations[i3 + 2],
        );
        tempObject.scale.setScalar(scales[i]);
        tempObject.updateMatrix();
        modelRef.current.setMatrixAt(i, tempObject.matrix);
      }
      modelRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [asteroidCount, tempObject]);

  const frameCounter = useRef(0);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.001;
    }

    frameCounter.current++;
    if (
      frameCounter.current % 3 !== 0 ||
      !modelRef.current ||
      !asteroidDataRef.current
    )
      return;

    const data = asteroidDataRef.current;
    if (!data) return;

    const { positions, rotations, rotationSpeeds, scales } = data;

    for (let i = 0; i < asteroidCount; i++) {
      const i3 = i * 3;
      rotations[i3] += rotationSpeeds[i3] * 3;
      rotations[i3 + 1] += rotationSpeeds[i3 + 1] * 3;
      rotations[i3 + 2] += rotationSpeeds[i3 + 2] * 3;

      tempObject.position.set(
        positions[i3],
        positions[i3 + 1],
        positions[i3 + 2],
      );
      tempObject.rotation.set(
        rotations[i3],
        rotations[i3 + 1],
        rotations[i3 + 2],
      );
      tempObject.scale.setScalar(scales[i]);
      tempObject.updateMatrix();
      modelRef.current.setMatrixAt(i, tempObject.matrix);
    }
    modelRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <group ref={groupRef}>
      <instancedMesh
        ref={modelRef}
        args={[undefined, undefined, asteroidCount]}
        frustumCulled={false}
      >
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial
          color={MESH_COLOR}
          roughness={0.9}
          metalness={0.1}
        />
      </instancedMesh>
    </group>
  );
}
