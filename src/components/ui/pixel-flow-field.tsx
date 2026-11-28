"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  ReactNode,
  PointerEvent,
} from "react";

import { useReducedMotion } from "motion/react";

export type PixelFlowFieldShape =
  | "square"
  | "circle"
  | "cross";

export interface PixelFlowFieldProps {
  cellSize?: number;
  children?: ReactNode;
  className?: string;
  colors?: string[];
  gap?: number;
  paused?: boolean;
  pointerRadius?: number;
  pointerStrength?: number;
  scatter?: number;
  shape?: PixelFlowFieldShape;
  speed?: number;
  src?: string;
  text?: string;
  weight?: number;
}

type Rgba = [
  number,
  number,
  number,
  number,
];

interface FieldSettings {
  cellSize: number;
  colors: Rgba[];
  fontFamily: string;
  gap: number;
  pointerRadius: number;
  pointerStrength: number;
  scatterSeed: number;
  shape: PixelFlowFieldShape;
  source: HTMLImageElement | null;
  speed: number;
  still: boolean;
  text: string;
  weight: number;
}

interface FieldController {
  destroy: () => void;
  render: () => void;
  resize: () => void;

  setPointer: (
    x: number,
    y: number,
    active: boolean,
  ) => void;

  setRunning: (running: boolean) => void;

  setSettings: (
    settings: FieldSettings,
  ) => void;
}

// ======================================================
// CONFIGURACIÓN GENERAL
// ======================================================

const TAU = Math.PI * 2;

const MAX_DPR = 2;
const MAX_CELLS = 14_000;
const MIN_STEP = 3;
const MIN_COLS = 44;

const TIER_COUNT = 7;
const LATTICE = 4;

const REFORM_MS = 1750;
const STAGGER = 0.45;

const DEFAULT_COLORS = [
  "#25223f",
  "#9368ff",
  "#f2ddff",
];

const FALLBACK_COLORS: Rgba[] = [
  [37, 34, 63, 1],
  [147, 104, 255, 1],
  [242, 221, 255, 1],
];

const clamp = (
  value: number,
  min: number,
  max: number,
) => Math.max(min, Math.min(max, value));

const smoothstep = (value: number) =>
  value * value * (3 - 2 * value);

const lerp = (
  from: number,
  to: number,
  amount: number,
) => from + (to - from) * amount;

// ======================================================
// GENERADOR DETERMINISTA DE RUIDO
// ======================================================

function hash2(x: number, y: number) {
  const value =
    Math.sin(x * 127.1 + y * 311.7 + 74.7) *
    43758.5453123;

  return value - Math.floor(value);
}

function valueNoise(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);

  const fx = smoothstep(x - ix);
  const fy = smoothstep(y - iy);

  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);

  return lerp(
    lerp(a, b, fx),
    lerp(c, d, fx),
    fy,
  );
}

// ======================================================
// SISTEMA DE COLORES
// ======================================================

function toCssColor(value: string) {
  const normalized = value.trim();

  return normalized.startsWith("--")
    ? `var(${normalized})`
    : normalized;
}

function resolveColors(
  inputs: string[],
  host: HTMLElement,
): Rgba[] {
  const probe = document.createElement("span");

  probe.style.display = "none";

  host.appendChild(probe);

  const canvas = document.createElement("canvas");

  canvas.width = 1;
  canvas.height = 1;

  const context = canvas.getContext("2d", {
    willReadFrequently: true,
  });

  try {
    if (!context) return FALLBACK_COLORS;

    return inputs.map((input, index) => {
      const fallback =
        FALLBACK_COLORS[index % FALLBACK_COLORS.length];

      probe.style.color = "";
      probe.style.color = toCssColor(input);

      const computed = getComputedStyle(probe).color;

      if (!computed) return fallback;

      context.clearRect(0, 0, 1, 1);

      context.fillStyle = computed;
      context.fillRect(0, 0, 1, 1);

      const { data } = context.getImageData(
        0,
        0,
        1,
        1,
      );

      return [
        data[0],
        data[1],
        data[2],
        data[3] / 255,
      ] as Rgba;
    });
  } finally {
    probe.remove();
  }
}

function rampColor(
  coverage: number,
  colors: Rgba[],
) {
  const field = colors[0] ?? FALLBACK_COLORS[0];
  const accent = colors[1] ?? FALLBACK_COLORS[1];
  const ink = colors[2] ?? FALLBACK_COLORS[2];

  const low = coverage <= 0.6;

  const from = low ? field : accent;
  const to = low ? accent : ink;

  const t = low
    ? coverage / 0.6
    : (coverage - 0.6) / 0.4;

  const r = Math.round(lerp(from[0], to[0], t));
  const g = Math.round(lerp(from[1], to[1], t));
  const b = Math.round(lerp(from[2], to[2], t));

  const alpha = low
    ? lerp(0.24, 0.92, t)
    : lerp(0.92, 1, t);

  const a =
    alpha * lerp(from[3], to[3], t);

  return `rgba(${r},${g},${b},${a})`;
}

// ======================================================
// ESTRUCTURAS DE PARTÍCULAS
// ======================================================

function createParticleBuffers(count: number) {
  return {
    mask: new Float32Array(count),

    homeX: new Float32Array(count),
    homeY: new Float32Array(count),

    scatterX: new Float32Array(count),
    scatterY: new Float32Array(count),

    wakeX: new Float32Array(count),
    wakeY: new Float32Array(count),

    delay: new Float32Array(count),
  };
}

// ======================================================
// MOTOR CANVAS
// ======================================================

function createFieldController(
  canvas: HTMLCanvasElement,
): FieldController | null {
  const canvasContext = canvas.getContext("2d");

  const sampler = document.createElement("canvas");

  const samplingContext = sampler.getContext("2d", {
    willReadFrequently: true,
  });

  if (!canvasContext || !samplingContext) {
    return null;
  }

  const ctx = canvasContext;
  const sampleCtx = samplingContext;

  let settings: FieldSettings = {
    cellSize: 8,
    colors: FALLBACK_COLORS,
    fontFamily: "system-ui, sans-serif",
    gap: 3,
    pointerRadius: 130,
    pointerStrength: 1,
    scatterSeed: 0,
    shape: "square",
    source: null,
    speed: 1,
    still: false,
    text: "smooth",
    weight: 800,
  };

  let width = 1;
  let height = 1;

  let cols = 1;
  let rows = 1;
  let count = 1;

  let step = 11;
  let cellPx = 8;

  let buffers = createParticleBuffers(1);

  let latticeCols = 2;
  let latticeRows = 2;

  let fieldU = new Float32Array(4);
  let fieldV = new Float32Array(4);

  let tiers: number[][] = [];
  let tierColors: string[] = [];

  let pointerX = 0;
  let pointerY = 0;

  let previousPointerX = 0;
  let previousPointerY = 0;

  let pointerActive = false;

  let running = false;
  let destroyed = false;
  let hasStarted = false;

  let frame = 0;

  let startedAt = performance.now();
  let scatterAt = startedAt;
  let lastFrameAt = startedAt;

  // ====================================================
  // MUESTREO DE TEXTO O MÁSCARA SVG
  // ====================================================

  function drawTextMask() {
    const text = settings.text;

    if (!text) return;

    let fontSize = Math.max(rows * 0.68, 1);

    sampleCtx.font =
      `${settings.weight} ${fontSize}px ${settings.fontFamily}`;

    const measured =
      sampleCtx.measureText(text).width;

    const maxWidth = cols * 0.86;

    if (measured > maxWidth && measured > 0) {
      fontSize *= maxWidth / measured;

      sampleCtx.font =
        `${settings.weight} ${fontSize}px ${settings.fontFamily}`;
    }

    sampleCtx.fillStyle = "#ffffff";

    sampleCtx.textAlign = "center";
    sampleCtx.textBaseline = "middle";

    sampleCtx.fillText(
      text,
      cols / 2,
      rows / 2,
    );
  }

  function sampleSource() {
    sampler.width = cols;
    sampler.height = rows;

    sampleCtx.clearRect(0, 0, cols, rows);

    const source = settings.source;

    let pixels: Uint8ClampedArray | null = null;

    if (
      source &&
      source.naturalWidth > 0 &&
      source.naturalHeight > 0
    ) {
      try {
        const scale = Math.min(
          cols / source.naturalWidth,
          rows / source.naturalHeight,
        );

        const drawWidth =
          source.naturalWidth * scale;

        const drawHeight =
          source.naturalHeight * scale;

        sampleCtx.drawImage(
          source,
          (cols - drawWidth) / 2,
          (rows - drawHeight) / 2,
          drawWidth,
          drawHeight,
        );

        pixels = sampleCtx.getImageData(
          0,
          0,
          cols,
          rows,
        ).data;
      } catch {
        pixels = null;
      }
    }

    // Si la imagen falla, recuperamos el símbolo
    // o texto definido en las propiedades.
    if (!pixels) {
      sampler.width = cols;
      sampler.height = rows;

      try {
        drawTextMask();

        pixels = sampleCtx.getImageData(
          0,
          0,
          cols,
          rows,
        ).data;
      } catch {
        buffers.mask.fill(0);
        return;
      }
    }

    for (let i = 0; i < count; i++) {
      const p = i * 4;

      const luminosity =
        (
          pixels[p] * 0.2126 +
          pixels[p + 1] * 0.7152 +
          pixels[p + 2] * 0.0722
        ) / 255;

      const alpha = pixels[p + 3] / 255;

      const coverage = luminosity * alpha;

      buffers.mask[i] = smoothstep(
        clamp(
          (coverage - 0.08) / (0.86 - 0.08),
          0,
          1,
        ),
      );
    }
  }

  // ====================================================
  // CONSTRUCCIÓN DE LA CUADRÍCULA
  // ====================================================

  function buildGrid() {
    step = Math.max(
      settings.cellSize + settings.gap,
      MIN_STEP,
    );

    cellPx = settings.cellSize;

    const legibleStep = Math.max(
      width / MIN_COLS,
      MIN_STEP,
    );

    if (
      width >= MIN_COLS &&
      legibleStep < step
    ) {
      cellPx *= legibleStep / step;
      step = legibleStep;
    }

    cols = Math.max(1, Math.ceil(width / step));
    rows = Math.max(1, Math.ceil(height / step));

    // Limita las partículas para evitar saturar
    // el procesador en pantallas grandes.
    while (cols * rows > MAX_CELLS) {
      const factor =
        Math.sqrt((cols * rows) / MAX_CELLS) *
        1.01;

      step *= factor;
      cellPx *= factor;

      cols = Math.max(1, Math.ceil(width / step));
      rows = Math.max(1, Math.ceil(height / step));
    }

    count = cols * rows;

    buffers = createParticleBuffers(count);

    latticeCols = Math.ceil(cols / LATTICE) + 2;
    latticeRows = Math.ceil(rows / LATTICE) + 2;

    const latticeCount =
      latticeCols * latticeRows;

    fieldU = new Float32Array(latticeCount);
    fieldV = new Float32Array(latticeCount);

    sampleSource();

    tiers = Array.from(
      { length: TIER_COUNT },
      () => [],
    );

    tierColors = Array.from(
      { length: TIER_COUNT },
      (_, index) =>
        rampColor(
          (index + 0.5) / TIER_COUNT,
          settings.colors,
        ),
    );

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const i = row * cols + col;

        const mask = buffers.mask[i];

        buffers.homeX[i] = (col + 0.5) * step;
        buffers.homeY[i] = (row + 0.5) * step;

        const nx =
          cols > 1 ? col / (cols - 1) : 0;

        const ny =
          rows > 1 ? row / (rows - 1) : 0;

        buffers.delay[i] = clamp(
          nx * 0.55 +
            ny * 0.3 +
            hash2(col, row) * 0.15 -
            mask * 0.16,
          0,
          1,
        );

        buffers.scatterX[i] =
          (
            hash2(
              i + 1,
              settings.scatterSeed * 1.7 + 3.1,
            ) *
              1.25 -
            0.125
          ) * width;

        buffers.scatterY[i] =
          (
            hash2(
              settings.scatterSeed * 2.3 + 7.7,
              i + 1,
            ) *
              1.25 -
            0.125
          ) * height;

        const tier = Math.min(
          TIER_COUNT - 1,
          Math.floor(mask * TIER_COUNT),
        );

        tiers[tier].push(i);
      }
    }
  }

  // ====================================================
  // AJUSTE RESPONSIVE DEL CANVAS
  // ====================================================

  function resize() {
    if (destroyed) return;

    const rect = canvas.getBoundingClientRect();

    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);

    const dpr = Math.min(
      window.devicePixelRatio || 1,
      MAX_DPR,
    );

    const pixelWidth = Math.max(
      1,
      Math.round(width * dpr),
    );

    const pixelHeight = Math.max(
      1,
      Math.round(height * dpr),
    );

    if (canvas.width !== pixelWidth) {
      canvas.width = pixelWidth;
    }

    if (canvas.height !== pixelHeight) {
      canvas.height = pixelHeight;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildGrid();
  }

  // ====================================================
  // FORMAS DE CADA PARTÍCULA
  // ====================================================

  function traceCell(
    x: number,
    y: number,
    size: number,
  ) {
    const half = size / 2;

    if (settings.shape === "circle") {
      ctx.moveTo(x + half, y);

      ctx.arc(
        x,
        y,
        half,
        0,
        TAU,
      );

      return;
    }

    if (settings.shape === "cross") {
      const arm = size * 0.34;

      ctx.rect(
        x - half,
        y - arm / 2,
        size,
        arm,
      );

      ctx.rect(
        x - arm / 2,
        y - half,
        arm,
        size,
      );

      return;
    }

    ctx.rect(
      x - half,
      y - half,
      size,
      size,
    );
  }

  // ====================================================
  // CAMPO DE FLUJO
  // ====================================================

  function updateFlowField(time: number) {
    for (let y = 0; y < latticeRows; y++) {
      for (let x = 0; x < latticeCols; x++) {
        const gx = x * LATTICE * 0.19;
        const gy = y * LATTICE * 0.19;

        const swirl = valueNoise(
          gx,
          gy + time,
        );

        const strength = valueNoise(
          gx + 37.2,
          gy - time * 0.8 + 11.5,
        );

        const angle = swirl * TAU * 1.35;

        const magnitude = 0.35 + 0.65 * strength;

        const index = y * latticeCols + x;

        fieldU[index] =
          Math.cos(angle) * magnitude;

        fieldV[index] =
          Math.sin(angle) * magnitude;
      }
    }
  }

  // ====================================================
  // INTERACCIÓN CON EL PUNTERO
  // ====================================================

  function stampWake(
    px: number,
    py: number,
    dt: number,
  ) {
    const radius = Math.max(
      settings.pointerRadius,
      1,
    );

    const limit = radius * radius;

    const ceiling = step * 2.4;

    const firstCol = clamp(
      Math.floor((px - radius) / step),
      0,
      cols - 1,
    );

    const lastCol = clamp(
      Math.ceil((px + radius) / step),
      0,
      cols - 1,
    );

    const firstRow = clamp(
      Math.floor((py - radius) / step),
      0,
      rows - 1,
    );

    const lastRow = clamp(
      Math.ceil((py + radius) / step),
      0,
      rows - 1,
    );

    for (let row = firstRow; row <= lastRow; row++) {
      for (let col = firstCol; col <= lastCol; col++) {
        const i = row * cols + col;

        const dx = buffers.homeX[i] - px;
        const dy = buffers.homeY[i] - py;

        const squared = dx * dx + dy * dy;

        if (
          squared >= limit ||
          squared === 0
        ) {
          continue;
        }

        const distance = Math.sqrt(squared);

        const falloff = 1 - distance / radius;

        const push =
          falloff *
          falloff *
          settings.pointerStrength *
          radius *
          3.4 *
          dt;

        buffers.wakeX[i] = clamp(
          buffers.wakeX[i] +
            (dx / distance) * push,
          -ceiling,
          ceiling,
        );

        buffers.wakeY[i] = clamp(
          buffers.wakeY[i] +
            (dy / distance) * push,
          -ceiling,
          ceiling,
        );
      }
    }
  }

  function advanceWake(dt: number) {
    if (!pointerActive) return;

    const dx =
      pointerX - previousPointerX;

    const dy =
      pointerY - previousPointerY;

    const travel = Math.hypot(dx, dy);

    const substeps = clamp(
      Math.ceil(travel / step),
      1,
      4,
    );

    for (let s = 1; s <= substeps; s++) {
      const t = s / substeps;

      stampWake(
        previousPointerX + dx * t,
        previousPointerY + dy * t,
        dt / substeps,
      );
    }

    previousPointerX = pointerX;
    previousPointerY = pointerY;
  }

  // ====================================================
  // RENDERIZADO DE PARTÍCULAS
  // ====================================================

  function draw() {
    if (destroyed) return;

    ctx.clearRect(0, 0, width, height);

    const now = performance.now();

    const dt = clamp(
      (now - lastFrameAt) / 1000,
      0,
      0.05,
    );

    lastFrameAt = now;

    const elapsed =
      (now - startedAt) / 1000;

    const reform = settings.still
      ? 1
      : clamp(
          (now - scatterAt) / REFORM_MS,
          0,
          1,
        );

    const decay = Math.exp(-dt / 0.42);

    if (!settings.still) {
      updateFlowField(
        elapsed * settings.speed * 0.14,
      );

      advanceWake(dt);
    }

    for (let tier = 0; tier < tiers.length; tier++) {
      const bucket = tiers[tier];

      if (bucket.length === 0) continue;

      ctx.fillStyle = tierColors[tier];

      ctx.beginPath();

      for (const i of bucket) {
        const mask = buffers.mask[i];

        let x = buffers.homeX[i];
        let y = buffers.homeY[i];

        let magnitude = 0.55;
        let scale = 1;

        if (!settings.still) {
          const col = i % cols;

          const row = Math.floor(i / cols);

          const gridX = col / LATTICE;
          const gridY = row / LATTICE;

          const ix = Math.floor(gridX);
          const iy = Math.floor(gridY);

          const tx = gridX - ix;
          const ty = gridY - iy;

          const corner =
            iy * latticeCols + ix;

          const below =
            corner + latticeCols;

          const u = lerp(
            lerp(
              fieldU[corner],
              fieldU[corner + 1],
              tx,
            ),
            lerp(
              fieldU[below],
              fieldU[below + 1],
              tx,
            ),
            ty,
          );

          const v = lerp(
            lerp(
              fieldV[corner],
              fieldV[corner + 1],
              tx,
            ),
            lerp(
              fieldV[below],
              fieldV[below + 1],
              tx,
            ),
            ty,
          );

          magnitude = Math.abs(u) + Math.abs(v);

          buffers.wakeX[i] *= decay;
          buffers.wakeY[i] *= decay;

          const amplitude =
            step * 0.95 * (1 - mask * 0.84);

          x +=
            u * amplitude +
            buffers.wakeX[i];

          y +=
            v * amplitude +
            buffers.wakeY[i];

          if (reform < 1) {
            const local = clamp(
              (
                reform -
                buffers.delay[i] * STAGGER
              ) / (1 - STAGGER),
              0,
              1,
            );

            const eased =
              1 - Math.pow(1 - local, 3);

            x = lerp(
              buffers.scatterX[i],
              x,
              eased,
            );

            y = lerp(
              buffers.scatterY[i],
              y,
              eased,
            );

            scale = lerp(0.5, 1, eased);
          }
        }

        const size =
          cellPx *
          (
            0.3 +
            0.64 * mask +
            0.2 * magnitude
          ) *
          scale;

        if (size < 0.35) continue;

        if (
          x < -size ||
          x > width + size ||
          y < -size ||
          y > height + size
        ) {
          continue;
        }

        traceCell(x, y, size);
      }

      ctx.fill();
    }
  }

  // ====================================================
  // CICLO DE ANIMACIÓN
  // ====================================================

  function tick() {
    if (destroyed || !running) return;

    draw();

    frame = requestAnimationFrame(tick);
  }

  resize();

  // ====================================================
  // API DEL CONTROLADOR
  // ====================================================

  return {
    destroy() {
      destroyed = true;
      running = false;

      cancelAnimationFrame(frame);

      ctx.setTransform(1, 0, 0, 1, 0, 0);

      ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height,
      );

      sampler.width = 0;
      sampler.height = 0;
    },

    render() {
      draw();
    },

    resize() {
      resize();

      if (!running) draw();
    },

    setPointer(
      x: number,
      y: number,
      active: boolean,
    ) {
      if (!pointerActive || !active) {
        previousPointerX = x;
        previousPointerY = y;
      }

      pointerX = x;
      pointerY = y;

      pointerActive = active;
    },

    setRunning(next: boolean) {
      if (destroyed || running === next) {
        return;
      }

      running = next;

      if (running) {
        lastFrameAt = performance.now();

        if (!hasStarted) {
          hasStarted = true;

          startedAt = lastFrameAt;
          scatterAt = lastFrameAt;
        }

        frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
      }
    },

    setSettings(next: FieldSettings) {
      const rescatter =
        next.scatterSeed !== settings.scatterSeed;

      settings = next;

      resize();

      if (rescatter) {
        scatterAt = performance.now();

        buffers.wakeX.fill(0);
        buffers.wakeY.fill(0);
      }

      if (!running) {
        draw();
      }
    },
  };
}

// ======================================================
// COMPONENTE REACT
// ======================================================

const PixelFlowField = ({
  cellSize = 8,
  children,
  className = "",
  colors = DEFAULT_COLORS,
  gap = 3,
  paused = false,
  pointerRadius = 130,
  pointerStrength = 1,
  scatter = 0,
  shape = "square",
  speed = 1,
  src,
  text = "smooth",
  weight = 800,
}: PixelFlowFieldProps) => {
  const shouldReduceMotion = useReducedMotion();

  const hostRef = useRef<HTMLDivElement>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);

  const fallbackRef = useRef<HTMLDivElement>(null);

  const controllerRef =
    useRef<FieldController | null>(null);

  const [isActive, setIsActive] = useState(false);

  const [loadedSource, setLoadedSource] = useState<{
    key: string;
    image: HTMLImageElement;
  } | null>(null);

  const colorKey = colors.join("|");

  // ====================================================
  // CARGA DE LA MÁSCARA
  // ====================================================

  useEffect(() => {
    if (!src) return;

    let cancelled = false;

    const image = new Image();

    image.crossOrigin = "anonymous";
    image.decoding = "async";

    image.onload = () => {
      if (!cancelled) {
        setLoadedSource({
          key: src,
          image,
        });
      }
    };

    image.onerror = () => {
      if (!cancelled) {
        setLoadedSource(null);
      }
    };

    image.src = src;

    return () => {
      cancelled = true;

      image.onload = null;
      image.onerror = null;
    };
  }, [src]);

  // ====================================================
  // INICIALIZACIÓN DEL CONTROLADOR
  // ====================================================

  useEffect(() => {
    const canvas = canvasRef.current;
    const fallback = fallbackRef.current;

    if (!canvas) return;

    const controller =
      createFieldController(canvas);

    controllerRef.current = controller;

    if (fallback) {
      fallback.hidden = controller !== null;
    }

    if (!controller) return;

    const observer = new ResizeObserver(() => {
      controller.resize();
    });

    observer.observe(canvas);

    return () => {
      observer.disconnect();

      controller.destroy();

      controllerRef.current = null;
    };
  }, []);

  // ====================================================
  // DETECCIÓN DE VISIBILIDAD
  // ====================================================

  useEffect(() => {
    const host = hostRef.current;

    if (!host) return;

    let isOnScreen = false;

    const synchronize = () => {
      setIsActive(
        isOnScreen &&
        document.visibilityState === "visible",
      );
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isOnScreen = entries.some(
          (entry) => entry.isIntersecting,
        );

        synchronize();
      },
    );

    observer.observe(host);

    document.addEventListener(
      "visibilitychange",
      synchronize,
    );

    return () => {
      observer.disconnect();

      document.removeEventListener(
        "visibilitychange",
        synchronize,
      );
    };
  }, []);

  // ====================================================
  // ACTUALIZACIÓN DE LAS PROPIEDADES
  // ====================================================

  useEffect(() => {
    const controller = controllerRef.current;
    const host = hostRef.current;

    if (!controller || !host) return;

    let cancelled = false;

    const resolvedColors = resolveColors(
      colorKey.split("|"),
      host,
    );

    const source =
      loadedSource?.key === src
        ? loadedSource?.image ?? null
        : null;

    function applySettings() {
      if (cancelled || !controller || !host) {
        return;
      }

      controller.setSettings({
        cellSize: Math.max(
          cellSize,
          MIN_STEP,
        ),

        colors: resolvedColors,

        fontFamily:
          window.getComputedStyle(host).fontFamily,

        gap: Math.max(gap, 0),

        pointerRadius: Math.max(
          pointerRadius,
          1,
        ),

        pointerStrength: clamp(
          pointerStrength,
          0,
          1,
        ),

        scatterSeed: scatter,

        shape,
        source,

        speed: Math.max(speed, 0),

        still: shouldReduceMotion === true,

        text,
        weight,
      });

      controller.render();
    }

    applySettings();

    if (document.fonts.status === "loading") {
      document.fonts.ready
        .then(applySettings)
        .catch(() => {
          // Se conserva la fuente disponible.
        });
    }

    return () => {
      cancelled = true;
    };
  }, [
    cellSize,
    colorKey,
    gap,
    pointerRadius,
    pointerStrength,
    scatter,
    shape,
    speed,
    src,
    loadedSource,
    shouldReduceMotion,
    text,
    weight,
  ]);

  // ====================================================
  // CONTROL DE REPRODUCCIÓN VISUAL
  // ====================================================

  useEffect(() => {
    const controller = controllerRef.current;

    if (!controller) return;

    const shouldRun =
      isActive &&
      !paused &&
      !shouldReduceMotion;

    controller.setRunning(shouldRun);

    if (shouldReduceMotion) {
      controller.render();
    }
  }, [
    isActive,
    paused,
    shouldReduceMotion,
  ]);

  // ====================================================
  // EVENTOS DE RATÓN Y PANTALLAS TÁCTILES
  // ====================================================

  function handlePointer(
    event: PointerEvent<HTMLDivElement>,
  ) {
    const canvas = canvasRef.current;

    if (!canvas || shouldReduceMotion) {
      return;
    }

    const rect = canvas.getBoundingClientRect();

    controllerRef.current?.setPointer(
      event.clientX - rect.left,
      event.clientY - rect.top,
      true,
    );
  }

  function releasePointer() {
    controllerRef.current?.setPointer(
      0,
      0,
      false,
    );
  }

  const fallbackColor = toCssColor(
    colors[1] ??
    colors[0] ??
    DEFAULT_COLORS[1],
  );

  const fallbackStep = Math.max(
    cellSize + gap,
    MIN_STEP,
  );

  // ====================================================
  // INTERFAZ FINAL DEL COMPONENTE
  // ====================================================

  return (
    <div
      ref={hostRef}
      className={[
        "pixel-host",
        className,
      ].filter(Boolean).join(" ")}
      onPointerMove={handlePointer}
      onPointerDown={handlePointer}
      onPointerLeave={releasePointer}
      onPointerCancel={releasePointer}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") {
          releasePointer();
        }
      }}
    >
      <div
        ref={fallbackRef}
        aria-hidden="true"
        className="pixel-layer pixel-fallback"
        style={{
          backgroundImage:
            `radial-gradient(${fallbackColor} 1px, transparent 1px)`,

          backgroundSize:
            `${fallbackStep}px ${fallbackStep}px`,
        }}
      />

      <div
        aria-hidden="true"
        className="pixel-layer"
      >
        <canvas
          ref={canvasRef}
          className="pixel-canvas"
        />
      </div>

      <div className="pixel-content">
        {children}
      </div>
    </div>
  );
};

export default PixelFlowField;