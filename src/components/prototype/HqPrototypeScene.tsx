"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef } from "react";

export type CameraPreset = "threeQuarter" | "aerial" | "side" | "closeup";
export type LightingMode = "cinematic" | "neutral";

const CAMERA_PRESETS: Record<
  CameraPreset,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  threeQuarter: { pos: [7.5, 5.2, 8.8], target: [0, 1.3, 0] },
  aerial: { pos: [6.0, 11.5, 8.5], target: [0, 0.8, 0] },
  side: { pos: [10.5, 3.2, 0.5], target: [0, 1.4, 0] },
  closeup: { pos: [2.8, 2.2, 4.4], target: [0, 1.5, 1.2] },
};

function PrototypeTerrain() {
  const geom = useMemo(() => {
    const plane = new THREE.PlaneGeometry(16, 14, 64, 56);
    plane.rotateX(-Math.PI / 2);
    const pos = plane.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const grass = new THREE.Color("#2e4a3c");
    const stone = new THREE.Color("#434e57");
    const sand = new THREE.Color("#a89270");
    const c = new THREE.Color();

    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const r = Math.hypot(x / 6.8, z / 5.8);
      let y = -0.8;
      if (r < 1.0) {
        const edge = THREE.MathUtils.smoothstep(1.0 - r, 0, 0.25);
        y = -0.8 + edge * 0.82;
        if (Math.hypot(x, z) < 3.6) {
          y = Math.max(y, 0.04);
        }
      }
      pos.setY(i, y);
      if (y < -0.15) c.copy(stone);
      else if (y < 0.02) c.copy(sand);
      else c.copy(grass);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    plane.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    plane.computeVertexNormals();
    return plane;
  }, []);

  useEffect(() => () => geom.dispose(), [geom]);

  return (
    <group>
      <mesh geometry={geom} receiveShadow castShadow>
        <meshStandardMaterial vertexColors roughness={0.92} metalness={0.05} />
      </mesh>
      {/* Coastal ocean plane */}
      <mesh position={[0, -0.75, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#071524" metalness={0.45} roughness={0.22} />
      </mesh>
      {/* Coastal road & curb */}
      <mesh position={[0, 0.06, 3.85]} receiveShadow>
        <boxGeometry args={[11.5, 0.06, 1.15]} />
        <meshStandardMaterial color="#2b353e" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.095, 3.85]}>
        <boxGeometry args={[10.8, 0.01, 0.04]} />
        <meshStandardMaterial color="#cfd8df" roughness={0.9} />
      </mesh>
    </group>
  );
}

function DetailedZeusHQ({ cinematic }: { cinematic: boolean }) {
  const amberIntensity = cinematic ? 1.15 : 0.35;

  return (
    <group position={[0, 0.05, 0]}>
      {/* Stepped stone plinth & entrance steps */}
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.24, 4.6]} />
        <meshStandardMaterial color="#7d878f" roughness={0.78} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.8, 0.12, 4.0]} />
        <meshStandardMaterial color="#949ea6" roughness={0.72} metalness={0.1} />
      </mesh>
      {/* Entrance stairs */}
      <mesh position={[0, 0.18, 2.25]} castShadow receiveShadow>
        <boxGeometry args={[1.8, 0.12, 0.45]} />
        <meshStandardMaterial color="#949ea6" roughness={0.75} />
      </mesh>

      {/* Recessed warm interior core (Ground & 1st Floor) */}
      <mesh position={[0, 0.92, -0.1]}>
        <boxGeometry args={[3.5, 1.15, 2.5]} />
        <meshStandardMaterial
          color="#f3b76a"
          emissive="#f3b76a"
          emissiveIntensity={amberIntensity}
          roughness={0.6}
        />
      </mesh>

      {/* Real architectural glass curtain wall */}
      <mesh position={[0, 0.95, -0.1]} castShadow>
        <boxGeometry args={[3.85, 1.22, 2.85]} />
        <meshPhysicalMaterial
          color="#4d6e85"
          metalness={0.15}
          roughness={0.12}
          transmission={0.45}
          thickness={0.4}
          ior={1.5}
          transparent
          opacity={0.72}
        />
      </mesh>

      {/* Vertical brushed-steel mullions around curtain wall */}
      {[-1.85, -1.25, -0.65, 0.65, 1.25, 1.85].map((x) => (
        <mesh key={`m-f-${x}`} position={[x, 0.95, 1.33]} castShadow>
          <boxGeometry args={[0.06, 1.24, 0.08]} />
          <meshStandardMaterial color="#b4c0c7" metalness={0.78} roughness={0.28} />
        </mesh>
      ))}
      {[-1.85, -1.25, -0.65, 0.65, 1.25, 1.85].map((x) => (
        <mesh key={`m-b-${x}`} position={[x, 0.95, -1.53]} castShadow>
          <boxGeometry args={[0.06, 1.24, 0.08]} />
          <meshStandardMaterial color="#b4c0c7" metalness={0.78} roughness={0.28} />
        </mesh>
      ))}

      {/* Structural limestone corner piers */}
      {[
        [-1.92, 0.96, 1.32],
        [1.92, 0.96, 1.32],
        [-1.92, 0.96, -1.52],
        [1.92, 0.96, -1.52],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 1.28, 0.24]} />
          <meshStandardMaterial color="#e6edf5" roughness={0.62} metalness={0.08} />
        </mesh>
      ))}

      {/* Cantilevered floor slab & terrace */}
      <mesh position={[0, 1.62, -0.05]} castShadow receiveShadow>
        <boxGeometry args={[4.25, 0.14, 3.25]} />
        <meshStandardMaterial color="#d4dde4" roughness={0.55} metalness={0.18} />
      </mesh>
      {/* Subtle cyan architectural cornice line */}
      <mesh position={[0, 1.62, 1.58]}>
        <boxGeometry args={[4.26, 0.035, 0.02]} />
        <meshStandardMaterial
          color="#35d7ff"
          emissive="#35d7ff"
          emissiveIntensity={cinematic ? 0.75 : 0.15}
        />
      </mesh>

      {/* Upper executive level (asymmetric setback) */}
      <mesh position={[-0.25, 2.08, -0.2]}>
        <boxGeometry args={[2.5, 0.72, 1.9]} />
        <meshStandardMaterial
          color="#f3b76a"
          emissive="#f3b76a"
          emissiveIntensity={amberIntensity * 0.85}
        />
      </mesh>
      <mesh position={[-0.25, 2.1, -0.2]} castShadow>
        <boxGeometry args={[2.8, 0.78, 2.18]} />
        <meshPhysicalMaterial
          color="#587b94"
          metalness={0.18}
          roughness={0.12}
          transmission={0.4}
          transparent
          opacity={0.74}
        />
      </mesh>

      {/* Roof crown & skylight frame */}
      <mesh position={[-0.25, 2.54, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[3.05, 0.12, 2.4]} />
        <meshStandardMaterial color="#2b3a47" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[-0.25, 2.66, -0.2]}>
        <boxGeometry args={[1.6, 0.12, 1.2]} />
        <meshPhysicalMaterial
          color="#7be8ff"
          emissive="#27c7c1"
          emissiveIntensity={cinematic ? 0.45 : 0.1}
          roughness={0.12}
          metalness={0.3}
          transparent
          opacity={0.85}
        />
      </mesh>

      {/* Entrance plaza fountain */}
      <mesh position={[0, 0.36, 2.65]} castShadow receiveShadow>
        <cylinderGeometry args={[0.52, 0.58, 0.12, 32]} />
        <meshStandardMaterial color="#b4c0c7" roughness={0.45} metalness={0.22} />
      </mesh>
      <mesh position={[0, 0.43, 2.65]}>
        <cylinderGeometry args={[0.42, 0.42, 0.04, 32]} />
        <meshStandardMaterial
          color="#35d7ff"
          emissive="#27c7c1"
          emissiveIntensity={cinematic ? 0.85 : 0.2}
          roughness={0.15}
        />
      </mesh>
    </group>
  );
}

function CameraController({ preset }: { preset: CameraPreset }) {
  const { camera } = useThree();
  const targetVec = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].target));
  const posVec = useRef(new THREE.Vector3(...CAMERA_PRESETS[preset].pos));

  useEffect(() => {
    targetVec.current.set(...CAMERA_PRESETS[preset].target);
    posVec.current.set(...CAMERA_PRESETS[preset].pos);
  }, [preset]);

  useFrame((_, delta) => {
    camera.position.lerp(posVec.current, 1 - Math.exp(-delta * 4.5));
    camera.lookAt(targetVec.current);
  });

  return <OrbitControls enableDamping dampingFactor={0.08} maxPolarAngle={Math.PI / 2.1} />;
}

export default function HqPrototypeScene({
  preset,
  lighting,
}: {
  preset: CameraPreset;
  lighting: LightingMode;
}) {
  const cinematic = lighting === "cinematic";

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: CAMERA_PRESETS.threeQuarter.pos, fov: 36 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = cinematic ? 1.15 : 1.0;
      }}
    >
      <color attach="background" args={[cinematic ? "#050b16" : "#c8d2dc"]} />
      <ambientLight intensity={cinematic ? 0.38 : 0.85} />
      <directionalLight
        position={[-8, 14, 10]}
        intensity={cinematic ? 1.8 : 2.1}
        color={cinematic ? "#e6edf5" : "#ffffff"}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      {cinematic && (
        <directionalLight position={[10, 6, -8]} intensity={0.65} color="#35d7ff" />
      )}

      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={cinematic ? 1.6 : 1.2}
          color={cinematic ? "#9fd3ee" : "#ffffff"}
          position={[0, 10, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[18, 18, 1]}
        />
      </Environment>

      <Suspense fallback={null}>
        <PrototypeTerrain />
        <DetailedZeusHQ cinematic={cinematic} />
        <CameraController preset={preset} />
      </Suspense>
    </Canvas>
  );
}
