/**
 * The RevvedUp signature moment, drawn: a small illustrative Gulf Coast
 * property (not a real one) built entirely in code, so there is no model file
 * to download. It is merged into a handful of draw calls, its shadows are
 * computed once, and it renders only while something is changing.
 *
 * Only components/signature/tour.tsx imports this file, and only after
 * first paint, so the standard site never loads three.js.
 */
import {
  AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, ConeGeometry,
  CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Fog, HemisphereLight, IcosahedronGeometry,
  InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, Quaternion, Scene, ShaderMaterial, Shape, ShapeGeometry, SphereGeometry, Sprite, SpriteMaterial,
  Vector3, WebGLRenderer,
} from "three";

/** Stop 0 is the overview, 1 to 6 are the services in order, 7 is the closing view. */
export const LAST_STOP = 7;

type V3 = [number, number, number];
/** Where the camera stands, what it looks at, and how high it arcs on the way to the next stop. */
const STOPS: { eye: V3; at: V3; arc: number }[] = [
  { eye: [-66, 30, 96], at: [2, 10, 2], arc: 0 },
  { eye: [24, 8, 40], at: [40, 5, 6], arc: 16 },
  { eye: [-47, 30, 22], at: [-19, 25, -5], arc: 4 },
  { eye: [-59, 7.5, -72], at: [-42, 4, -42], arc: 12 },
  { eye: [55, 13, -36], at: [84, 4.5, 2], arc: 20 },
  { eye: [23, 15, 45], at: [-3, 0, 13], arc: 3 },
  { eye: [-30, 11, 50], at: [-2, 15, -5], arc: 10 },
  { eye: [72, 34, 104], at: [0, 9, 0], arc: 0 },
];
/** 0 is dusk, 1 is morning: the day comes up as the walk goes on. */
const DAYLIGHT = [0, 0.05, 0.1, 0.16, 0.24, 0.34, 0.42, 1];

const GLOW = new Color("#e9ffae"); // brand glow: a gap that has been ticked
const WARM = new Color("#ffcf87"); // lamps that are already on
const C = {
  stucco: "#efeade", stucco2: "#e2dccd", trim: "#fbfaf4", glass: "#17394a", roof: "#7f9f88", roofDark: "#67877a",
  rail: "#c9d3cf", navy: "#12374b", sage: "#d0e39a", deck: "#d9cbb0", wood: "#a98d6a", road: "#5b666b", walk: "#cfc8b8",
  lawn: "#7c9a5c", trunk: "#8d7356", frond: "#5f8a4c", stone: "#c4b698",
};

/** Repeatable pseudo-random numbers, so the poster and the live scene match. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Collects simple coloured solids and merges them into one geometry. */
class Kit {
  private parts: BufferGeometry[] = [];
  add(geometry: BufferGeometry, color: string, base = 1) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.deleteAttribute("uv");
    const p = g.attributes.position;
    g.computeBoundingBox();
    const lo = g.boundingBox!.min.y;
    const span = Math.max(0.001, g.boundingBox!.max.y - lo);
    const c = new Color(color);
    const out = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const k = base + (1 - base) * ((p.getY(i) - lo) / span); // darker towards the ground, like a contact shadow
      out[i * 3] = c.r * k; out[i * 3 + 1] = c.g * k; out[i * 3 + 2] = c.b * k;
    }
    g.setAttribute("color", new BufferAttribute(out, 3));
    this.parts.push(g);
    return this;
  }
  /** x and z are the centre, y is the underside. */
  box(w: number, h: number, d: number, x: number, y: number, z: number, color: string, base = 1, turn = 0) {
    const g = new BoxGeometry(w, h, d);
    if (turn) g.rotateY(turn);
    return this.add(g.translate(x, y + h / 2, z), color, base);
  }
  post(r: number, h: number, x: number, y: number, z: number, color: string, top = r) {
    return this.add(new CylinderGeometry(top, r, h, 10).translate(x, y + h / 2, z), color);
  }
  /** A gable roof with its ridge along z (or x when turned). */
  gable(w: number, h: number, d: number, x: number, y: number, z: number, color: string, turn = 0) {
    const s = new Shape();
    s.moveTo(-w / 2, 0); s.lineTo(0, h); s.lineTo(w / 2, 0); s.closePath();
    const g = new ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2);
    if (turn) g.rotateY(turn);
    return this.add(g.translate(x, y, z), color);
  }
  /** A hipped roof. */
  hip(w: number, h: number, d: number, x: number, y: number, z: number, color: string) {
    const g = new CylinderGeometry(0.32, Math.SQRT1_2, 1, 4, 1).rotateY(Math.PI / 4).scale(w, h, d).toNonIndexed();
    g.computeVertexNormals();
    return this.add(g.translate(x, y + h / 2, z), color);
  }
  /** Joins the parts by copying their numbers across, which is far quicker than a general-purpose merge. */
  build() {
    const total = this.parts.reduce((n, g) => n + g.attributes.position.count, 0);
    const joined = new BufferGeometry();
    for (const name of ["position", "normal", "color"]) {
      const all = new Float32Array(total * 3);
      let at = 0;
      for (const g of this.parts) { all.set(g.attributes[name].array, at); at += g.attributes[name].count * 3; }
      joined.setAttribute(name, new BufferAttribute(all, 3));
    }
    this.parts = [];
    return joined;
  }
}

function house(half: number, wall: number, ridge: number) {
  const s = new Shape();
  s.moveTo(-half, 0); s.lineTo(-half, wall); s.lineTo(0, ridge); s.lineTo(half, wall); s.lineTo(half, 0); s.closePath();
  return s;
}

function poolShape(grow = 0) {
  const s = new Shape();
  const a = 11 + grow, b = 5 + grow;
  s.moveTo(-a, 0);
  s.bezierCurveTo(-a, b * 1.25, -4, b * 1.2, 0, b * 0.72);
  s.bezierCurveTo(4, b * 0.4, a, b * 1.35, a, 0);
  s.bezierCurveTo(a, -b * 1.25, 4, -b * 1.1, 0, -b);
  s.bezierCurveTo(-4, -b * 0.95, -a, -b * 1.2, -a, 0);
  return s;
}

const NOISE = /* glsl */ `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ return noise(p)*.55 + noise(p*2.1+7.)*.3 + noise(p*4.3+3.)*.15; }`;

export type TourScene = {
  /** Where the walk should be, 0 to LAST_STOP; the camera eases there. */
  goTo(stop: number, instant?: boolean): void;
  /** Which of the six gaps are ticked. */
  light(on: boolean[]): void;
  /** Extra turn from a sideways drag, in radians. */
  turn(angle: number): void;
  resize(): void;
  pause(paused: boolean): void;
  dispose(): void;
};

type Options = { onIdle?: (idle: boolean) => void; onLost?: () => void };

/** Hands the main thread back between building steps, so taps and scrolling are never held up. */
const breathe = () => new Promise<void>((go) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); go(); }; c.port2.postMessage(0); });

export async function createTourScene(canvas: HTMLCanvasElement, { onIdle, onLost }: Options = {}): Promise<TourScene> {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false; // nothing that casts a shadow moves
  renderer.shadowMap.needsUpdate = true;

  const scene = new Scene();
  const fog = new Fog("#000", 130, 620);
  scene.fog = fog;
  const camera = new PerspectiveCamera(38, 1, 1, 1600);
  const rand = seeded(20261228);

  // ---- Light -------------------------------------------------------------
  const sun = new DirectionalLight("#fff", 1);
  sun.position.set(-95, 78, 70);
  sun.castShadow = true;
  const shadowSize = canvas.clientWidth >= 900 ? 4096 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -125, right: 125, top: 90, bottom: -90, near: 10, far: 330 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.12;
  const sky = new HemisphereLight("#fff", "#fff", 1);
  scene.add(sun, sky);

  const solid = new MeshLambertMaterial({ vertexColors: true });
  const leaf = new MeshLambertMaterial({ vertexColors: true, side: DoubleSide });
  const addSolid = (kit: Kit, cast = true) => {
    const m = new Mesh(kit.build(), solid);
    m.castShadow = cast; m.receiveShadow = true;
    scene.add(m);
  };

  // Lit windows: one mesh per lamp group, so ticking a gap is one colour change.
  type Lamp = { zone: number; delay: number; level: number; material: MeshBasicMaterial };
  const lamps: Lamp[] = [];
  const addLamp = (kit: Kit, zone: number, delay = 0) => {
    const material = new MeshBasicMaterial();
    scene.add(new Mesh(kit.build(), material));
    lamps.push({ zone, delay, level: zone === 0 ? 1 : 0, material });
  };

  const k = new Kit();
  const ambient = new Kit(); // zone 0: lamps that are always on
  const zone = [1, 2, 3, 4].map(() => new Kit());
  const grid = [0, 1, 2, 3].map(() => new Kit()); // zone 6, in four waves

  // ---- The condominium -----------------------------------------------------
  const FLOORS = 8, BAYS = 12, H = 3.2, BASE = 4.2, FRONT = -3, BACK = -17;
  const TOP = BASE + FLOORS * H;
  k.box(48, TOP, 14, 0, 0, -10, C.stucco, 0.8);
  k.box(50, BASE - 0.4, 17, 0, 0, -9.5, C.stucco2, 0.75);
  k.box(51, 0.5, 18, 0, BASE - 0.5, -9.5, C.trim);
  for (const x of [-24.6, 0, 24.6]) k.box(x ? 3.2 : 4.4, TOP + (x ? 1.4 : 3), 16.4, x, 0, -9.6, C.trim, 0.82); // end walls and the lift core
  k.box(49, 0.9, 15, 0, TOP, -10, C.trim);
  for (const x of [-12.5, 12.5]) {
    k.box(20, 1.4, 13, x, TOP + 0.4, -10, C.stucco2);
    k.hip(22.5, 4.6, 15.5, x, TOP + 1.8, -10, C.roof);
  }
  k.hip(6.4, 3, 18.4, 0, TOP + 3, -9.6, C.roofDark);
  for (const x of [-24.6, 24.6]) k.hip(5, 2.2, 18.4, x, TOP + 1.4, -9.6, C.roofDark);
  for (let f = 0; f < FLOORS; f++) {
    if (f % 2 === 0) await breathe();
    const y = BASE + f * H;
    for (const side of [-1, 1]) {
      const x = side * 12.6;
      k.box(20.6, 0.24, 2.2, x, y - 0.12, FRONT + 1.1, C.trim); // balcony
      for (const r of [0.42, 0.74, 1.08]) k.box(20.6, 0.06, 0.06, x, y + r, FRONT + 2.1, C.rail);
      k.box(20.6, 0.2, 1.4, x, y - 0.1, BACK - 0.7, C.trim); // walkway at the back
      k.box(20.6, 0.95, 0.1, x, y + 0.1, BACK - 1.35, C.stucco2);
    }
    for (let b = 0; b < BAYS; b++) {
      const x = (b < BAYS / 2 ? -21.2 : 3.9) + (b % (BAYS / 2)) * 3.46;
      if (b % (BAYS / 2)) k.box(0.18, H - 0.24, 2, x - 1.73, y + 0.12, FRONT + 1, C.trim);
      const corner = f === FLOORS - 1 && b < 2; // the out-of-town owner's unit
      const r = rand();
      const front = corner ? zone[1] : r < 0.26 ? ambient : grid[Math.floor(rand() * 4)];
      front.box(2.7, 2.35, 0.14, x, y + 0.14, FRONT + 0.02, "#fff");
      k.box(0.09, 2.35, 0.2, x, y + 0.14, FRONT + 0.05, C.trim);
      (rand() < 0.3 ? ambient : grid[Math.floor(rand() * 4)]).box(1.1, 1.3, 0.12, x + 0.7, y + 1, BACK - 0.02, "#fff");
      k.box(0.95, 2.2, 0.12, x - 0.7, y + 0.1, BACK - 0.02, C.roofDark);
    }
    // West gable end: the corner unit has a side window too.
    (f === FLOORS - 1 ? zone[1] : rand() < 0.4 ? ambient : grid[f % 4]).box(0.14, 1.7, 2.4, -26.22, y + 0.7, -6.5, "#fff");
    grid[(f + 2) % 4].box(0.14, 1.7, 2.4, -26.22, y + 0.7, -12.5, "#fff");
    grid[(f + 1) % 4].box(0.14, 1.7, 2.4, 26.22, y + 0.7, -8.5, "#fff");
  }
  for (let i = 0; i < 11; i++) if (i !== 5) ambient.box(2.6, 2.3, 0.14, -21.5 + i * 4.3, 0.5, -0.98, "#fff");
  k.box(9, 0.4, 4.4, 0, 3.4, 1, C.roofDark).post(0.18, 3.4, -3.8, 0, 2.7, C.trim).post(0.18, 3.4, 3.8, 0, 2.7, C.trim);
  ambient.box(3.2, 2.7, 0.14, 0, 0.2, -0.98, "#fff");

  await breathe();
  // ---- 01 The clubhouse: the house shape from the client's own mark ----------
  const club = { x: 41, z: 4 };
  k.box(26, 0.5, 26, club.x, 0, club.z + 4, C.walk);
  k.add(new ExtrudeGeometry(house(7, 5.4, 11), { depth: 14, bevelEnabled: false }).translate(club.x, 0.5, club.z - 7), C.stucco, 0.85);
  for (const s of [-1, 1]) {
    const slope = Math.atan2(5.6, 7), len = Math.hypot(5.6, 7) + 1.5;
    k.add(new BoxGeometry(len, 0.42, 17.4).rotateZ(-s * slope).translate(club.x + s * 3.95, 0.5 + 8.05, club.z + 0.2), C.roof);
    for (let i = 0; i < 3; i++) zone[0].box(0.14, 2.6, 2.6, club.x + s * 7.05, 1.6, club.z - 4.4 + i * 4.2, "#fff");
  }
  const gable = house(7.5, 5.7, 11.7);
  gable.holes.push(house(5.9, 5.0, 9.6));
  k.add(new ExtrudeGeometry(gable, { depth: 1.5, bevelEnabled: false }).translate(club.x, 0.5, club.z + 7), C.trim);
  zone[0].add(new ShapeGeometry(house(5.9, 5.0, 9.6)).translate(club.x, 0.5, club.z + 7.08), "#fff");
  for (const x of [-3.5, -1.2, 1.2, 3.5]) k.box(0.16, 5.0 + (5.9 - Math.abs(x)) * 0.76, 0.2, club.x + x, 0.5, club.z + 7.2, C.navy);
  k.box(11.8, 0.18, 0.2, club.x, 3.6, club.z + 7.2, C.navy);
  // The board table on the terrace, eight seats.
  k.box(6.4, 0.16, 1.9, club.x, 1.3, club.z + 12.4, C.wood).box(4.6, 0.8, 0.3, club.x, 0.5, club.z + 12.4, C.navy);
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const x = club.x - 2.4 + i * 1.6, z = club.z + 12.4 + s * 1.55;
    k.box(0.75, 0.12, 0.7, x, 0.98, z, C.navy).box(0.75, 0.8, 0.1, x, 1.05, z + s * 0.34, C.navy).box(0.5, 0.5, 0.5, x, 0.5, z, C.navy);
  }
  for (const s of [-1, 1]) k.box(1.8, 1.1, 1.8, club.x + s * 9.6, 0.5, club.z + 9.4, C.stone).add(new IcosahedronGeometry(1.35, 1).translate(club.x + s * 9.6, 2.5, club.z + 9.4), C.lawn);

  await breathe();
  // ---- 03 The front gate, after the entrance in the client's own photo -------
  const gate = { x: -42, z: -42 };
  k.box(15, 0.14, 120, gate.x, 0, -88, C.road).box(82, 0.14, 13, -2, 0.01, -33, C.road).box(15, 0.14, 16, gate.x, 0, -34, C.road);
  k.box(4.6, 0.45, 15, gate.x, 0, gate.z - 1, C.walk);
  k.box(3.6, 3.3, 5.4, gate.x, 0.45, gate.z, C.stucco, 0.85).hip(6.4, 2.7, 8.2, gate.x, 3.7, gate.z, C.roof);
  k.box(3.9, 0.9, 5.7, gate.x, 0.45, gate.z, C.stone);
  zone[2].box(3.72, 1.35, 4, gate.x, 1.75, gate.z, "#fff").box(2.6, 1.35, 5.52, gate.x, 1.75, gate.z, "#fff");
  for (const s of [-1, 1]) {
    const x = gate.x + s * 9.6;
    k.box(2, 4.6, 2, x, 0, gate.z, C.stone, 0.8).box(2.5, 0.4, 2.5, x, 4.6, gate.z, C.trim);
    zone[2].box(0.8, 1, 0.8, x, 5, gate.z, "#fff");
    k.box(1.4, 0.3, 1.4, x, 6, gate.z, C.navy);
    k.box(13, 2.1, 0.7, x + s * 7.4, 0, gate.z, C.stone, 0.8).box(13.3, 0.24, 1, x + s * 7.4, 2.1, gate.z, C.trim);
    for (let i = 0; i < 6; i++) k.add(new BoxGeometry(1.02, 0.18, 0.12).translate(0.51 + i * 1.02, 0, 0).rotateZ(0.05).rotateY(s < 0 ? Math.PI : 0).translate(gate.x + s * 2.4, 1.5, gate.z - 2.2), i % 2 ? C.sage : C.trim); // barrier arm
    k.box(0.5, 1.6, 0.5, gate.x + s * 2.4, 0.2, gate.z - 2.2, C.navy);
  }
  const lamppost = (kit: Kit, x: number, z: number) => {
    k.post(0.1, 4.6, x, 0, z, C.navy, 0.07);
    kit.add(new SphereGeometry(0.32, 10, 8).translate(x, 4.8, z), "#fff");
  };
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) lamppost(i < 2 ? zone[2] : ambient, gate.x + s * 9.4, gate.z - 11 - i * 14);
  for (let i = 0; i < 5; i++) lamppost(ambient, -24 + i * 15, -24.6);

  const car = (x: number, z: number, color: string, turn = 0) => {
    const c = Math.cos(turn), s = Math.sin(turn);
    k.box(1.85, 0.62, 4.4, x, 0.42, z, color, 0.85, turn);
    k.box(1.6, 0.5, 2.2, x - 0.25 * s, 1.04, z - 0.25 * c, C.glass, 1, turn).box(1.5, 0.1, 1.7, x - 0.25 * s, 1.54, z - 0.25 * c, color, 1, turn);
    for (const a of [-1, 1]) for (const b of [-1.35, 1.35]) k.box(0.24, 0.66, 0.66, x + a * 0.86 * c + b * s, 0.14, z - a * 0.86 * s + b * c, "#22313a", 1, turn);
  };
  const paints = ["#f4f3ee", "#8fa4ad", "#2c4a5a", "#c9cfc7", "#b7a98c", "#e9e6dc"];
  for (let i = 0; i < 15; i++) if (rand() < 0.72) car(-25 + i * 4.1, -37.4, paints[Math.floor(rand() * 6)]);
  for (let i = 0; i < 16; i++) k.box(0.12, 0.02, 4.6, -27 + i * 4.1, 0.16, -37.4, C.trim);

  await breathe();
  // ---- 04 The rental cottages ------------------------------------------------
  const walls = ["#f1efe6", "#d5dfc8", "#ecdfc6", "#cfdee1", "#f1efe6", "#e6d3bf"];
  const cottage = (x: number, z: number, i: number, detail: boolean, lamp: Kit) => {
    const w = 8.4, d = 10, y = detail ? 2.6 : 1, h = 5.6 + (i % 2) * 0.8, roof = i % 3 === 1 ? C.roofDark : i % 3 ? "#8b9a9c" : C.roof;
    k.box(w, h, d, x, y, z, walls[i % 6], 0.86).gable(w + 1.4, 3.5, d + 1.4, x, y + h, z, roof);
    if (!detail) return;
    for (const px of [-1, 1]) for (const pz of [-1, 0, 1]) k.box(0.5, y, 0.5, x + px * (w / 2 - 0.4), 0, z + pz * (d / 2 - 0.4), C.trim);
    for (const s of [-1, 1]) { // a porch on the street and on the sea side
      const zz = z + s * (d / 2 + 1.2);
      k.box(w, 0.22, 2.4, x, y, zz, C.trim).box(w + 0.5, 0.2, 2.8, x, y + 2.9, zz, roof);
      for (const px of [-1, 0, 1]) k.box(0.18, 2.9, 0.18, x + px * (w / 2 - 0.2), y, zz + s * 1.05, C.trim);
      for (const r of [0.5, 0.95]) k.box(w, 0.07, 0.07, x, y + r, zz + s * 1.05, C.trim);
      for (const px of [-2.6, 2.6]) lamp.box(1.7, 1.7, 0.12, x + px, y + 0.8, z + s * (d / 2 + 0.03), "#fff");
      for (const px of [-2, 2]) lamp.box(1.5, 1.4, 0.12, x + px, y + 3.7, z + s * (d / 2 + 0.03), "#fff");
      k.box(1.2, 2.2, 0.14, x, y + 0.2, z + s * (d / 2 + 0.03), C.navy);
    }
    lamp.box(0.12, 1.4, 1.5, x - w / 2 - 0.03, y + 1, z + 1.5, "#fff").box(0.12, 1.4, 1.5, x - w / 2 - 0.03, y + 3.8, z - 1.5, "#fff");
    for (let s = 0; s < 6; s++) k.box(1.5, 0.2, 0.5, x + 2.6, y - 0.4 - s * 0.42, z - d / 2 - 2.6 - s * 0.45, C.trim);
    k.box(4.6, 0.1, 9, x - 1.4, 0.02, z - d / 2 - 7, C.walk);
    if (i !== 2) car(x - 1.6, z - d / 2 - 6.4, paints[(i * 5 + 1) % 6]);
  };
  for (let i = 0; i < 5; i++) cottage(70 + i * 15, 3 + (i % 2) * 2, i, true, zone[3]);
  k.box(200, 0.14, 8, 148, 0, -19, C.road).box(30, 0.14, 9, 44, 0, -25, C.road, 1, 0.35);
  for (let i = 0; i < 4; i++) lamppost(i < 3 ? zone[3] : ambient, 62.5 + i * 15, -13.4);
  await breathe();
  addSolid(k);

  await breathe();
  // Houses down the coast in both directions, softened by the haze.
  const far = new Kit();
  for (let i = 0; i < 74; i++) {
    const west = i % 2 === 0, n = Math.floor(i / 2);
    const x = west ? -70 - n * 14 - rand() * 5 : 150 + n * 14 + rand() * 5, z = 4 + rand() * 12 - (i % 3) * 13;
    const h = rand() < 0.14 ? 14 + rand() * 10 : 5 + rand() * 4, w = 8 + rand() * 4;
    far.box(w, h, 10, x, 0, z, walls[Math.floor(rand() * 6)], 0.8).gable(w + 1, 3, 11, x, h, z, rand() < 0.5 ? "#8b9a9c" : C.roof);
    for (let q = 0; q < 3; q++) if (rand() < 0.55) ambient.box(1.3, 1.3, 0.1, x - 2.4 + q * 2.4, h * 0.55, z + 5.06, "#fff");
  }
  addSolid(far, false);

  await breathe();
  // ---- 05 The pool -----------------------------------------------------------
  const deck = new Kit();
  const slab = new Shape();
  slab.moveTo(-25, -11); slab.lineTo(25, -11); slab.lineTo(25, 13); slab.lineTo(-25, 13); slab.closePath();
  slab.holes.push(poolShape(0));
  const pool = { x: -3, z: 13 };
  deck.add(new ExtrudeGeometry(slab, { depth: 0.6, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(pool.x, 0, pool.z), C.deck);
  const rim = poolShape(0.55);
  rim.holes.push(poolShape(0));
  deck.add(new ExtrudeGeometry(rim, { depth: 0.12, bevelEnabled: false, curveSegments: 20 }).rotateX(-Math.PI / 2).translate(pool.x, 0.6, pool.z), C.trim);
  const lounger = (x: number, z: number, turn: number) => deck
    .box(0.8, 0.2, 1.5, x, 0.9, z, C.trim, 1, turn)
    .add(new BoxGeometry(0.8, 0.16, 1).rotateX(0.75).translate(0, 1.3, -1).rotateY(turn).translate(x, 0, z), C.trim);
  const umbrella = (x: number, z: number, color: string) => deck.post(0.06, 2.6, x, 0.6, z, C.wood).add(new ConeGeometry(1.75, 0.75, 8).translate(x, 3.45, z), color);
  for (let i = 0; i < 9; i++) {
    lounger(-21 + i * 4.1, 23.6, Math.PI);
    if (i % 2) umbrella(-19 + i * 4.1, 23.2, i % 4 === 1 ? C.sage : C.trim);
  }
  for (let i = 0; i < 5; i++) { lounger(-23.5, 6 + i * 3.1, Math.PI / 2); if (i % 2) umbrella(-23.6, 4.4 + i * 3.1, C.sage); }
  for (const x of [13, 18.4]) {
    deck.box(4, 0.2, 4, x, 3.4, 8, C.trim).box(3.2, 0.5, 1.1, x, 0.6, 7.2, C.sage);
    for (const a of [-1, 1]) for (const b of [-1, 1]) deck.box(0.18, 2.8, 0.18, x + a * 1.8, 0.6, 8 + b * 1.8, C.trim);
  }
  // Boardwalk over the dunes to the sand.
  deck.box(2.8, 0.2, 26, 6, 1.7, 38, C.wood);
  for (const s of [-1, 1]) {
    deck.box(0.1, 0.1, 26, 6 + s * 1.35, 2.8, 38, C.wood);
    for (let i = 0; i < 11; i++) deck.box(0.16, 2.9, 0.16, 6 + s * 1.35, 0, 25.4 + i * 2.5, C.wood);
  }
  for (let i = 0; i < 5; i++) deck.box(2.8, 0.18, 0.7, 6, 1.4 - i * 0.32, 51.3 + i * 0.65, C.wood).box(2.8, 0.18, 0.5, 6, 0.7 + i * 0.22, 23.4 + i * 0.4, C.wood);
  for (let i = 0; i < 8; i++) { // beach umbrellas on the sand
    const x = -34 + i * 9 + rand() * 3, z = 49 + rand() * 4;
    deck.post(0.07, 2.3, x, 0, z, C.wood).add(new ConeGeometry(1.5, 0.7, 8).translate(x, 2.5, z), i % 2 ? "#5fa8a0" : C.sage);
    deck.box(0.8, 0.35, 1.8, x - 1.2, 0, z, C.trim).box(0.8, 0.35, 1.8, x + 1.2, 0, z, C.trim);
  }
  addSolid(deck);
  const poolLamps = new Kit();
  for (const [x, z] of [[-17, 4], [11, 4], [-17, 21], [11, 21], [-3, 21.5], [20, 21]]) {
    poolLamps.add(new SphereGeometry(0.3, 10, 8).translate(x, 1.5, z), "#fff");
  }
  const poolWater = new ShaderMaterial({
    uniforms: { lit: { value: 0 }, day: { value: 0 }, t: { value: 0 } },
    vertexShader: `varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec2 p; uniform float lit, day, t; ${NOISE}
      void main(){
        vec2 q = p * .75 + vec2(noise(p * .6 + t), noise(p * .6 - t + 9.)) * 1.6;
        float web = pow(1. - abs(noise(q * 1.3) * 2. - 1.), 6.);
        vec3 tired = mix(vec3(.075, .17, .16), vec3(.24, .42, .36), day);
        vec3 clear = mix(vec3(.09, .62, .60), vec3(.20, .74, .74), day);
        vec3 c = mix(tired * (.85 + .3 * fbm(p * .5)), clear + web * vec3(.55, .6, .42), lit);
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  scene.add(new Mesh(new ShapeGeometry(poolShape(0.1), 20).rotateX(-Math.PI / 2).translate(pool.x, 0.42, pool.z), poolWater));

  addLamp(ambient, 0);
  zone.forEach((z, i) => addLamp(z, i + 1));
  addLamp(poolLamps, 5);
  grid.forEach((g, i) => addLamp(g, 6, i * 0.16));

  await breathe();
  // ---- Ground ----------------------------------------------------------------
  const shore = (x: number) => 59 + 3 * Math.sin(x * 0.028) + 1.4 * Math.sin(x * 0.09 + 1);
  const ground = new PlaneGeometry(1300, 420, 220, 130).rotateX(-Math.PI / 2).translate(0, 0, -135);
  {
    const p = ground.attributes.position, colors = new Float32Array(p.count * 3);
    const grass = new Color("#7f9a62"), scrub = new Color("#93a274"), sand = new Color("#f3ecdc"), wet = new Color("#cdbf9f"), c = new Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), n = 0.5 + 0.5 * Math.sin(x * 0.31 + Math.sin(z * 0.4) * 2) * Math.cos(z * 0.27 + x * 0.05);
      const beach = MathUtils.smoothstep(z, 25 + n * 6, 38 + n * 5), dune = Math.exp(-(((z - 34) / 6) ** 2));
      const nearWalk = MathUtils.smoothstep(Math.abs(x - 6), 1.5, 7);
      p.setY(i, dune * (0.5 + n * 1.7) * nearWalk - MathUtils.smoothstep(z, shore(x) - 5, shore(x) + 14) * 2.4 - 0.02);
      c.copy(grass).lerp(scrub, n).lerp(sand, beach * (1 - dune * n * 0.45)).lerp(wet, MathUtils.smoothstep(z, shore(x) - 5, shore(x)) * 0.8);
      c.toArray(colors, i * 3);
    }
    ground.setAttribute("color", new BufferAttribute(colors, 3));
    ground.computeVertexNormals();
    const m = new Mesh(ground, solid);
    m.receiveShadow = true;
    scene.add(m);
  }

  await breathe();
  // ---- Planting ----------------------------------------------------------------
  const palm = new Kit();
  let bend = 0;
  for (let i = 0; i < 7; i++) {
    bend = i * i * 0.022;
    palm.add(new CylinderGeometry(0.2 - i * 0.012, 0.23 - i * 0.012, 1.22, 7).translate(bend, i * 1.15 + 0.55, 0), i % 2 ? C.trunk : "#7f684e");
  }
  for (let i = 0; i < 13; i++) {
    const g = new PlaneGeometry(0.95, 4.2, 2, 6).rotateX(-Math.PI / 2).translate(0, 0, 2.1);
    const p = g.attributes.position, droop = i % 2 ? 0.17 : 0.075;
    for (let v = 0; v < p.count; v++) {
      const z = p.getZ(v), taper = Math.sin(Math.min(1, z / 4.2) * Math.PI * 0.86 + 0.3);
      p.setX(v, p.getX(v) * taper);
      p.setY(v, z * (i % 2 ? 0.2 : 0.55) - z * z * droop - Math.abs(p.getX(v)) * 0.55);
    }
    g.computeVertexNormals();
    palm.add(g.rotateY((i / 13) * Math.PI * 2).translate(bend, 8, 0), i % 3 ? C.frond : "#74a05a");
  }
  const spots: [number, number, number][] = [
    [-29, 3, 1], [-29, 13, 0.9], [-29.5, 22, 1.05], [23.6, 24.4, 0.9], [27.4, 14, 1], [27.6, -1, 1.1], [-20, 25.6, 0.8], [-8, 25.8, 0.95], [15, 26, 0.85],
    [55, 12, 1], [55, 0, 0.9], [30.5, 20, 0.85], [51, 20, 0.95], [-31, -14, 1.1], [30, -14, 1], [-52.5, -47, 1.1], [-57, -44, 0.9], [-31, -47, 1.05], [-27, -44, 0.85],
    [-29, -64, 0.95], [-29, -80, 1], [-54, -94, 1], [-30, -94, 1.1], [62, 8, 0.8], [77.5, 9, 0.9], [92.5, 9, 0.8], [107.5, 9, 0.95], [62, -14, 0.85], [92.6, -13, 0.9],
    [-46, 12, 1], [-52, 18, 0.9], [-60, 8, 1.1], [124, -13, 0.9], [-14, -22, 0.9], [14, -22, 1],
  ];
  const palms = new InstancedMesh(palm.build(), leaf, spots.length);
  const m4 = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0), at = new Vector3(), size = new Vector3();
  spots.forEach(([x, z, s], i) => {
    q.setFromAxisAngle(up, rand() * 6.28);
    palms.setMatrixAt(i, m4.compose(at.set(x, 0, z), q, size.setScalar(s * 0.96)));
  });
  palms.castShadow = true;
  scene.add(palms);

  await breathe();
  const crown = new Kit();
  crown.add(new IcosahedronGeometry(1, 1), "#5e7f50", 0.62).add(new IcosahedronGeometry(0.7, 1).translate(0.7, 0.25, 0.3), "#6b8d58", 0.7).add(new IcosahedronGeometry(0.6, 1).translate(-0.6, 0.35, -0.3), "#547648", 0.7);
  const TREES = 520;
  const trees = new InstancedMesh(crown.build(), solid, TREES);
  for (let i = 0; i < TREES; i++) {
    let x = 0, z = 0, s = 0;
    if (i < 70) { // hedges and shrubs around the property
      const side = i % 3;
      x = side === 0 ? -27 + rand() * 54 : side === 1 ? -33 + rand() * 3 : 57 + rand() * 3;
      z = side === 0 ? -20.6 - rand() * 1.2 : -16 + rand() * 34;
      s = 0.8 + rand() * 0.6;
    } else {
      do { x = (rand() - 0.5) * 900; z = -44 - rand() * rand() * 190; } while (Math.abs(x - gate.x) < (z > -100 ? 30 : 21) || (x > -38 && x < 40 && z > -50));
      s = 3.2 + rand() * 3.6;
    }
    q.setFromAxisAngle(up, rand() * 6.28);
    trees.setMatrixAt(i, m4.compose(at.set(x, s * 0.62, z), q, size.set(s, s * (0.8 + rand() * 0.5), s)));
  }
  trees.castShadow = true;
  scene.add(trees);

  await breathe();
  // ---- Water and sky ---------------------------------------------------------
  const shared = { horizon: { value: new Color() }, zenith: { value: new Color() }, mid: { value: new Color() }, day: { value: 0 }, t: { value: 0 } };
  const sea = new Mesh(new PlaneGeometry(2600, 1250).rotateX(-Math.PI / 2).translate(0, -0.25, 675), new ShaderMaterial({
    transparent: true,
    uniforms: shared,
    vertexShader: `varying vec3 w; void main(){ w = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 w; uniform vec3 horizon, mid; uniform float day, t; ${NOISE}
      void main(){
        float s = 59. + 3. * sin(w.x * .028) + 1.4 * sin(w.x * .09 + 1.);
        float d = w.z - s + (noise(vec2(w.x * .12, t * 2.)) - .5) * 1.6;
        float dist = length(cameraPosition - w);
        vec3 shallow = mix(vec3(.20, .47, .46), vec3(.60, .86, .77), day);
        vec3 green = mix(vec3(.045, .27, .30), vec3(.10, .62, .56), day);
        vec3 deep = mix(vec3(.022, .125, .185), vec3(.035, .30, .45), day);
        float bars = fbm(vec2(w.x * .012, w.z * .035));
        vec3 c = mix(shallow, green, smoothstep(0., 26., d + bars * 16. - 6.));
        c = mix(c, deep, smoothstep(30., 210., d + bars * 90.));
        float near = exp(-dist * .006);
        float r = fbm(vec2(w.x * .35 + t, w.z * 1.1 - t * 2.)) - .5;
        c += r * .10 * near * mix(.6, 1., day);
        float glint = smoothstep(.66, .82, noise(vec2(w.x * .9 + t * 3., w.z * 2.6))) * near;
        c += glint * mix(vec3(.16, .17, .12), vec3(.30), day);
        float foam = smoothstep(.0, .25, d) * smoothstep(1.5, .5, d) + .55 * smoothstep(3.2, 3.9, d + r * 3.) * smoothstep(5.2, 4.3, d + r * 3.);
        c = mix(c, mix(vec3(.62, .70, .68), vec3(.98), day), foam * .8 * smoothstep(420., 90., dist));
        c = mix(c, mix(mid, horizon, .55), smoothstep(150., 1000., dist) * .72);
        gl_FragColor = vec4(c, smoothstep(-.05, .3, d));
      }`,
  }));
  scene.add(sea);
  const dome = new Mesh(new SphereGeometry(1300, 24, 16), new ShaderMaterial({
    side: BackSide, depthWrite: false, uniforms: shared,
    vertexShader: `varying vec3 w; void main(){ w = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `varying vec3 w; uniform vec3 horizon, mid, zenith; ${NOISE}
      void main(){
        float h = max(w.y, 0.);
        vec3 c = mix(horizon, mid, smoothstep(0., .13, h));
        c = mix(c, zenith, smoothstep(.1, .55, h));
        gl_FragColor = vec4(c + (hash(gl_FragCoord.xy) - .5) / 200., 1.);
      }`,
  }));
  dome.renderOrder = -1;
  scene.add(dome);

  // ---- Halos -------------------------------------------------------------------
  const dot = document.createElement("canvas");
  dot.width = dot.height = 64;
  const ctx = dot.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,.75)"); grad.addColorStop(0.35, "rgba(255,255,255,.22)"); grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const dotTexture = new CanvasTexture(dot);
  const halos = ([
    [1, club.x, 5.5, club.z + 9, 26], [2, -19.5, TOP - 1.6, FRONT + 2, 15], [3, gate.x, 3, gate.z - 3, 17], [3, gate.x - 9.6, 5.5, gate.z, 7], [3, gate.x + 9.6, 5.5, gate.z, 7],
    [4, 70, 5.5, -3, 16], [4, 85, 5.5, -3, 16], [4, 100, 5.5, -3, 16], [5, pool.x, 1, pool.z, 32], [6, -12, 17, FRONT + 3, 40], [6, 13, 17, FRONT + 3, 40],
  ] as const).map(([z, x, y, zz, s]) => {
    const material = new SpriteMaterial({ map: dotTexture, color: GLOW, blending: AdditiveBlending, depthWrite: false, transparent: true, fog: false });
    const sprite = new Sprite(material);
    sprite.position.set(x, y, zz);
    sprite.scale.setScalar(s);
    scene.add(sprite);
    return { zone: z, sprite, material };
  });

  // ---- State -----------------------------------------------------------------
  let target = 0, stop = 0, turnTo = 0, turned = 0, ticked: boolean[] = [], frame = 0, last = 0, paused = false, dead = false;
  let wide = true, ratioCap = 2, slow = 0;
  const eye = new Vector3(), look = new Vector3(), a = new Vector3(), b = new Vector3();
  const mix = (out: Color, from: string, to: string, d: number) => out.set(from).lerp(tint.set(to), d);
  const tint = new Color(), glass = new Color();

  const wanted = (z: number) => {
    if (z === 0) return 1;
    if (ticked[z - 1]) return 1;
    return 0.2 * Math.max(0, 1 - Math.abs(stop - z) * 1.8); // the place you are looking at stirs a little
  };

  function place() {
    const i = Math.min(LAST_STOP - 1, Math.floor(stop)), from = STOPS[i], to = STOPS[i + 1];
    const u = MathUtils.smootherstep(stop - i, 0.14, 0.86); // rest at each stop, travel between them
    eye.copy(a.fromArray(from.eye)).lerp(b.fromArray(to.eye), u);
    look.copy(a.fromArray(from.at)).lerp(b.fromArray(to.at), u);
    eye.y += Math.sin(u * Math.PI) * from.arc;
    a.copy(eye).sub(look);
    if (!wide) a.multiplyScalar(MathUtils.lerp(1.42, 1.18, Math.min(1, stop)));
    a.applyAxisAngle(up, turned);
    camera.position.copy(look).add(a);
    camera.position.y = Math.max(2.2, camera.position.y);
    camera.lookAt(look);

    const d = MathUtils.lerp(DAYLIGHT[i], DAYLIGHT[i + 1], u);
    shared.day.value = d;
    shared.t.value = stop * 1.4; // the water moves as you do, and rests when you rest
    mix(shared.horizon.value, "#d9b98a", "#f6eed6", d);
    mix(shared.mid.value, "#3f7180", "#a5d3dc", d);
    mix(shared.zenith.value, "#0e2d3f", "#4a9cc0", d);
    fog.color.copy(shared.mid.value).lerp(shared.horizon.value, 0.42);
    for (const c of [shared.horizon, shared.mid, shared.zenith]) c.value.convertLinearToSRGB(); // these shaders write display colours directly
    mix(sun.color, "#ffc58c", "#fff1d6", d);
    sun.intensity = MathUtils.lerp(1.15, 2.9, d);
    mix(sky.color, "#6f9db4", "#dcefff", d);
    mix(sky.groundColor, "#2b4048", "#b9ad92", d);
    sky.intensity = MathUtils.lerp(1.15, 1.75, d);
    mix(glass, "#143341", "#5f93a5", d);
    const night = 1 - d;
    for (const l of lamps) l.material.color.copy(glass).lerp(l.zone ? GLOW : WARM, l.level * (l.zone ? 1 - 0.25 * d : 0.92 * night));
    const level = (z: number) => lamps.find((l) => l.zone === z)!.level;
    for (const h of halos) { h.material.opacity = level(h.zone) * night * (h.zone === 6 ? 0.28 : 0.5); h.sprite.visible = h.material.opacity > 0.01; }
    poolWater.uniforms.lit.value = level(5);
    poolWater.uniforms.day.value = d;
    poolWater.uniforms.t.value = stop * 1.6;
  }

  function tick(now: number) {
    frame = 0;
    if (paused || dead) return;
    const gap = last ? now - last : 16;
    const dt = Math.min(gap, 60) / 1000;
    last = now;
    const ease = (from: number, to: number, rate: number) => (Math.abs(to - from) < 0.0006 ? to : MathUtils.damp(from, to, rate, dt));
    stop = ease(stop, target, 5.2);
    turned = ease(turned, turnTo, 6);
    let busy = stop !== target || turned !== turnTo;
    for (const l of lamps) {
      const to = wanted(l.zone);
      l.level = ease(l.level, to, to > l.level ? 5 / (1 + l.delay * 6) : 8);
      busy ||= l.level !== to;
    }
    place();
    renderer.render(scene, camera);
    // A device that cannot keep up gets fewer pixels, not a slower walk.
    slow = gap > 26 && gap < 400 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 14 && ratioCap > 0.8) { ratioCap = Math.max(0.8, Math.min(ratioCap, window.devicePixelRatio) * 0.75); slow = 0; resize(); }
    if (frame) return; // resize already asked for the next frame
    if (busy) frame = requestAnimationFrame(tick);
    else { last = 0; onIdle?.(true); }
  }
  function wake() {
    if (frame || paused || dead) return;
    onIdle?.(false);
    frame = requestAnimationFrame(tick);
  }

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    wide = w >= 900;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, ratioCap, wide ? 2 : 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = wide ? 38 : 46;
    // Leave room for the words: beside the property on a desktop, below it on a phone.
    if (wide) camera.setViewOffset(w, h, -w * 0.17, -h * 0.03, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.2, w, h);
    camera.updateProjectionMatrix();
    wake();
  }

  const lost = (e: Event) => { e.preventDefault(); dead = true; cancelAnimationFrame(frame); onLost?.(); };
  canvas.addEventListener("webglcontextlost", lost);
  paused = true; // nothing is drawn until the graphics card has its programs ready
  resize();
  place();
  await breathe();
  await renderer.compileAsync(scene, camera);
  paused = false;

  return {
    goTo(next, instant) { target = MathUtils.clamp(next, 0, LAST_STOP); if (instant) stop = target; wake(); },
    light(on) { ticked = on; wake(); },
    turn(angle) { turnTo = angle; wake(); },
    resize,
    pause(p) { paused = p; if (p) { cancelAnimationFrame(frame); frame = 0; last = 0; } else wake(); },
    dispose() {
      dead = true;
      cancelAnimationFrame(frame);
      canvas.removeEventListener("webglcontextlost", lost);
      scene.traverse((o) => {
        if (o instanceof Mesh) { o.geometry.dispose(); (o.material as MeshLambertMaterial).dispose(); }
        if (o instanceof Sprite) o.material.dispose();
      });
      dotTexture.dispose();
      renderer.dispose();
    },
  };
}
