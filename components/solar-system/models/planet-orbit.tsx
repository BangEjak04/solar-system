import { Line } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { ReactNode, useMemo, useRef, useEffect } from "react";
import { Group } from "three";

interface ModelProps {
  orbitRadius: number;
  orbitSpeed: number;
  initialAngle?: number;
  showOrbitLine?: boolean;
  speedMultiplier?: number;
  children: ReactNode;
  onRegisterRef?: (group: Group) => void;
}

const LINE_COLOR = "#FFF";
const LINE_WIDTH = 0.4;
const LINE_OPACITY = 0.3;

export default function PlanetOrbit({
  orbitRadius,
  orbitSpeed,
  initialAngle = 0,
  showOrbitLine = true,
  speedMultiplier = 1,
  children,
  onRegisterRef,
}: ModelProps) {
  const orbitGroupRef = useRef<Group>(null!);
  const angleRef = useRef(initialAngle);

  useEffect(() => {
    if (orbitGroupRef.current && onRegisterRef) {
      onRegisterRef(orbitGroupRef.current);
    }
  }, [onRegisterRef]);

  useFrame((_, delta) => {
    angleRef.current += delta * orbitSpeed * speedMultiplier;
    if (orbitGroupRef.current) {
      orbitGroupRef.current.position.x =
        Math.cos(angleRef.current) * orbitRadius;
      orbitGroupRef.current.position.z =
        Math.sin(angleRef.current) * orbitRadius;
    }
  });

  const orbitPoints = useMemo(() => {
    const pts: [number, number, number][] = [];
    const segments = 128;
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      pts.push([
        Math.cos(angle) * orbitRadius,
        0,
        Math.sin(angle) * orbitRadius,
      ]);
    }
    return pts;
  }, [orbitRadius]);

  return (
    <>
      {showOrbitLine && (
        <Line
          points={orbitPoints}
          color={LINE_COLOR}
          lineWidth={LINE_WIDTH}
          transparent
          opacity={LINE_OPACITY}
        />
      )}
      <group ref={orbitGroupRef}>{children}</group>
    </>
  );
}
