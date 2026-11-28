import { useEffect, useRef } from "react";
import * as THREE from "three";

interface UniverseProps {
  readEnergy: () => number;
}

function createStarTexture() {
  const canvas = document.createElement("canvas");

  canvas.width = 64;
  canvas.height = 64;

  const ctx = canvas.getContext("2d")!;

  const gradient = ctx.createRadialGradient(
    32, 32, 0,
    32, 32, 32,
  );

  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.2, "rgba(255,255,255,0.95)");
  gradient.addColorStop(0.5, "rgba(255,255,255,0.25)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);

  return new THREE.CanvasTexture(canvas);
}

export default function Universe({
  readEnergy,
}: UniverseProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;

    if (!host) return;

    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: "low-power",
      });
    } catch {
      // Permanecerá visible el fondo CSS.
      return;
    }

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );

    camera.position.z = 25;

    renderer.setClearColor(0x000000, 0);

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, 1.6),
    );

    host.appendChild(renderer.domElement);

    const mobile = window.innerWidth < 768;
    const count = mobile ? 650 : 1800;

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color("#b28aff"),
      new THREE.Color("#f39dcc"),
      new THREE.Color("#8ce6ff"),
      new THREE.Color("#f6e9d9"),
    ];

    for (let i = 0; i < count; i++) {
      const offset = i * 3;

      positions[offset] = (Math.random() - 0.5) * 58;
      positions[offset + 1] = (Math.random() - 0.5) * 38;
      positions[offset + 2] = (Math.random() - 0.5) * 32;

      const color =
        palette[Math.floor(Math.random() * palette.length)];

      colors[offset] = color.r;
      colors[offset + 1] = color.g;
      colors[offset + 2] = color.b;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3),
    );

    geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(colors, 3),
    );

    const texture = createStarTexture();

    const material = new THREE.PointsMaterial({
      size: 0.13,
      map: texture,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const stars = new THREE.Points(geometry, material);

    scene.add(stars);

    let pointerX = 0;
    let pointerY = 0;
    let energy = 0;
    let frame = 0;
    let lastFrame = performance.now();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    function resize() {
      const width = host!.clientWidth;
      const height = host!.clientHeight;

      if (!width || !height) return;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setSize(width, height);
      renderer.render(scene, camera);
    }

    function movePointer(event: PointerEvent) {
      pointerX =
        (event.clientX / window.innerWidth - 0.5) * 2;

      pointerY =
        (event.clientY / window.innerHeight - 0.5) * 2;
    }

    function animate(now: number) {
      const dt = Math.min((now - lastFrame) / 1000, 0.05);

      lastFrame = now;

      const targetEnergy = readEnergy();

      energy += (targetEnergy - energy) * 0.08;

      stars.rotation.y += dt * (0.008 + energy * 0.05);
      stars.rotation.z += dt * 0.004;

      stars.scale.setScalar(1 + energy * 0.07);

      material.size = 0.12 + energy * 0.18;
      material.opacity = 0.62 + energy * 0.38;

      camera.position.x +=
        (pointerX * 0.9 - camera.position.x) * 0.025;

      camera.position.y +=
        (-pointerY * 0.6 - camera.position.y) * 0.025;

      host!.style.setProperty(
        "--pulse",
        energy.toFixed(3),
      );

      renderer.render(scene, camera);

      frame = requestAnimationFrame(animate);
    }

    function syncMotion() {
      cancelAnimationFrame(frame);

      if (
        !reducedMotion.matches &&
        !document.hidden
      ) {
        lastFrame = performance.now();
        frame = requestAnimationFrame(animate);
      } else {
        host!.style.setProperty("--pulse", "0");
        renderer.render(scene, camera);
      }
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", movePointer);

    document.addEventListener(
      "visibilitychange",
      syncMotion,
    );

    reducedMotion.addEventListener("change", syncMotion);

    resize();
    syncMotion();

    return () => {
      cancelAnimationFrame(frame);

      window.removeEventListener("resize", resize);

      window.removeEventListener(
        "pointermove",
        movePointer,
      );

      document.removeEventListener(
        "visibilitychange",
        syncMotion,
      );

      reducedMotion.removeEventListener(
        "change",
        syncMotion,
      );

      geometry.dispose();
      material.dispose();
      texture.dispose();
      renderer.dispose();

      renderer.domElement.remove();
    };
  }, [readEnergy]);

  return (
    <div
      className="universe"
      ref={hostRef}
      aria-hidden="true"
    />
  );
}