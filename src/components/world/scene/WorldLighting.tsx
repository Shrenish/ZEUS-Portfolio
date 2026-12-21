"use client";

import { Environment, Lightformer } from "@react-three/drei";

/**
 * Twilight architectural lighting with procedural IBL reflections
 * (no external HDRI network requests, 100% CSP-compliant).
 */
export function WorldLighting({ shadows = true }: { shadows?: boolean }) {
  return (
    <>
      <color attach="background" args={["#050b16"]} />
      <fog attach="fog" args={["#050b16", 34, 70]} />

      <ambientLight intensity={0.42} />
      <hemisphereLight args={["#9ac5e0", "#101e26", 0.85]} />

      {/* Cool moonlight key light */}
      <directionalLight
        position={[-10, 21, 14]}
        intensity={1.9}
        color="#e6edf5"
        castShadow={shadows}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0002}
      />

      {/* Cyan architectural rim light */}
      <directionalLight position={[12, 11, -10]} intensity={0.72} color="#35d7ff" />

      {/* Procedural IBL for realistic glass & brushed metal reflections */}
      <Environment resolution={128} frames={1}>
        <Lightformer
          form="rect"
          intensity={1.8}
          color="#a8d8f0"
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[24, 24, 1]}
        />
        <Lightformer
          form="ring"
          intensity={1.2}
          color="#35d7ff"
          position={[10, 4, -10]}
          scale={[8, 8, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.9}
          color="#f3b76a"
          position={[-10, 3, 10]}
          scale={[10, 4, 1]}
        />
      </Environment>

      {/* District warm amber & cyan accent lights */}
      <pointLight position={[0, 3.2, 1.5]} color="#35d7ff" intensity={1.05} distance={6.5} />
      <pointLight position={[0, 1.6, 1.8]} color="#f3b76a" intensity={0.85} distance={4.5} />
      <pointLight position={[-5.8, 2.0, 0.85]} color="#35d7ff" intensity={0.65} distance={5.5} />
      <pointLight position={[-3.9, 1.9, -4.65]} color="#f3b76a" intensity={0.95} distance={5.5} />
      <pointLight position={[6.05, 2.1, 0.45]} color="#f3b76a" intensity={0.75} distance={5} />
      <pointLight position={[4.85, 2.8, -4.65]} color="#35d7ff" intensity={1.15} distance={6.5} />
      <pointLight position={[7.0, 2.0, 4.45]} color="#f3b76a" intensity={0.95} distance={5.5} />
    </>
  );
}
