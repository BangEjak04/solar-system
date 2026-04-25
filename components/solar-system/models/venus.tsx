import { useRef } from "react"
import * as THREE from "three"

import modelMap from "@/assets/textures/2k_venus_surface.jpg"
import { useTexture } from "@react-three/drei"
import { useFrame } from "@react-three/fiber"

export function VenusModel() {
    const modelRef = useRef<THREE.Mesh>(null!)

    const map = useTexture(modelMap.src)

    useFrame((_state, delta) => {
        modelRef.current.rotation.y += delta * 0.05
    })

    return (
        <group>
            <mesh ref={modelRef}>
                <directionalLight position={[5, 3, 5]} intensity={2} color="#ffffff" />

                {/* Cahaya Ambient untuk sisi gelap */}
                <ambientLight intensity={0.1} />

                {/* Cahaya Hemisphere untuk gradasi natural */}
                <hemisphereLight
                    color="#ffffff"
                    groundColor="#080820"
                    intensity={0.3}
                />
                <sphereGeometry args={[2, 64, 64]} />
                <meshPhongMaterial
                    map={map}
                />
            </mesh>
        </group>
    )
}