"use client";

import type { ClusterId, Palette } from "./types";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";

type Props = {
  activeCluster: ClusterId | null;
  palette: Palette;
  /** Multiplier for point-cloud spread (cluster “size” in space). Default 1. */
  clusterSpreadMultiplier?: number;
};

type PointsRefs = Record<ClusterId, THREE.Points | null>;

// Pentagon layout: 5 clusters evenly spaced in XZ plane, radius 4.2, center Y=1.9
const R = 4.0;
const clusterCenters: Record<ClusterId, [number, number, number]> = {
  education: [0.0, 1.9, R], // front (0°)
  experience: [R * 0.95, 1.9, R * 0.31], // right-front (72°)
  research: [R * 0.59, 1.9, -R * 0.81], // right-back (144°)
  projects: [-R * 0.59, 1.9, -R * 0.81], // left-back (216°)
  interests: [-R * 0.95, 1.9, R * 0.31], // left-front (288°)
};

// Fixed pillar colors (requested: green, blue, red, yellow).
// Mood toggle still re-tints the background cloud, but pillar hues stay distinct.
const clusterColors: Record<ClusterId, string> = {
  education: "#7dc8ff", // active: lighter blue
  experience: "#00ff41", // green
  research: "#ff3b30", // red
  projects: "#ffd84d", // yellow
  interests: "#F4A6A6", // pastel coral
};
const clusterColorsDefault: Record<ClusterId, string> = {
  education: "#6ec0ff", // default: bright blue when not shining
  experience: "#00ff41",
  research: "#ff3b30",
  projects: "#ffd84d",
  interests: "#F4A6A6",
};

const cameraOffsets: Record<ClusterId, [number, number, number]> = {
  education: [0.0, 0.6, 7.2],
  experience: [0.0, 0.4, 7.2],
  research: [-1.5, -0.2, -5.4],
  projects: [-2.2, -0.4, -6.2], // front-right angle for clear yellow cluster view
  interests: [-1, 0.4, 6.2], // front-right angle for clear pastel coral cluster view
};

// Overview: camera looks at center of clusters (used when orbiting).
const overviewLookAt: [number, number, number] = [0, 1.9, 0];

function makeClusterGeometry(
  seed: number,
  center: [number, number, number],
  count: number,
  spread: number,
  includeFlickerAttrs: boolean,
) {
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

  if (includeFlickerAttrs) {
    const flickerPhase = new Float32Array(count);
    const pointAlpha = new Float32Array(count);
    let fp = seed + 999;
    const randPhase = () => {
      fp = (fp * 1664525 + 1013904223) % 4294967296;
      return (fp / 4294967296) * Math.PI * 2;
    };
    for (let i = 0; i < count; i++) {
      flickerPhase[i] = randPhase();
      pointAlpha[i] = 1;
    }
    geometry.setAttribute("flickerPhase", new THREE.BufferAttribute(flickerPhase, 1));
    geometry.setAttribute("pointAlpha", new THREE.BufferAttribute(pointAlpha, 1));
  }

  return geometry;
}

function makeClusterPointsMaterial(
  color: string,
  center: [number, number, number],
  glowColorOverride?: string,
) {
  const glowColor = glowColorOverride ?? color;
  return new THREE.ShaderMaterial({
    uniforms: {
      color: { value: new THREE.Color(color) },
      glowColor: { value: new THREE.Color(glowColor) },
      opacity: { value: 0.4 },
      pointSize: { value: 0.18 },
      scale: { value: 280 },
      clusterCenter: { value: new THREE.Vector3(...center) },
      clusterScale: { value: 1.0 },
      shine: { value: 0.0 },
    },
    vertexShader: `
      uniform float pointSize;
      uniform float scale;
      uniform vec3 clusterCenter;
      uniform float clusterScale;
      uniform float shine;
      attribute float pointAlpha;
      varying float vAlpha;
      void main() {
        vAlpha = pointAlpha;
        vec3 scaledPos = clusterCenter + (position - clusterCenter) * clusterScale;
        vec4 mvPosition = modelViewMatrix * vec4(scaledPos, 1.0);
        float dist = max(0.001, -mvPosition.z);
        float sizeMult = 1.0 + shine * 0.65;
        gl_PointSize = pointSize * scale * sizeMult / dist;
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 color;
      uniform vec3 glowColor;
      uniform float opacity;
      uniform float shine;
      varying float vAlpha;
      void main() {
        if (vAlpha < 0.02) discard;
        vec2 cxy = 2.0 * gl_PointCoord - 1.0;
        float r = length(cxy);
        if (r > 1.0) discard;
        float soft = 1.0 - smoothstep(0.55, 1.0, r);
        vec3 baseColor = min(vec3(1.0), color + vec3(0.08));
        vec3 shineColor = glowColor;
        vec3 finalColor = mix(baseColor, shineColor, shine * soft);
        float finalOpacity = opacity * vAlpha * soft * (1.0 + shine * 2.2);
        gl_FragColor = vec4(finalColor, finalOpacity);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: false,
  });
}

function clonePositions(geometry: THREE.BufferGeometry) {
  const src = geometry.attributes.position.array as Float32Array;
  return new Float32Array(src);
}

function applyPointWobble(
  geometry: THREE.BufferGeometry,
  base: Float32Array,
  elapsed: number,
  speed: number,
  amplitude: number,
) {
  const pos = geometry.attributes.position.array as Float32Array;
  const n = pos.length;
  for (let i = 0; i < n; i += 3) {
    const phase = base[i] * 0.22 + base[i + 1] * 0.17 + base[i + 2] * 0.19;
    pos[i] = base[i] + Math.sin(elapsed * speed + phase) * amplitude;
    pos[i + 1] = base[i + 1] + Math.cos(elapsed * speed * 0.88 + phase * 1.2) * amplitude * 0.85;
    pos[i + 2] = base[i + 2] + Math.sin(elapsed * speed * 0.92 + phase * 0.75) * amplitude;
  }
  geometry.attributes.position.needsUpdate = true;
}

/** Random-ish blink: each point has its own phase and rate so they pop in/out independently. */
function applyPointFlicker(geometry: THREE.BufferGeometry, t: number) {
  const phaseAttr = geometry.getAttribute("flickerPhase") as THREE.BufferAttribute | undefined;
  const alphaAttr = geometry.getAttribute("pointAlpha") as THREE.BufferAttribute | undefined;
  if (!phaseAttr || !alphaAttr) return;
  const phases = phaseAttr.array as Float32Array;
  const alphas = alphaAttr.array as Float32Array;
  const n = alphas.length;
  for (let i = 0; i < n; i++) {
    const p = phases[i];
    const w = 0.42 + (Math.sin(p * 12.9898) * 0.5 + 0.5) * 1.95;
    const s1 = Math.sin(t * w + p);
    const s2 = Math.cos(t * w * 1.31 + p * 2.17);
    const c = (s1 + s2) * 0.45;
    if (c < -0.52) alphas[i] = 0;
    else if (c < -0.12) alphas[i] = (c + 0.52) / 0.4;
    else alphas[i] = 1;
  }
  alphaAttr.needsUpdate = true;
}

function SceneContent({ activeCluster, palette, clusterSpreadMultiplier = 1 }: Props) {
  const groupRef = useRef<THREE.Group | null>(null);
  const bgPointsRef = useRef<THREE.Points | null>(null);

  const pointsRefs = useRef<PointsRefs>({
    education: null,
    experience: null,
    research: null,
    projects: null,
    interests: null,
  });

  const eduCenter = useMemo(() => new THREE.Vector3(...clusterCenters.education), []);
  const expCenter = useMemo(() => new THREE.Vector3(...clusterCenters.experience), []);
  const resCenter = useMemo(() => new THREE.Vector3(...clusterCenters.research), []);
  const projectsCenter = useMemo(() => new THREE.Vector3(...clusterCenters.projects), []);
  const intCenter = useMemo(() => new THREE.Vector3(...clusterCenters.interests), []);

  const centers = useMemo(() => {
    return {
      education: eduCenter,
      experience: expCenter,
      research: resCenter,
      projects: projectsCenter,
      interests: intCenter,
    } satisfies Record<ClusterId, THREE.Vector3>;
  }, [eduCenter, expCenter, resCenter, projectsCenter, intCenter]);

  const m = Math.min(2.4, Math.max(0.35, clusterSpreadMultiplier));

  const bgGeometry = useMemo(() => {
    return makeClusterGeometry(1337, [0, 0.9, 0], 1600, 10.5 * m, false);
  }, [m]);

  const clusterGeometries = useMemo(() => {
    const spread = 1.9 * m;
    return {
      education: makeClusterGeometry(1, clusterCenters.education, 900, spread, true),
      experience: makeClusterGeometry(2, clusterCenters.experience, 900, spread, true),
      research: makeClusterGeometry(3, clusterCenters.research, 900, spread, true),
      projects: makeClusterGeometry(4, clusterCenters.projects, 900, spread, true),
      interests: makeClusterGeometry(5, clusterCenters.interests, 900, spread, true),
    } satisfies Record<ClusterId, THREE.BufferGeometry>;
  }, [m]);

  useEffect(() => {
    return () => {
      bgGeometry.dispose();
      (Object.values(clusterGeometries) as THREE.BufferGeometry[]).forEach((g) => g.dispose());
    };
  }, [bgGeometry, clusterGeometries]);

  const wobbleBases = useMemo(
    () => ({
      bg: clonePositions(bgGeometry),
      education: clonePositions(clusterGeometries.education),
      experience: clonePositions(clusterGeometries.experience),
      research: clonePositions(clusterGeometries.research),
      projects: clonePositions(clusterGeometries.projects),
      interests: clonePositions(clusterGeometries.interests),
    }),
    [bgGeometry, clusterGeometries],
  );

  // Materials depend on palette (mood toggle).
  const { bgMat, mats } = useMemo(() => {
    const bgMatLocal = new THREE.PointsMaterial({
      color: palette.primaryDim,
      size: 0.03,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });

    return {
      bgMat: bgMatLocal,
      mats: {
        education: makeClusterPointsMaterial(
          clusterColorsDefault.education,
          clusterCenters.education,
          clusterColors.education,
        ),
        experience: makeClusterPointsMaterial(clusterColors.experience, clusterCenters.experience),
        research: makeClusterPointsMaterial(clusterColors.research, clusterCenters.research),
        projects: makeClusterPointsMaterial(clusterColors.projects, clusterCenters.projects),
        interests: makeClusterPointsMaterial(clusterColors.interests, clusterCenters.interests),
      } satisfies Record<ClusterId, THREE.ShaderMaterial>,
    };
  }, [palette]);

  const tmpLookAt = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const tmpCam = useMemo(() => new THREE.Vector3(0, 0, 0), []);
  const smoothedLookAt = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;

    // Latent drift on point positions (base positions from cache; stronger motion reads clearly on screen).
    if (bgPointsRef.current?.geometry) {
      applyPointWobble(bgPointsRef.current.geometry, wobbleBases.bg, t, 1.15, 0.14);
    }
    (Object.keys(pointsRefs.current) as ClusterId[]).forEach((id) => {
      const pts = pointsRefs.current[id];
      if (!pts?.geometry) return;
      const speeds: Record<ClusterId, number> = {
        education: 1.55,
        experience: 1.35,
        research: 1.65,
        projects: 1.42,
        interests: 1.48,
      };
      const amps: Record<ClusterId, number> = {
        education: 0.095,
        experience: 0.09,
        research: 0.105,
        projects: 0.092,
        interests: 0.088,
      };
      applyPointWobble(pts.geometry, wobbleBases[id], t, speeds[id], amps[id]);
      applyPointFlicker(pts.geometry, t);
    });

    // Mouse-reactive feel: rotate the whole latent space subtly.
    if (groupRef.current) {
      groupRef.current.rotation.x = state.pointer.y * 0.16;
      groupRef.current.rotation.y = state.pointer.x * 0.24;
    }

    // Camera: slow orbital drift in overview, cluster-specific when selected.
    if (activeCluster === null) {
      // Spherical orbit: horizontal (right-left) and vertical (up-down) for full 360° coverage.
      const radius = 9;
      const theta = t * 0.16 + 1.2 * Math.sin(t * 0.05);
      // Orbit angle: balanced between top-down and side view.
      const phi = 0.55 + 0.35 * Math.sin(t * 0.04) + 0.2 * Math.sin(t * 0.07 + 1.2);
      tmpCam.set(
        radius * Math.sin(phi) * Math.cos(theta),
        radius * Math.cos(phi) + 1.9,
        radius * Math.sin(phi) * Math.sin(theta),
      );
      tmpLookAt.set(...overviewLookAt);
    } else {
      const center = centers[activeCluster];
      const offset = cameraOffsets[activeCluster];
      tmpCam.set(center.x + offset[0], center.y + offset[1], center.z + offset[2]);
      tmpLookAt.set(center.x, center.y, center.z);
    }

    // Lerp towards target camera position for smooth transitions.
    // Smaller lerp factor = slower, smoother transitions.
    state.camera.position.lerp(tmpCam, 0.02);
    // Smoothly interpolate look direction too, so angle changes feel fluid when switching clusters.
    smoothedLookAt.lerp(tmpLookAt, 0.02);
    state.camera.lookAt(smoothedLookAt);

    // Emphasize active cluster visually, and animate cluster "breathing" in overview mode.
    const breathingPhases: Record<ClusterId, number> = {
      education: 0,
      experience: Math.PI * 0.5,
      research: Math.PI,
      projects: Math.PI * 1.5,
      interests: Math.PI * 0.25,
    };
    const shinePhases: Record<ClusterId, number> = {
      education: 0,
      experience: Math.PI * 0.5,
      research: Math.PI * 1.5,
      projects: Math.PI,
      interests: Math.PI * 0.25,
    };
    (Object.keys(pointsRefs.current) as ClusterId[]).forEach((id) => {
      const pts = pointsRefs.current[id];
      if (!pts) return;
      const mat = pts.material as THREE.ShaderMaterial;
      const isActive = activeCluster !== null && id === activeCluster;

      // In overview mode: random "breathing" cluster size and random shining per cluster.
      if (activeCluster === null) {
        if (mat.uniforms.clusterScale) {
          const breathSpeed = 0.45;
          const breath = 0.88 + 0.32 * Math.sin(t * breathSpeed + breathingPhases[id]);
          mat.uniforms.clusterScale.value = THREE.MathUtils.lerp(
            mat.uniforms.clusterScale.value,
            breath,
            0.02,
          );
        }
        if (mat.uniforms.shine) {
          const shineSpeed = 0.6;
          const shinePhase = shinePhases[id];
          const rawShine = Math.sin(t * shineSpeed + shinePhase);
          const targetShine = Math.min(1.0, Math.max(0, rawShine));
          mat.uniforms.shine.value = THREE.MathUtils.lerp(
            mat.uniforms.shine.value,
            targetShine,
            0.08,
          );
        }
      } else if (activeCluster !== null) {
        if (mat.uniforms.clusterScale) {
          mat.uniforms.clusterScale.value = THREE.MathUtils.lerp(
            mat.uniforms.clusterScale.value,
            1.0,
            0.03,
          );
        }
        if (mat.uniforms.shine) {
          mat.uniforms.shine.value = THREE.MathUtils.lerp(
            mat.uniforms.shine.value,
            0.0,
            0.05,
          );
        }
      }

      // Fade clusters smoothly instead of snapping.
      const targetOpacity = isActive ? 0.92 : 0.48;
      mat.uniforms.opacity.value = THREE.MathUtils.lerp(mat.uniforms.opacity.value, targetOpacity, 0.03);

      // Keep point size in sync with emphasis (also smoothed).
      const targetPointSize = isActive ? 0.42 : 0.24;
      mat.uniforms.pointSize.value = THREE.MathUtils.lerp(
        mat.uniforms.pointSize.value,
        targetPointSize,
        0.03,
      );
      pts.renderOrder = isActive ? 10 : 1;

      // Education: darker when default, lighter when selected.
      if (id === "education" && mat.uniforms.color) {
        const targetColor = isActive ? clusterColors.education : clusterColorsDefault.education;
        mat.uniforms.color.value.lerp(new THREE.Color(targetColor), 0.05);
      }
    });
  });

  return (
    <group ref={groupRef}>
      <points
        ref={(el) => {
          bgPointsRef.current = el as unknown as THREE.Points;
        }}
        geometry={bgGeometry}
        material={bgMat}
      />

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
        geometry={clusterGeometries.projects}
        material={mats.projects}
        ref={(el) => {
          pointsRefs.current.projects = el as unknown as THREE.Points;
        }}
      />
      <points
        geometry={clusterGeometries.interests}
        material={mats.interests}
        ref={(el) => {
          pointsRefs.current.interests = el as unknown as THREE.Points;
        }}
      />
    </group>
  );
}

export default function LatentSpaceScene({
  activeCluster,
  palette,
  clusterSpreadMultiplier = 1,
}: Props) {
  // Keep R3F props stable; otherwise re-creating inline objects can cause camera resets/jumps.
  const dprConfig = useMemo(() => [1, 2] as [number, number], []);
  const glConfig = useMemo(() => ({ antialias: true, alpha: true }), []);
  // Initial position: orbit view (no top-to-orbit motion).
  const cameraConfig = useMemo(
    () => ({ position: [6, 8.7, 0] as [number, number, number], fov: 60 }),
    [],
  );

  return (
    <Canvas
      dpr={dprConfig}
      gl={glConfig}
      camera={cameraConfig}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
      }}
    >
      <SceneContent
        activeCluster={activeCluster}
        palette={palette}
        clusterSpreadMultiplier={clusterSpreadMultiplier}
      />
    </Canvas>
  );
}

