// SCAFFOLD (5 Dec 2026): type-checked only, never rendered yet. The cinematic overhaul (next session) proves it
// with a 1/4-res contact sheet before any scene depends on it.
// Real 3D stage for the teaser's hardware (laptop, PC, phone, tool cards): WebGL through
// @remotion/three, never 3D faked from CSS layers. A procedural softbox room (three's RoomEnvironment,
// pre-filtered once) gives the glass and aluminium real reflections; a warm key light casts soft
// shadows onto an invisible floor, a cool rim light draws the edge highlight, and a blurred contact
// shadow sits under every object. Everything is a pure function of the frame (no clocks, no useFrame
// state), so any frame renders the same on every machine.
import React, { useEffect, useMemo } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Pre-filtered softbox environment: reflections only (the page background stays the studio canvas). */
const Softbox: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
    scene.environment = env;
    scene.environmentIntensity = intensity;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, intensity]);
  return null;
};

/** Key (warm, soft shadows), fill and rim (cool, from behind) in studio proportions. */
export const StudioLights: React.FC<{ keyPos?: [number, number, number]; rim?: number }> = ({
  keyPos = [-4, 7, 5],
  rim = 2.4,
}) => (
  <>
    <ambientLight intensity={0.25} />
    <directionalLight
      position={keyPos}
      intensity={2.2}
      color="#FFF4EA"
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-6}
      shadow-camera-right={6}
      shadow-camera-top={6}
      shadow-camera-bottom={-6}
      shadow-radius={8}
      shadow-bias={-0.0004}
    />
    <directionalLight position={[5, 2.5, 3]} intensity={0.55} color="#EEF2FF" />
    <directionalLight position={[2, 4, -7]} intensity={rim} color="#DDE8FF" />
  </>
);

/** Invisible floor that only shows shadows (the key light's) on the #F5F5F7 studio canvas. */
export const ShadowFloor: React.FC<{ y?: number; opacity?: number }> = ({ y = 0, opacity = 0.22 }) => (
  <mesh rotation-x={-Math.PI / 2} position-y={y} receiveShadow>
    <planeGeometry args={[60, 60]} />
    <shadowMaterial transparent opacity={opacity} />
  </mesh>
);

/** Tight, dark contact shadow right under an object: a radial gradient on a flat quad. */
export const ContactShadow: React.FC<{ w: number; d: number; y?: number; opacity?: number }> = ({
  w,
  d,
  y = 0.002,
  opacity = 0.55,
}) => {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    r.addColorStop(0, "rgba(10,10,14,1)");
    r.addColorStop(0.45, "rgba(10,10,14,0.55)");
    r.addColorStop(1, "rgba(10,10,14,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} renderOrder={-1}>
      <planeGeometry args={[w, d]} />
      <meshBasicMaterial map={tex} transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
};

export type CameraSpec = { pos: [number, number, number]; look: [number, number, number]; fov?: number };

const Camera: React.FC<CameraSpec> = ({ pos, look, fov = 30 }) => {
  const { camera } = useThree();
  camera.position.set(...pos);
  (camera as THREE.PerspectiveCamera).fov = fov;
  camera.lookAt(...look);
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

/**
 * One WebGL canvas (keep a scene to one: Chrome allows about 16 contexts per page). Transparent, so
 * the studio canvas, grid and grain of the 2D layer show around the hardware.
 */
export const Stage3D: React.FC<{
  width: number;
  height: number;
  camera: CameraSpec;
  envIntensity?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({ width, height, camera, envIntensity = 1, children, style }) => (
  <ThreeCanvas
    width={width}
    height={height}
    shadows="soft"
    dpr={1}
    gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
    style={{ position: "absolute", inset: 0, ...style }}
    onCreated={({ gl }) => {
      gl.toneMapping = THREE.ACESFilmicToneMapping;
      gl.toneMappingExposure = 1.05;
      gl.outputColorSpace = THREE.SRGBColorSpace;
      gl.setClearColor(0x000000, 0);
    }}
  >
    <Camera {...camera} />
    <Softbox intensity={envIntensity} />
    {children}
  </ThreeCanvas>
);
