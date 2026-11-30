"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Lightformer, OrbitControls, useGLTF } from "@react-three/drei";
import gsap from "gsap";
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, type ComponentRef } from "react";
import * as THREE from "three";
import { NIGHT_GLOW, createMaterials, type MatName } from "./materials";
import { ROOM_ORDER, cutawayFor, hotspotPosition, roomById, villa, type RoomId, type ViewId } from "@/lib/villa";

export const MODEL_URL = "/models/villa.glb";

export interface SceneApi {
  orbit: (dAzimuth: number, dPolar: number) => void;
  zoom: (factor: number) => void;
}

export interface SceneProps {
  view: ViewId;
  night: boolean;
  reducedMotion: boolean;
  interactive: boolean;
  lowPower: boolean;
  active: boolean;
  labels: Record<RoomId, string>;
  apiRef: React.RefObject<SceneApi | null>;
  onSelect: (id: RoomId) => void;
  onReady: () => void;
  onUserOrbit: () => void;
}

const CUTTABLE = ["roofL0", "L1", "roofL1"];
const NO_CAST: MatName[] = ["glass", "water", "lamp", "ground", "gravel", "rug"];

/* ------------------------------------------------------------------ model */

function Villa({ view, night, reducedMotion, lowPower, onReady }: Pick<SceneProps, "view" | "night" | "reducedMotion" | "lowPower" | "onReady">) {
  const { scene } = useGLTF(MODEL_URL, false);
  const gl = useThree((s) => s.gl);
  const materials = useMemo(
    () => createMaterials(Math.min(8, gl.capabilities.getMaxAnisotropy()), lowPower ? 256 : 512),
    [gl, lowPower],
  );
  const groups = useRef(new Map<string, { meshes: THREE.Mesh[]; mats: THREE.MeshStandardMaterial[]; shown: number }>());

  useLayoutEffect(() => {
    const g = groups.current;
    g.clear();
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const [group, matName] = mesh.name.split("__") as [string, MatName];
      const base = materials[matName];
      if (!base) return;
      let mat = base;
      if (CUTTABLE.includes(group)) {
        // per-group clones so a roof can fade without fading the walls below it
        mat = base.clone();
        if (!g.has(group)) g.set(group, { meshes: [], mats: [], shown: 1 });
        const entry = g.get(group)!;
        entry.meshes.push(mesh);
        entry.mats.push(mat);
        (mat.userData as { baseOpacity: number }).baseOpacity = base.opacity;
        (mat.userData as { baseTransparent: boolean }).baseTransparent = base.transparent;
      }
      mesh.material = mat;
      mesh.castShadow = !NO_CAST.includes(matName);
      mesh.receiveShadow = matName !== "glass" && matName !== "lamp";
      mesh.userData.matName = matName;
    });
    // pass the mutable clones to the night-time animator too
    scene.userData.groupMats = [...g.values()].flatMap((e) => e.mats);
  }, [scene, materials]);

  // cutaway: fade roofs/upper level when a room below is selected
  useEffect(() => {
    const hidden = new Set(cutawayFor(view));
    for (const [name, entry] of groups.current) {
      const target = hidden.has(name) ? 0 : 1;
      if (entry.shown === target) continue;
      const state = { v: entry.shown };
      gsap.killTweensOf(entry);
      const apply = (v: number) => {
        entry.shown = v;
        for (const mesh of entry.meshes) mesh.visible = v > 0.01;
        for (const mat of entry.mats) {
          const ud = mat.userData as { baseOpacity: number; baseTransparent: boolean };
          const fading = v < 0.999;
          mat.transparent = fading || ud.baseTransparent;
          mat.opacity = ud.baseOpacity * v;
          mat.depthWrite = !fading && !ud.baseTransparent;
          mat.needsUpdate = true;
        }
      };
      if (reducedMotion) apply(target);
      else gsap.to(state, { v: target, duration: 0.7, ease: "power2.inOut", onUpdate: () => apply(state.v), overwrite: true });
    }
  }, [view, reducedMotion, scene]);

  // signal readiness after the first frame with the model on screen
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(onReady));
    return () => cancelAnimationFrame(id);
  }, [onReady]);

  return (
    <>
      <primitive object={scene} />
      <TimeOfDay
        night={night}
        cutaway={cutawayFor(view).length > 0}
        reducedMotion={reducedMotion}
        materials={materials}
        scene={scene}
        lowPower={lowPower}
      />
    </>
  );
}

/* ------------------------------------------------------------------ light */

const DAY = {
  skyTop: new THREE.Color("#9db7cf"),
  skyHorizon: new THREE.Color("#ebe3d4"),
  fog: new THREE.Color("#e3ddd2"),
};
const NIGHT = {
  skyTop: new THREE.Color("#060a16"),
  skyHorizon: new THREE.Color("#1d2436"),
  fog: new THREE.Color("#121726"),
};

function Sky() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: DAY.skyTop.clone() }, horizon: { value: DAY.skyHorizon.clone() } },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform vec3 top; uniform vec3 horizon; varying vec3 vP;
          void main(){ float h = clamp(vP.y, -0.1, 1.0); float t = pow(max(h,0.0), 0.55);
          gl_FragColor = vec4(mix(horizon, top, t), 1.0);
          #include <colorspace_fragment>
          }`,
      }),
    [],
  );
  return (
    <mesh name="sky" material={mat} renderOrder={-1} frustumCulled={false}>
      <sphereGeometry args={[240, 32, 16]} />
    </mesh>
  );
}

// A few warm, short-range lamps (no shadows, so they are kept tight to stop light leaking through
// walls); the rest of the interior glow comes from emissive floors, plaster and glazing. The suite
// has none: its floor is level with the ground-floor roof, which an unshadowed lamp would flood.
const LIT_ROOMS = ["living", "kitchen", "entry", "study", "guest"];
const INTERIOR_LIGHTS = villa.rooms
  .filter((r) => LIT_ROOMS.includes(r.id))
  .map((r) => {
    const [x0, y0, x1, y1] = r.rect;
    const lvl = villa.levels[r.level];
    return { id: r.id, pos: [(x0 + x1) / 2, lvl.floor + lvl.height - 0.7, (y0 + y1) / 2] as [number, number, number] };
  });

function TimeOfDay({
  night,
  cutaway,
  reducedMotion,
  materials,
  scene: model,
  lowPower,
}: {
  night: boolean;
  cutaway: boolean;
  reducedMotion: boolean;
  materials: ReturnType<typeof createMaterials>;
  scene: THREE.Object3D;
  lowPower: boolean;
}) {
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const sun = useRef<THREE.DirectionalLight>(null);
  const moon = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const points = useRef<(THREE.PointLight | null)[]>([]);
  const mix = useRef({ v: night ? 1 : 0, c: cutaway ? 1 : 0 });
  const last = useRef("");
  const fog = useMemo(() => new THREE.Fog(DAY.fog.clone(), 70, 200), []);

  useEffect(() => {
    scene.fog = fog;
    return () => {
      scene.fog = null;
    };
  }, [scene, fog]);

  useEffect(() => {
    const target = { v: night ? 1 : 0, c: cutaway ? 1 : 0 };
    if (reducedMotion) {
      Object.assign(mix.current, target);
      return;
    }
    const t = gsap.to(mix.current, { ...target, duration: 1.8, ease: "power2.inOut" });
    return () => {
      t.kill();
    };
  }, [night, cutaway, reducedMotion]);

  useEffect(() => {
    const s = sun.current;
    if (!s) return;
    s.target.position.set(0, 0, 0);
    s.target.updateMatrixWorld();
  }, []);

  useFrame((_, dt) => {
    // slow drift of the pool ripples (static when the user prefers reduced motion)
    const water = materials.water.normalMap;
    if (water && !reducedMotion) {
      water.offset.x += dt * 0.012;
      water.offset.y += dt * 0.007;
    }
    const { v, c } = mix.current;
    const key = `${v.toFixed(4)}|${c.toFixed(4)}`;
    if (key === last.current) return;
    last.current = key;
    const L = THREE.MathUtils.lerp;
    // seen in section at night, the rooms are lit more softly so the cutaway does not blow out
    const cut = L(1, 0.55, c);
    if (sun.current) sun.current.intensity = L(3.0, 0, v);
    if (moon.current) moon.current.intensity = L(0, 0.5, v);
    if (hemi.current) {
      hemi.current.intensity = L(1.0, 0.22, v);
      hemi.current.color.set(v > 0.5 ? "#8ea2c8" : "#e4ebf0");
    }
    for (const p of points.current) {
      if (!p) continue;
      p.intensity = L(0, (lowPower ? 5 : 4) * cut, v);
      // lights only exist at night, so daytime shaders stay cheap
      p.visible = v > 0.01;
    }
    scene.environmentIntensity = L(0.85, 0.1, v);
    gl.toneMappingExposure = L(1.0, 1.1, v);
    const glow = (name: MatName, value: number) => {
      materials[name].emissiveIntensity = value;
      for (const m of (model.userData.groupMats ?? []) as THREE.MeshStandardMaterial[]) if (m.name === name) m.emissiveIntensity = value;
    };
    glow("lamp", L(0, 3.2, v));
    glow("glass", L(0, L(1.5, 0.35, c), v));
    glow("water", L(0, 0.55, v));
    for (const name of NIGHT_GLOW) glow(name, L(0, L(0.2, 0.07, c), v));
    fog.color.copy(DAY.fog).lerp(NIGHT.fog, v);
    const sky = scene.getObjectByName("sky") as THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | undefined;
    if (sky) {
      sky.material.uniforms.top.value.copy(DAY.skyTop).lerp(NIGHT.skyTop, v);
      sky.material.uniforms.horizon.value.copy(DAY.skyHorizon).lerp(NIGHT.skyHorizon, v);
    }
  });

  const shadowSize = lowPower ? 1024 : 2048;
  return (
    <>
      <Sky />
      <hemisphereLight ref={hemi} args={["#e4ebf0", "#a89c70", 1.0]} />
      <directionalLight
        ref={sun}
        position={[-30, 26, 34]}
        intensity={3.0}
        color="#ffe9cf"
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
        shadow-radius={2.5}
        shadow-camera-left={-36}
        shadow-camera-right={36}
        shadow-camera-top={36}
        shadow-camera-bottom={-36}
        shadow-camera-near={1}
        shadow-camera-far={140}
      />
      <directionalLight ref={moon} position={[24, 30, -20]} intensity={0} color="#9fb4ff" />
      {INTERIOR_LIGHTS.map((l, i) => (
        <pointLight
          key={l.id}
          ref={(el) => {
            points.current[i] = el;
          }}
          position={l.pos}
          visible={false}
          intensity={0}
          distance={6.5}
          decay={1.8}
          color="#ffb46a"
        />
      ))}
      <pointLight
        ref={(el) => {
          points.current[INTERIOR_LIGHTS.length] = el;
        }}
        position={[0, 2.6, 1.5]}
        visible={false}
        intensity={0}
        distance={11}
        decay={1.8}
        color="#ffc483"
      />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2.2} color="#fff4e2" position={[0, 12, 0]} rotation-x={Math.PI / 2} scale={[30, 30, 1]} />
        <Lightformer form="rect" intensity={1.1} color="#cfe0f0" position={[-20, 6, 18]} scale={[30, 10, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.6} color="#e9d8bd" position={[20, 4, -18]} scale={[30, 8, 1]} target={[0, 0, 0]} />
        {/* low horizon band: gives the glazing and the pool a readable sky reflection */}
        <Lightformer form="ring" intensity={0.9} color="#dfe6ea" position={[0, 2, 0]} rotation-x={Math.PI / 2} scale={60} />
      </Environment>
    </>
  );
}

/* ------------------------------------------------------------------ camera */

function CameraRig({
  view,
  reducedMotion,
  interactive,
  apiRef,
  onUserOrbit,
}: Pick<SceneProps, "view" | "reducedMotion" | "interactive" | "apiRef" | "onUserOrbit">) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const userMoved = useRef(false);
  const first = useRef(true);
  // portrait / narrow stages: widen the lens a little and pull back so the same composition fits
  const portrait = aspect < 1.05;
  const pullBack = portrait ? THREE.MathUtils.clamp(Math.pow(1.45 / aspect, 0.5), 1, 1.7) : aspect < 1.3 ? 1.12 : 1;

  useEffect(() => {
    const fov = portrait ? 46 : 36;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  }, [camera, portrait]);

  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const v = villa.views[view];
    const tgt = new THREE.Vector3(...v.target);
    const to = new THREE.Vector3(...v.pos).sub(tgt).multiplyScalar(pullBack).add(tgt);
    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(c.target);
    if (view === "exterior") userMoved.current = false;
    if (reducedMotion) {
      camera.position.copy(to);
      c.target.copy(tgt);
      c.update();
      first.current = false;
      return;
    }
    if (first.current) {
      // gentle establishing move on first load
      camera.position.copy(to).multiplyScalar(1.35);
      c.target.copy(tgt);
      first.current = false;
    }
    const dur = 1.7;
    gsap.to(camera.position, { x: to.x, y: to.y, z: to.z, duration: dur, ease: "power3.inOut", onUpdate: () => c.update() });
    gsap.to(c.target, { x: tgt.x, y: tgt.y, z: tgt.z, duration: dur, ease: "power3.inOut" });
  }, [view, reducedMotion, camera, pullBack]);

  useEffect(() => {
    apiRef.current = {
      orbit(dAz, dPol) {
        const c = controls.current;
        if (!c) return;
        gsap.killTweensOf(camera.position);
        gsap.killTweensOf(c.target);
        const off = camera.position.clone().sub(c.target);
        const sph = new THREE.Spherical().setFromVector3(off);
        sph.theta += dAz;
        sph.phi = THREE.MathUtils.clamp(sph.phi + dPol, 0.15, c.maxPolarAngle);
        camera.position.copy(c.target).add(new THREE.Vector3().setFromSpherical(sph));
        userMoved.current = true;
        c.update();
      },
      zoom(f) {
        const c = controls.current;
        if (!c) return;
        gsap.killTweensOf(camera.position);
        const off = camera.position.clone().sub(c.target);
        const len = THREE.MathUtils.clamp(off.length() * f, c.minDistance, c.maxDistance);
        camera.position.copy(c.target).add(off.setLength(len));
        userMoved.current = true;
        c.update();
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef, camera]);

  useFrame(() => {
    const c = controls.current;
    if (!c) return;
    c.autoRotate = view === "exterior" && !reducedMotion && !userMoved.current;
    // keep the pivot within the site
    c.target.x = THREE.MathUtils.clamp(c.target.x, -30, 30);
    c.target.y = THREE.MathUtils.clamp(c.target.y, 0, 8);
    c.target.z = THREE.MathUtils.clamp(c.target.z, -26, 26);
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={interactive}
      enableDamping
      dampingFactor={0.08}
      minDistance={4}
      maxDistance={95}
      maxPolarAngle={Math.PI * 0.47}
      autoRotateSpeed={0.35}
      screenSpacePanning
      onStart={() => {
        userMoved.current = true;
        gsap.killTweensOf(camera.position);
        if (controls.current) gsap.killTweensOf(controls.current.target);
        onUserOrbit();
      }}
    />
  );
}

/* ------------------------------------------------------------------ hotspots */

function Hotspots({ view, labels, onSelect }: Pick<SceneProps, "view" | "labels" | "onSelect">) {
  return (
    <>
      {ROOM_ORDER.map((id, i) => {
        const room = roomById(id);
        const active = view === id;
        return (
          <Html key={id} position={hotspotPosition(room)} center zIndexRange={[20, 0]} wrapperClass="hotspot-wrap">
            <button
              type="button"
              className="hotspot"
              data-active={active || undefined}
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => onSelect(id)}
            >
              <span className="hotspot-num">{i + 1}</span>
              <span className="hotspot-label">{labels[id]}</span>
            </button>
          </Html>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ canvas */

export default function Scene(props: SceneProps) {
  const { view, night, reducedMotion, interactive, lowPower, active, labels, apiRef, onSelect, onReady, onUserOrbit } = props;
  return (
    <Canvas
      className="scene-canvas"
      frameloop={active ? "always" : "never"}
      shadows="percentage"
      dpr={lowPower ? [1, 1.5] : [1, 1.75]}
      camera={{ fov: 36, near: 0.3, far: 600, position: villa.views.exterior.pos }}
      gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
      }}
    >
      <Suspense fallback={null}>
        <Villa view={view} night={night} reducedMotion={reducedMotion} lowPower={lowPower} onReady={onReady} />
        <Hotspots view={view} labels={labels} onSelect={onSelect} />
      </Suspense>
      <CameraRig view={view} reducedMotion={reducedMotion} interactive={interactive} apiRef={apiRef} onUserOrbit={onUserOrbit} />
    </Canvas>
  );
}
