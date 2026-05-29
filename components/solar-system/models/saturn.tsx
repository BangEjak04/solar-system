import { useRef, useState, useMemo } from "react";
import * as THREE from "three";

import modelMap from "@/public/textures/2k_saturn.jpg";
import ringMapTexture from "@/public/textures/2k_saturn_ring_alpha.png";
import { useTexture } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { PLANET_DATA } from "@/constants/planet-data";

interface ModelProps {
  onClick?: () => void;
  speedMultiplier?: number;
  isMarked?: boolean;
}

function assignPolarUVs(geometry: THREE.RingGeometry, innerRadius: number, outerRadius: number) {
  const pos = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  if (!pos || !uv) return;

  const v3 = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i);
    // U (radial): Map the distance from center to 0-1
    const u = (v3.length() - innerRadius) / (outerRadius - innerRadius);
    // V (wrap): Map the angle (atan2) to 0-1
    const v = (Math.atan2(v3.y, v3.x) / (Math.PI * 2)) + 0.5;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
}

export function SaturnModel({ onClick, speedMultiplier = 1, isMarked = false }: ModelProps) {
  const modelRef = useRef<THREE.Mesh>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);
  const selectionRingRef = useRef<THREE.Mesh>(null!);
  const [isHovered, setIsHovered] = useState(false);

  const [map, ringMap] = useTexture([modelMap.src, ringMapTexture.src]);

  useMemo(() => {
    if (ringMap) {
      ringMap.wrapS = THREE.ClampToEdgeWrapping;
      ringMap.wrapT = THREE.RepeatWrapping;
    }
  }, [ringMap]);

  const radius = PLANET_DATA.Saturn.radius;
  // Rings end at radius * 2.5, so hit-box covers that system
  const interactionRadius = radius * 2.6;

  useFrame((state, delta) => {
    modelRef.current.rotation.y += delta * PLANET_DATA.Saturn.rotationSpeed * speedMultiplier;
    ringRef.current.rotation.z +=
      delta * (PLANET_DATA.Saturn.rotationSpeed * 0.5) * speedMultiplier;

    if (selectionRingRef.current) {
      selectionRingRef.current.lookAt(state.camera.position);
      const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.05;
      selectionRingRef.current.scale.set(scale, scale, 1);
    }
  });

  return (
    <group rotation={[0, 0, PLANET_DATA.Saturn.axialTilt]}>
      {/* Visual Saturn Globe */}
      <mesh ref={modelRef}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshPhongMaterial map={map} />
      </mesh>

      {/* Visual Saturn Rings */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry
          ref={(geom) => {
            if (geom) {
              assignPolarUVs(geom, radius * 1.2, radius * 2.5);
            }
          }}
          args={[
            radius * 1.2,
            radius * 2.5,
            64,
          ]}
        />
        <meshBasicMaterial
          map={ringMap}
          alphaMap={ringMap}
          transparent={true}
          opacity={0.8}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Selection / Hover Indicator Ring outside the Saturn Ring System */}
      {(isHovered || isMarked) && (
        <mesh ref={selectionRingRef}>
          <ringGeometry args={[radius * 2.7, radius * 2.7 + Math.max(radius * 0.15, 0.06), 64]} />
          <meshBasicMaterial
            color={isMarked ? "#f97316" : "#ffffff"}
            side={THREE.DoubleSide}
            transparent
            opacity={isMarked ? 0.8 : 0.4}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Invisible Interactive Hit-box covering globe and rings */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
          setIsHovered(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "auto";
          setIsHovered(false);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.();
        }}
      >
        <sphereGeometry args={[interactionRadius, 32, 32]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
