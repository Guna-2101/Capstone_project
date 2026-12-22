
import React from "react";
import { Canvas } from "@react-three/fiber";
import {
  Float,
  OrbitControls,
  ContactShadows,
  Environment,
  Text
} from "@react-three/drei";

function Book({ position, color = "#4ce4d2", rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh castShadow>
        <boxGeometry args={[1.1, 0.16, 0.8]} />
        <meshStandardMaterial color={color} />
      </mesh>
      <mesh position={[0, 0.095, 0]}>
        <boxGeometry args={[1.02, 0.035, 0.73]} />
        <meshStandardMaterial color="#f1e8d5" />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <boxGeometry args={[0.08, 0.025, 0.73]} />
        <meshStandardMaterial color="#d5c8ae" />
      </mesh>
    </group>
  );
}

function Pencil({ position, rotation = [0, 0, 0] }) {
  return (
    <group position={position} rotation={rotation}>
      <mesh>
        <cylinderGeometry args={[0.045, 0.045, 1.5, 12]} />
        <meshStandardMaterial color="#ffab79" />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <coneGeometry args={[0.045, 0.16, 12]} />
        <meshStandardMaterial color="#f2d3a1" />
      </mesh>
    </group>
  );
}

function Globe({ position }) {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.65, 32, 32]} />
        <meshStandardMaterial color="#247caa" roughness={0.45} />
      </mesh>
      <mesh rotation={[0.5, 0.3, 0]}>
        <torusGeometry args={[0.68, 0.035, 12, 64]} />
        <meshStandardMaterial color="#4ce4d2" />
      </mesh>
      <mesh rotation={[1.2, 0.3, 0]}>
        <torusGeometry args={[0.68, 0.025, 12, 64]} />
        <meshStandardMaterial color="#ffab79" />
      </mesh>
    </group>
  );
}

function LightBulb({ position }) {
  return (
    <group position={position}>
      <mesh>
        <sphereGeometry args={[0.38, 32, 32]} />
        <meshStandardMaterial
          color="#ffd66b"
          emissive="#ffb52e"
          emissiveIntensity={1.5}
        />
      </mesh>
      <mesh position={[0, -0.42, 0]}>
        <cylinderGeometry args={[0.16, 0.22, 0.3, 20]} />
        <meshStandardMaterial color="#a9bac8" metalness={0.6} />
      </mesh>
      <pointLight color="#ffd66b" intensity={2} distance={3} />
    </group>
  );
}

function GraduationCap({ position }) {
  return (
    <group position={position}>
      <mesh rotation={[0, 0, 0]}>
        <boxGeometry args={[1.1, 0.12, 1.1]} />
        <meshStandardMaterial color="#172b4d" />
      </mesh>
      <mesh position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.3, 0.4, 0.25, 4]} />
        <meshStandardMaterial color="#172b4d" />
      </mesh>
      <mesh position={[0.52, 0.02, 0.5]}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshStandardMaterial color="#ffab79" />
      </mesh>
    </group>
  );
}

function Laptop({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.15, 0.75, 0.08]} />
        <meshStandardMaterial color="#a9c5d8" metalness={0.65} />
      </mesh>
      <mesh position={[0, 0.45, 0.05]}>
        <boxGeometry args={[1.03, 0.62, 0.015]} />
        <meshStandardMaterial
          color="#12394b"
          emissive="#1a7182"
          emissiveIntensity={0.4}
        />
      </mesh>
      <mesh position={[0, 0.04, 0.28]} rotation={[-0.12, 0, 0]}>
        <boxGeometry args={[1.3, 0.07, 0.85]} />
        <meshStandardMaterial color="#8ca2b9" metalness={0.7} />
      </mesh>
    </group>
  );
}

function KnowledgeScene() {
  return (
    <>
      <color attach="background" args={["#17243b"]} />
      <ambientLight intensity={1.2} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={2}
        castShadow
      />

      <Float speed={1.3} rotationIntensity={0.25} floatIntensity={0.5}>
        <Book position={[-1.5, 0.3, 0]} color="#4ce4d2" rotation={[0.2, 0.2, 0.2]} />
      </Float>

      <Float speed={1.5} floatIntensity={0.7}>
        <Book position={[1.5, 1.1, -0.4]} color="#ffab79" rotation={[0.3, -0.5, 0.2]} />
      </Float>

      <Float speed={1.2} floatIntensity={0.6}>
        <Pencil position={[-2.1, 1.3, 0.2]} rotation={[0.3, 0, 0.5]} />
      </Float>

      <Float speed={1.4} floatIntensity={0.5}>
        <Pencil position={[1.9, -0.5, 0.5]} rotation={[0.2, 0, -0.6]} />
      </Float>

      <Float speed={1.1} floatIntensity={0.5}>
        <Globe position={[-2, -0.7, -0.8]} />
      </Float>

      <Float speed={1.3} floatIntensity={0.5}>
        <LightBulb position={[2, 1.3, -0.5]} />
      </Float>

      <Float speed={1.5} rotationIntensity={0.4}>
        <GraduationCap position={[0, 2, -0.7]} />
      </Float>

      <Float speed={1.1} floatIntensity={0.3}>
        <Laptop position={[0, -1, 0.3]} />
      </Float>

      <Float speed={1.5} floatIntensity={0.4}>
        <mesh position={[0, 0, -1.5]}>
          <torusGeometry args={[2.5, 0.018, 12, 100]} />
          <meshStandardMaterial color="#4ce4d2" />
        </mesh>
      </Float>

      <ContactShadows
        position={[0, -2, 0]}
        opacity={0.35}
        scale={7}
        blur={2}
      />

      <Environment preset="city" />
    </>
  );
}

export default function Universe() {
  return (
    <div className="study-room-3d">
      <Canvas
        camera={{ position: [5, 4, 6], fov: 42 }}
        shadows
        dpr={[1, 2]}
      >
        <KnowledgeScene />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>

      <div className="study-room-label">
        KNOWLEDGE WORLD
      </div>
    </div>
  );
}
