"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  IcosahedronGeometry,
  MathUtils,
  Vector3,
  type Group,
  type Mesh,
} from "three";

/**
 * A slowly spinning low-poly globe with glowing route arcs between travel hubs, in the
 * tropical palette (lagoon teal sea, sand land, coral routes). Decorative only (aria-hidden).
 */

const RADIUS = 1.6;

/** Rough hub positions (lat, lon) so arcs look like real long-haul routes. */
const HUBS: Record<string, [number, number]> = {
  newYork: [40.7, -74],
  lima: [-12, -77],
  nairobi: [-1.3, 36.8],
  accra: [5.6, -0.2],
  delhi: [28.6, 77.2],
  bangkok: [13.7, 100.5],
  london: [51.5, -0.1],
  saoPaulo: [-23.5, -46.6],
};

const ROUTES: [string, string][] = [
  ["newYork", "lima"],
  ["newYork", "accra"],
  ["london", "nairobi"],
  ["london", "delhi"],
  ["delhi", "bangkok"],
  ["newYork", "saoPaulo"],
];

function toVec(lat: number, lon: number, r = RADIUS): Vector3 {
  const phi = MathUtils.degToRad(90 - lat);
  const theta = MathUtils.degToRad(lon + 180);
  return new Vector3(
    -r * Math.sin(phi) * Math.cos(theta),
    r * Math.cos(phi),
    r * Math.sin(phi) * Math.sin(theta),
  );
}

function css(name: string, fallback: string): Color {
  if (typeof window === "undefined") return new Color(fallback);
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v ? new Color(`rgb(${v.split(/\s+/).join(",")})`) : new Color(fallback);
}

/** Deterministic pseudo-random so every reload draws the same "continents". */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** A faceted sphere where some faces are sand-coloured "land" and the rest lagoon "sea". */
function useGlobeGeometry(sea: Color, land: Color) {
  return useMemo(() => {
    const geo = new IcosahedronGeometry(RADIUS, 3).toNonIndexed();
    const pos = geo.getAttribute("position");
    const colors: number[] = [];
    const rand = rng(11);
    const seeds = Array.from({ length: 9 }, () =>
      new Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize(),
    );
    const v = new Vector3();
    for (let i = 0; i < pos.count; i += 3) {
      v.set(0, 0, 0);
      for (let k = 0; k < 3; k++)
        v.add(new Vector3(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k)));
      v.normalize();
      const isLand = seeds.some((s) => s.dot(v) > 0.86) && rand() > 0.15;
      const c = isLand ? land : sea;
      for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute("color", new Float32BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [sea, land]);
}

/** A route arc that draws itself from origin to destination, holds, then redraws. */
function Arc({
  from,
  to,
  color,
  offset,
  animate,
}: {
  from: Vector3;
  to: Vector3;
  color: Color;
  offset: number;
  animate: boolean;
}) {
  const curve = useMemo(() => {
    const mid = from.clone().add(to).multiplyScalar(0.5);
    const lift = RADIUS + from.distanceTo(to) * 0.45;
    mid.normalize().multiplyScalar(lift);
    return new CatmullRomCurve3([from, mid, to]);
  }, [from, to]);
  const tube = useRef<Mesh>(null);
  const dot = useRef<Mesh>(null);

  useFrame(({ clock }) => {
    // 0..1 draws the arc, 1..1.6 holds it fully drawn, then it starts again.
    const cycle = animate ? (clock.getElapsedTime() * 0.22 + offset) % 1.6 : 1;
    const drawn = Math.min(cycle, 1);
    const geo = tube.current?.geometry;
    if (geo?.index) {
      const count = Math.max(6, Math.floor((geo.index.count * drawn) / 6) * 6);
      geo.setDrawRange(0, count);
    }
    if (dot.current) dot.current.position.copy(curve.getPointAt(Math.min(drawn, 0.999)));
  });

  return (
    <group>
      <mesh ref={tube}>
        <tubeGeometry args={[curve, 64, 0.02, 6, false]} />
        <meshBasicMaterial color={color} transparent opacity={0.9} toneMapped={false} />
      </mesh>
      <mesh ref={dot} position={to}>
        <sphereGeometry args={[0.06, 12, 12]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Globe({ animate }: { animate: boolean }) {
  const palette = useMemo(
    () => ({
      sea: css("--c-primary", "#0f766e"),
      land: css("--c-pop", "#f4e4c1"),
      route: css("--c-sun", "#ff6b4a"),
      hub: new Color("#ffffff"),
    }),
    [],
  );
  const geometry = useGlobeGeometry(palette.sea, palette.land);
  const group = useRef<Group>(null);
  const hubs = useMemo(
    () => Object.fromEntries(Object.entries(HUBS).map(([k, [lat, lon]]) => [k, toVec(lat, lon)])),
    [],
  );

  useFrame(({ pointer }, delta) => {
    if (!group.current || !animate) return;
    group.current.rotation.y += delta * 0.12;
    group.current.rotation.x = MathUtils.lerp(
      group.current.rotation.x,
      0.35 - pointer.y * 0.12,
      0.04,
    );
  });

  return (
    <group ref={group} rotation={[0.35, -1.2, 0]}>
      <mesh geometry={geometry}>
        <meshStandardMaterial vertexColors flatShading roughness={0.75} metalness={0.05} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[RADIUS * 1.004, 3]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.12} />
      </mesh>
      {Object.entries(hubs).map(([k, v]) => (
        <mesh key={k} position={v}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshBasicMaterial color={palette.hub} toneMapped={false} />
        </mesh>
      ))}
      {ROUTES.map(([a, b], i) => {
        const from = hubs[a];
        const to = hubs[b];
        if (!from || !to) return null;
        return (
          <Arc
            key={`${a}-${b}`}
            from={from}
            to={to}
            color={palette.route}
            offset={i * 0.27}
            animate={animate}
          />
        );
      })}
    </group>
  );
}

export default function GlobeScene({ animate }: { animate: boolean }) {
  return (
    <Canvas
      aria-hidden="true"
      dpr={[1, 1.75]}
      frameloop={animate ? "always" : "demand"}
      camera={{ position: [0, 0, 5.6], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
    >
      <ambientLight intensity={1.15} />
      <directionalLight position={[3, 4, 5]} intensity={1.7} />
      <directionalLight position={[-4, -2, 3]} intensity={0.45} color="#ffb4a2" />
      <Globe animate={animate} />
    </Canvas>
  );
}
