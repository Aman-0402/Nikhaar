import {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, CylinderGeometry,
  DirectionalLight, Group, Material, Mesh, MeshBasicMaterial, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, PointLight, Points,
  PointsMaterial, Scene, SphereGeometry, SRGBColorSpace, TorusGeometry, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Seconds the intro runs. */
const SECONDS = 4.2;
const SIZE = 1024;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** A smooth 0 to 1 ramp between two times. */
const ramp = (t: number, a: number, b: number) => {
  const v = clamp((t - a) / (b - a));
  return v * v * (3 - 2 * v);
};
const lerp = (a: number, b: number, v: number) => a + (b - a) * v;

function sheet() {
  const c = document.createElement("canvas");
  c.width = c.height = SIZE;
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  return { g: c.getContext("2d")!, tex };
}

/** What the clear mirror shows: a warm reflection with the salon's name in it. */
function reflection(name: string) {
  const { g, tex } = sheet();
  const bg = g.createLinearGradient(0, 0, SIZE, SIZE);
  bg.addColorStop(0, "#fff1ea");
  bg.addColorStop(0.55, "#f4c9c6");
  bg.addColorStop(1, "#c9808f");
  g.fillStyle = bg;
  g.fillRect(0, 0, SIZE, SIZE);
  g.fillStyle = "rgba(255,255,255,0.35)";
  g.beginPath();
  g.moveTo(120, 0);
  g.lineTo(330, 0);
  g.lineTo(0, 520);
  g.lineTo(0, 240);
  g.fill();
  g.fillStyle = "#56163a";
  g.textAlign = "center";
  g.textBaseline = "middle";
  let px = 260;
  do g.font = `italic 700 ${(px -= 6)}px "Cormorant Garamond Variable", Georgia, serif`;
  while (g.measureText(name).width > SIZE * 0.82);
  g.fillText(name, SIZE / 2, SIZE / 2);
  return tex;
}

/** Fog on the glass. `wipe(p)` clears it along a zigzag, p going from 0 to 1. */
function fog() {
  const { g, tex } = sheet();
  g.fillStyle = "rgb(222,214,218)";
  g.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.35})`;
    g.beginPath();
    g.arc(Math.random() * SIZE, Math.random() * SIZE, 1 + Math.random() * 7, 0, Math.PI * 2);
    g.fill();
  }
  const path = [[80, 300], [930, 250], [130, 520], [950, 480], [100, 760], [900, 720]];
  const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  g.globalCompositeOperation = "destination-out";
  g.lineCap = g.lineJoin = "round";
  g.lineWidth = 270;
  g.shadowColor = "#000";
  g.shadowBlur = 60;
  g.strokeStyle = "#000";
  let done = 0;
  const wipe = (p: number) => {
    const to = p * total;
    if (to <= done) return;
    done = to;
    let left = to;
    g.beginPath();
    g.moveTo(path[0][0], path[0][1]);
    for (let i = 0; i < lengths.length && left > 0; i++) {
      const k = Math.min(1, left / lengths[i]);
      g.lineTo(lerp(path[i][0], path[i + 1][0], k), lerp(path[i][1], path[i + 1][1], k));
      left -= lengths[i];
    }
    g.stroke();
    tex.needsUpdate = true;
  };
  return { tex, wipe };
}

/**
 * A rose-gold hand mirror rises and turns to face you, the fog is wiped off to show the name, and the camera
 * goes into the glass. Calls `onFrame` with the fade (0 to 1) every frame. Returns a stop function.
 */
export function startLoader(host: HTMLElement, name: string, onFrame: (fade: number) => void, onDone: () => void) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  host.appendChild(renderer.domElement);
  // Without this the canvas shows at its buffer size: far too big on Retina and other high-density screens.
  renderer.domElement.style.width = renderer.domElement.style.height = "100%";

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new AmbientLight(0xffffff, 0.35));
  const key = new DirectionalLight(0xfff0ea, 2.4);
  key.position.set(3, 4, 5);
  scene.add(key);
  const rim = new PointLight(0xff9fb4, 70, 18);
  rim.position.set(-4, -1, 3);
  scene.add(rim);

  const gold = new MeshStandardMaterial({ color: 0xc98a8f, metalness: 1, roughness: 0.2 });
  const pearl = new MeshStandardMaterial({ color: 0xfff3ee, metalness: 0.2, roughness: 0.2 });
  const mist = fog();
  const mirror = new Group();
  const ring = new Mesh(new TorusGeometry(1.55, 0.15, 28, 110), gold);
  const beadGeo = new SphereGeometry(0.055, 16, 12);
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const bead = new Mesh(beadGeo, pearl);
    bead.position.set(Math.cos(a) * 1.74, Math.sin(a) * 1.74, 0);
    mirror.add(bead);
  }
  const disc = new CircleGeometry(1.52, 90);
  const face = new Mesh(disc, new MeshBasicMaterial({ map: reflection(name), toneMapped: false }));
  face.position.z = 0.03;
  const misted = new Mesh(disc, new MeshBasicMaterial({ map: mist.tex, transparent: true, toneMapped: false }));
  misted.position.z = 0.04;
  const back = new Mesh(disc, gold);
  back.rotation.y = Math.PI;
  back.position.z = -0.03;
  const crest = new Mesh(new TorusGeometry(0.75, 0.05, 16, 80), gold);
  crest.position.z = -0.08;
  const handle = new Mesh(new CylinderGeometry(0.13, 0.18, 2, 32), gold);
  handle.position.y = -2.65;
  const knob = new Mesh(new SphereGeometry(0.25, 32, 24), gold);
  knob.position.y = -3.72;
  mirror.add(ring, face, misted, back, crest, handle, knob);
  scene.add(mirror);

  // Gold dust drifting round the mirror.
  const COUNT = 320;
  const pos = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) pos.set([(Math.random() - 0.5) * 16, (Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8 - 1], i * 3);
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute("position", new BufferAttribute(pos, 3));
  const dust = new Points(dustGeo, new PointsMaterial({ color: 0xffd9c2, size: 0.05, transparent: true, opacity: 0.7, blending: AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  const camera = new PerspectiveCamera(36, 1, 0.1, 60);
  let distance = 13;
  const size = () => {
    const { width, height } = host.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    // Step back on narrow screens so the whole mirror stays in frame.
    distance = 13 * Math.max(1, 0.75 / camera.aspect);
    camera.updateProjectionMatrix();
  };
  size();
  const resize = new ResizeObserver(size);
  resize.observe(host);

  let frame = 0;
  let stopped = false;
  const t0 = performance.now();
  const draw = (now: number) => {
    if (stopped) return;
    frame = requestAnimationFrame(draw);
    const t = Math.min((now - t0) / 1000, SECONDS);

    const arrive = ramp(t, 0, 1.3);
    const enter = ramp(t, 3.25, SECONDS);
    mirror.position.y = lerp(-4.5, 0.75, arrive) - 0.75 * enter;
    mirror.rotation.y = lerp(-Math.PI * 1.5, 0, arrive) + Math.sin(t * 1.6) * 0.1 * (1 - enter);
    mirror.rotation.z = lerp(0.6, 0.12, arrive) * (1 - enter);
    mist.wipe(ramp(t, 1.25, 2.7));
    (misted.material as MeshBasicMaterial).opacity = 1 - ramp(t, 2.6, 2.95);
    dust.rotation.y = t * 0.12;
    dust.position.y = t * 0.15;

    camera.position.set(0, 0, lerp(distance, 1.6, enter * enter));
    onFrame(ramp(t, SECONDS - 0.4, SECONDS));
    renderer.render(scene, camera);
    if (t >= SECONDS) {
      stopped = true;
      onDone();
    }
  };
  frame = requestAnimationFrame(draw);

  return () => {
    stopped = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    scene.traverse((o) => {
      if (!(o instanceof Mesh) && !(o instanceof Points)) return;
      o.geometry.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: Material) => {
        (m as MeshBasicMaterial).map?.dispose();
        m.dispose();
      });
    });
    scene.environment?.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
