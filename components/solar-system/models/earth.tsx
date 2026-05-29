import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";

import EarthDayMap from "@/public/textures/2k_earth_daymap.jpg";
import EarthNightMap from "@/public/textures/2k_earth_nightmap.jpg";
import EarthNormalMap from "@/public/textures/2k_earth_normal_map.jpg";
import EarthSpecularMap from "@/public/textures/2k_earth_specular_map.jpg";
import EarthCloudsMap from "@/public/textures/2k_earth_clouds.jpg";
import { PLANET_DATA } from "@/constants/planet-data";
import { MoonModel } from "./moon";

// Shader untuk atmosfer glow
const atmosphereVertexShader = `
  varying vec3 vNormal;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const atmosphereFragmentShader = `
  varying vec3 vNormal;
  void main() {
    float intensity = pow(0.6 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 2.0);
    gl_FragColor = vec4(0.3, 0.6, 1.0, 1.0) * intensity;
  }
`;

interface ModelProps {
  onClick?: () => void;
  showMoon?: boolean;
  speedMultiplier?: number;
  isMarked?: boolean;
  showOrbits?: boolean;
}

export function EarthModel({
  onClick,
  showMoon = true,
  speedMultiplier = 1,
  isMarked = false,
  showOrbits = true,
}: ModelProps) {
  const earthRef = useRef<THREE.Mesh>(null!);
  const cloudRef = useRef<THREE.Mesh>(null!);
  const atmosphereRef = useRef<THREE.Mesh>(null!);
  const selectionRingRef = useRef<THREE.Mesh>(null!);
  const [isHovered, setIsHovered] = useState(false);

  const [day, night, normal, specular, clouds] = useTexture([
    EarthDayMap.src,
    EarthNightMap.src,
    EarthNormalMap.src,
    EarthSpecularMap.src,
    EarthCloudsMap.src,
  ]);

  const radius = PLANET_DATA.Earth.radius;
  const interactionRadius = Math.max(radius * 1.6, 0.6);

  useFrame((state, delta) => {
    earthRef.current.rotation.y += delta * PLANET_DATA.Earth.rotationSpeed * speedMultiplier;
    cloudRef.current.rotation.y +=
      delta * PLANET_DATA.Earth.rotationSpeed * 1.1 * speedMultiplier;

    if (selectionRingRef.current) {
      selectionRingRef.current.lookAt(state.camera.position);
      const scale = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.05;
      selectionRingRef.current.scale.set(scale, scale, 1);
    }
  });

  return (
    <group rotation={[0, 0, PLANET_DATA.Earth.axialTilt]}>
      {/* Visual Planet Mesh */}
      <mesh ref={earthRef}>
        <sphereGeometry args={[radius, 64, 64]} />
        <meshPhongMaterial
          map={day}
          normalMap={normal}
          normalScale={new THREE.Vector2(1.5, 1.5)}
          specularMap={specular}
          specular={new THREE.Color(0x333333)}
          emissiveMap={night}
          emissive={new THREE.Color(0xffff88)}
          emissiveIntensity={0.5}
          shininess={10}
        />
      </mesh>

      {/* Awan */}
      <mesh ref={cloudRef}>
        <sphereGeometry args={[radius * 1.02, 64, 64]} />
        <meshStandardMaterial
          alphaMap={clouds}
          transparent={true}
          opacity={0.8}
          color="white"
        />
      </mesh>

      {/* Atmosfer Glow */}
      <mesh ref={atmosphereRef} scale={1.1}>
        <sphereGeometry args={[radius, 64, 64]} />
        <shaderMaterial
          vertexShader={atmosphereVertexShader}
          fragmentShader={atmosphereFragmentShader}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
          transparent={true}
          opacity={0.4}
        />
      </mesh>

      {/* Selection / Hover Indicator Ring */}
      {(isHovered || isMarked) && (
        <mesh ref={selectionRingRef}>
          <ringGeometry args={[radius * 1.3, radius * 1.3 + Math.max(radius * 0.15, 0.06), 64]} />
          <meshBasicMaterial
            color={isMarked ? "#f97316" : "#ffffff"}
            side={THREE.DoubleSide}
            transparent
            opacity={isMarked ? 0.8 : 0.4}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Invisible Interactive Hit-box */}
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

      {showMoon && (
        <MoonModel speedMultiplier={speedMultiplier} showOrbits={showOrbits} />
      )}
    </group>
  );
}
