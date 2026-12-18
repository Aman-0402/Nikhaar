import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping, AmbientLight, DirectionalLight, Group, Material, Mesh, PMREMGenerator, PerspectiveCamera,
  PointLight, SRGBColorSpace, Scene, WebGLRenderer,
  CircleGeometry, CylinderGeometry, MeshStandardMaterial, SphereGeometry, TorusGeometry,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const ACCENT = 0xf2a9b4;

/** A hand mirror in rose gold with three pearls circling it. */
function build() {
  const gold = new MeshStandardMaterial({ color: 0xb76e79, metalness: 1, roughness: 0.22 });
  const glass = new MeshStandardMaterial({ color: 0xe8eef2, metalness: 1, roughness: 0.04 });
  const pearl = new MeshStandardMaterial({ color: 0xfff3ee, metalness: 0.2, roughness: 0.25 });
  const group = new Group();
  const mirror = new Group();
  const frameRing = new Mesh(new TorusGeometry(1.3, 0.13, 28, 90), gold);
  const face = new Mesh(new CircleGeometry(1.3, 72), glass);
  face.position.z = 0.02;
  const handle = new Mesh(new CylinderGeometry(0.12, 0.16, 2.1, 32), gold);
  handle.position.y = -2.3;
  const knob = new Mesh(new SphereGeometry(0.22, 32, 24), gold);
  knob.position.y = -3.4;
  mirror.add(frameRing, face, handle, knob);
  mirror.position.y = 0.9;
  group.add(mirror);
  const pearls = [0, 1, 2].map(() => {
    const p = new Mesh(new SphereGeometry(0.2, 32, 24), pearl);
    group.add(p);
    return p;
  });
  group.rotation.z = 0.18;
  const tick = (t: number, px: number, py: number) => {
    mirror.rotation.y = Math.sin(t * 0.6) * 0.7 + px * 0.35;
    mirror.rotation.x = -0.1 + py * 0.15;
    pearls.forEach((p, i) => {
      const a = t * 0.7 + (i * Math.PI * 2) / 3;
      p.position.set(Math.cos(a) * 2.3, 0.9 + Math.sin(a * 1.3) * 0.5, Math.sin(a) * 1.4);
    });
  };
  return { group, tick };
}

/** A hand mirror that sways and leans towards the pointer. Drawing stops off screen and in hidden tabs. */
export default function Hero3D() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.add(new AmbientLight(0xffffff, 0.45));
    const key = new DirectionalLight(0xffffff, 2.6);
    key.position.set(3, 4, 5);
    scene.add(key);
    const accent = new PointLight(ACCENT, 60, 16);
    accent.position.set(-3.5, -1, 3);
    scene.add(accent);

    const { group, tick } = build();
    scene.add(group);

    const camera = new PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0.4, 11);

    const size = () => {
      const { width, height } = host.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
    };
    size();
    const resize = new ResizeObserver(size);
    resize.observe(host);

    let px = 0;
    let py = 0;
    const move = (e: PointerEvent) => {
      px = (e.clientX / innerWidth - 0.5) * 2;
      py = (e.clientY / innerHeight - 0.5) * 2;
    };
    addEventListener("pointermove", move, { passive: true });

    let onScreen = true;
    const seen = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    seen.observe(host);

    let frame = 0;
    let turn = 0;
    let last = performance.now();
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!onScreen || document.hidden) {
        last = now;
        return;
      }
      turn += (now - last) / 1000;
      last = now;
      tick(turn, px, py);
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
      resize.disconnect();
      seen.disconnect();
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: Material) => m.dispose());
      });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={box} className="pointer-events-none absolute inset-y-0 right-0 hidden w-[42%] md:block" aria-hidden />;
}
