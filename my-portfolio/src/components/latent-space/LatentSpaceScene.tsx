"use client";

import type { ClusterId, Palette } from "./types";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";

type Props = {
  activeCluster: ClusterId;
  palette: Palette;
};

type PointsRefs = Record<ClusterId, THREE.Points | null>;

const clusterCenters: Record<ClusterId, [number, number, number]> = {
  education: [-3.2, 1.4, 0.0],
  experience: [3.2, 1.4, 0.0],
  research: [0.0, 1.4, -3.2],
  art: [0.0, 1.4, 3.2],
};

const cameraOffsets: Record<ClusterId, [number, number, number]> = {
  education: [0.0, 0.6, 7.2],
  experience: [0.0, 0.4, 7.2],
  research: [0.0, 0.5, 7.2],
  art: [0.0, 0.5, 7.2],
};

function makeClusterGeometry(seed: number, center: [number, number, number], count: number, spread: number) {
  // Simple deterministic-ish RNG so the scene is stable across reloads.
  let t = seed;
  const rand = () => {
    t = (t * 1664525 + 1013904223) % 4294967296;
    return t / 4294967296;
  };

  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const ix = i * 3;

    // Roughly spherical distribution (not uniform, but good-looking for MVP).
    const u = rand() * 2 - 1; // [-1, 1]
    const theta = rand() * Math.PI * 2;
    const r = Math.pow(rand(), 0.35) * spread;

    const x = center[0] + r * Math.sqrt(1 - u * u) * Math.cos(theta);
    const y = center[1] + r * u;
    const z = center[2] + r * Math.sin(theta);

    positions[ix + 0] = x;
    positions[ix + 1] = y;
    positions[ix + 2] = z;
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  return geometry;
}

function SceneContent({ activeCluster, palette }: Props) {
  const groupRef = useRef<THREE.Group | null>(null);

  const pointsRefs = useRef<PointsRefs>({
    education: null,
    experience: null,
    research: null,
    art: null,
  });

  const eduCenter = useMemo(() => new THREE.Vector3(...clusterCenters.education), []);
  const expCenter = useMemo(() => new THREE.Vector3(...clusterCenters.experience), []);
  const resCenter = useMemo(() => new THREE.Vector3(...clusterCenters.research), []);
  const artCenter = useMemo(() => new THREE.Vector3(...clusterCenters.art), []);

  const centers = useMemo(() => {
    return {
      education: eduCenter,
      experience: expCenter,
      research: resCenter,
      art: artCenter,
    } satisfies Record<ClusterId, THREE.Vector3>;
  }, [eduCenter, expCenter, resCenter, artCenter]);

  const bgGeometry = useMemo(() => {
    return makeClusterGeometry(1337, [0, 0.9, 0], 1600, 10.5);
  }, []);

  const clusterGeometries = useMemo(() => {
    return {
      education: makeClusterGeometry(1, clusterCenters.education, 900, 1.9),
      experience: makeClusterGeometry(2, clusterCenters.experience, 900, 1.9),
      research: makeClusterGeometry(3, clusterCenters.research, 900, 1.9),
      art: makeClusterGeometry(4, clusterCenters.art, 900, 1.9),
    } satisfies Record<ClusterId, THREE.BufferGeometry>;
  }, []);

  // Materials depend on palette (mood toggle).
  const { bgMat, mats } = useMemo(() => {
    const bgMatLocal = new THREE.PointsMaterial({
      color: palette.primaryDim,
      size: 0.03,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });

    const makeClusterMat = (color: string) =>
      new THREE.PointsMaterial({
        color,
        size: 0.04,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      });

    return {
      bgMat: bgMatLocal,
      mats: {
        education: makeClusterMat(palette.primary),
        // experience is treated as the "secondary" pillar for MVP.
        experience: makeClusterMat(palette.secondary),
        research: makeClusterMat(palette.primary),
        art: makeClusterMat(palette.secondary),
      } satisfies Record<ClusterId, THREE.PointsMaterial>,
    };
  }, [palette]);

  const tmpLookAt = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const tmpCam = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  useFrame((state) => {
    // Mouse-reactive feel: rotate the whole latent space subtly.
    if (groupRef.current) {
      groupRef.current.rotation.x = state.pointer.y * 0.16;
      groupRef.current.rotation.y = state.pointer.x * 0.24;
    }

    // Camera "cluster pull".
    const center = centers[activeCluster];
    const offset = cameraOffsets[activeCluster];
    tmpCam.set(center.x + offset[0], center.y + offset[1], center.z + offset[2]);

    // Lerp towards target camera position for smooth transitions.
    state.camera.position.lerp(tmpCam, 0.05);
    tmpLookAt.set(center.x, center.y, center.z);
    state.camera.lookAt(tmpLookAt);

    // Emphasize active cluster visually.
    (Object.keys(pointsRefs.current) as ClusterId[]).forEach((id) => {
      const pts = pointsRefs.current[id];
      if (!pts) return;
      const mat = pts.material as THREE.PointsMaterial;
      const isActive = id === activeCluster;
      mat.opacity = isActive ? 0.95 : 0.10;
      mat.size = isActive ? 0.06 : 0.038;
      mat.needsUpdate = true;
    });
  });

  return (
    <group ref={groupRef}>
      <points geometry={bgGeometry} material={bgMat} />

      <points
        geometry={clusterGeometries.education}
        material={mats.education}
        ref={(el) => {
          pointsRefs.current.education = el as unknown as THREE.Points;
        }}
      />
      <points
        geometry={clusterGeometries.experience}
        material={mats.experience}
        ref={(el) => {
          pointsRefs.current.experience = el as unknown as THREE.Points;
        }}
      />
      <points
        geometry={clusterGeometries.research}
        material={mats.research}
        ref={(el) => {
          pointsRefs.current.research = el as unknown as THREE.Points;
        }}
      />
      <points
        geometry={clusterGeometries.art}
        material={mats.art}
        ref={(el) => {
          pointsRefs.current.art = el as unknown as THREE.Points;
        }}
      />
    </group>
  );
}

export default function LatentSpaceScene({ activeCluster, palette }: Props) {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [0, 2.4, 10], fov: 60 }}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
    >
      <SceneContent activeCluster={activeCluster} palette={palette} />
    </Canvas>
  );
}

