"use client";

import { useEffect, useRef } from "react";
import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  Points,
} from "three";

interface ModelProps {
  particleCount?: number;
}

const SPREAD = 100;

export default function CosmicDust({ particleCount = 1000 }: ModelProps) {
  const modelRef = useRef<Points>(null!);
  const geometryRef = useRef<BufferGeometry>(null!);

  useEffect(() => {
    if (!geometryRef.current) return;

    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const radius = Math.random() * SPREAD;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i3 + 2] = radius * Math.cos(phi);

      const brightness = 0.3 + Math.random() * 0.4;
      colors[i3] = brightness;
      colors[i3 + 1] = brightness * 0.9;
      colors[i3 + 2] = brightness * 0.8;
    }
    geometryRef.current.setAttribute(
      "position",
      new Float32BufferAttribute(positions, 3),
    );
    geometryRef.current.setAttribute(
      "color",
      new Float32BufferAttribute(colors, 3),
    );
  }, [particleCount]);

  return (
    <points ref={modelRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferGeometry ref={geometryRef} />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        vertexColors
        transparent
        opacity={0.25}
        blending={AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}
