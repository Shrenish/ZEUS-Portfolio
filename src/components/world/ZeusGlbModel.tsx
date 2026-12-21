"use client";

import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { useGLTF } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { logGlbVerification } from "@/hooks/useZeusGlbDiagnostics";
import { WORLD_GLB_ASSETS } from "@/data/zeus-world";

interface ZeusGlbModelProps {
  path: string;
  label: string;
  onClick?: (event: ThreeEvent<MouseEvent>) => void;
  onPointerOver?: (event: ThreeEvent<PointerEvent>) => void;
  onPointerOut?: (event: ThreeEvent<PointerEvent>) => void;
}

class GlbErrorBoundary extends Component<
  { path: string; children: ReactNode },
  { error: Error | null }
> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error(`[ZEUS GLB] Failed to load ${this.props.path}:`, error);
  }

  render() {
    if (this.state.error) {
      return null;
    }
    return this.props.children;
  }
}

function LoadedZeusGlb({
  path,
  label,
  onClick,
  onPointerOver,
  onPointerOut,
}: ZeusGlbModelProps) {
  const gltf = useGLTF(path);

  const scene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return clone;
  }, [gltf.scene]);

  useEffect(() => {
    logGlbVerification(label, scene);
  }, [label, scene]);

  return (
    <primitive
      object={scene}
      position={[0, 0, 0]}
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    />
  );
}

export function ZeusGlbModel(props: ZeusGlbModelProps) {
  return (
    <GlbErrorBoundary path={props.path}>
      <Suspense fallback={null}>
        <LoadedZeusGlb {...props} />
      </Suspense>
    </GlbErrorBoundary>
  );
}

// Preload critical island base first, then districts and props
WORLD_GLB_ASSETS.forEach((asset) => {
  useGLTF.preload(asset.path);
});
