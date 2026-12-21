"use client";

import { Component, Suspense, useMemo, type ReactNode } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

type Vec3 = [number, number, number];

interface OptionalGLBModelProps {
  src: string;
  scale?: number;
  position?: Vec3;
  rotation?: Vec3;
  fallback: ReactNode;
}

interface BoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

interface BoundaryState {
  failed: boolean;
}

const SAFE_LOCAL_GLB_PATTERN = /^\/models\/[a-z0-9._-]+\.glb$/i;

/** Catches missing or invalid optional GLB files and restores the procedural model. */
class ModelErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn("Optional ZEUS GLB model could not be loaded; using procedural fallback.", error.message);
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function LoadedGLBModel({
  src,
  scale = 1,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
}: Omit<OptionalGLBModelProps, "fallback">) {
  const gltf = useGLTF(src);
  const scene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
    return clone;
  }, [gltf.scene]);

  return <primitive object={scene} position={position} rotation={rotation} scale={scale} />;
}

export function OptionalGLBModel({
  src,
  scale,
  position,
  rotation,
  fallback,
}: OptionalGLBModelProps) {
  if (!SAFE_LOCAL_GLB_PATTERN.test(src)) {
    return <>{fallback}</>;
  }

  return (
    <ModelErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <LoadedGLBModel src={src} scale={scale} position={position} rotation={rotation} />
      </Suspense>
    </ModelErrorBoundary>
  );
}
