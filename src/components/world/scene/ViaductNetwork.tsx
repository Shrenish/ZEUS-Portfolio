"use client";

import * as THREE from "three";
import { useEffect, useMemo } from "react";

type Vec3 = [number, number, number];

function CurvedViaduct({
  points,
  width = 0.56,
  pierCount = 4,
}: {
  points: Vec3[];
  width?: number;
  pierCount?: number;
}) {
  const { deckGeo, railLeftGeo, railRightGeo, piers } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(
      points.map((p) => new THREE.Vector3(...p))
    );

    const deck = new THREE.TubeGeometry(curve, 40, width * 0.5, 6, false);
    deck.scale(1, 0.22, 1);

    const leftPts: THREE.Vector3[] = [];
    const rightPts: THREE.Vector3[] = [];
    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i <= 32; i += 1) {
      const t = i / 32;
      const pt = curve.getPoint(t);
      const tangent = curve.getTangent(t).normalize();
      const side = new THREE.Vector3().crossVectors(tangent, up).normalize();
      leftPts.push(
        pt.clone().addScaledVector(side, width * 0.52).add(new THREE.Vector3(0, 0.14, 0))
      );
      rightPts.push(
        pt.clone().addScaledVector(side, -width * 0.52).add(new THREE.Vector3(0, 0.14, 0))
      );
    }

    const railLeft = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(leftPts),
      32,
      0.026,
      6,
      false
    );
    const railRight = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(rightPts),
      32,
      0.026,
      6,
      false
    );

    const pierList: Vec3[] = [];
    for (let i = 1; i <= pierCount; i += 1) {
      const t = i / (pierCount + 1);
      const p = curve.getPoint(t);
      pierList.push([p.x, p.y / 2 - 0.1, p.z]);
    }

    return { deckGeo: deck, railLeftGeo: railLeft, railRightGeo: railRight, piers: pierList };
  }, [points, width, pierCount]);

  useEffect(() => {
    return () => {
      deckGeo.dispose();
      railLeftGeo.dispose();
      railRightGeo.dispose();
    };
  }, [deckGeo, railLeftGeo, railRightGeo]);

  return (
    <group>
      <mesh geometry={deckGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#36434d" roughness={0.85} metalness={0.15} />
      </mesh>
      <mesh geometry={railLeftGeo}>
        <meshStandardMaterial color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.65} />
      </mesh>
      <mesh geometry={railRightGeo}>
        <meshStandardMaterial color="#35d7ff" emissive="#35d7ff" emissiveIntensity={0.65} />
      </mesh>
      {piers.map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow receiveShadow>
          <cylinderGeometry args={[0.14, 0.19, 0.95, 10]} />
          <meshStandardMaterial color="#6b7780" roughness={0.82} metalness={0.12} />
        </mesh>
      ))}
    </group>
  );
}

export function ViaductNetwork() {
  return (
    <group>
      {/* Central ring road around ZEUS Central */}
      <mesh position={[0, 0.25, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[2.55, 3.05, 64]} />
        <meshStandardMaterial color="#2d3740" roughness={0.88} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.26, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.52, 2.57, 64]} />
        <meshBasicMaterial color="#35d7ff" transparent opacity={0.55} side={THREE.DoubleSide} />
      </mesh>

      {/* Tiered stone retaining wall around Central HQ plateau */}
      <mesh position={[0, 0.14, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.22, 3.42, 0.28, 48, 1, true]} />
        <meshStandardMaterial color="#6b767e" roughness={0.86} side={THREE.DoubleSide} />
      </mesh>

      {/* Tiered stone retaining wall beneath Research Observatory cliff */}
      <mesh position={[4.85, 0.42, -4.65]} receiveShadow castShadow>
        <cylinderGeometry args={[2.08, 2.38, 0.65, 24, 1, true]} />
        <meshStandardMaterial color="#59646d" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>

      {/* Curved elevated viaducts matching the reference island */}
      <CurvedViaduct
        points={[
          [-2.6, 0.34, 0.3],
          [-4.1, 0.56, 0.75],
          [-5.6, 0.34, 0.85],
        ]}
        pierCount={3}
      />
      <CurvedViaduct
        points={[
          [-1.9, 0.34, -2.0],
          [-3.0, 0.52, -3.4],
          [-3.9, 0.34, -4.5],
        ]}
        pierCount={3}
      />
      <CurvedViaduct
        points={[
          [2.1, 0.34, -1.9],
          [3.6, 0.68, -3.3],
          [4.8, 0.78, -4.5],
        ]}
        pierCount={4}
      />
      <CurvedViaduct
        points={[
          [1.6, 0.34, 2.2],
          [4.2, 0.54, 3.3],
          [6.8, 0.34, 4.35],
        ]}
        pierCount={4}
      />
    </group>
  );
}
