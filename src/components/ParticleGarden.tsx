import { useState } from "react";
import type { ReactNode } from "react";

import {
  ChevronLeft,
  ChevronRight,
  Orbit,
} from "lucide-react";

import PixelFlowField from "./ui/pixel-flow-field";
import { figures } from "../data/figures";

interface ParticleGardenProps {
  children?: ReactNode;
}

export default function ParticleGarden({
  children,
}: ParticleGardenProps) {
  const [index, setIndex] = useState(0);
  const [scatter, setScatter] = useState(0);

  const figure = figures[index];

  function changeFigure(direction: number) {
    setIndex(
      (current) =>
        (current + direction + figures.length) %
        figures.length,
    );
  }

  return (
    <div className="garden">
      <div className="particle-stage">
        <PixelFlowField
          key={figure.id}
          className="figure-field"
          src={figure.src}
          text={figure.symbol}
          colors={figure.colors}
          cellSize={5}
          gap={2}
          shape="circle"
          speed={0.85}
          scatter={scatter}
          pointerRadius={115}
          pointerStrength={0.85}
        />

        <div className="stage-index">
          OBJETO / 0{index + 1}
        </div>

        <div className="stage-meta">
          <span className="eyebrow">
            Manifestación estelar
          </span>

          <h3>{figure.name}</h3>
        </div>

        {children}
      </div>

      <div className="garden-toolbar">
        <button
          className="icon-button"
          aria-label="Figura anterior"
          onClick={() => changeFigure(-1)}
        >
          <ChevronLeft size={22} />
        </button>

        <div className="figure-description">
          <p>{figure.description}</p>
        </div>

        <button
          className="icon-button"
          aria-label="Figura siguiente"
          onClick={() => changeFigure(1)}
        >
          <ChevronRight size={22} />
        </button>
      </div>

      <div className="figure-tabs">
        {figures.map((item, position) => (
          <button
            key={item.id}
            type="button"
            className={
              index === position
                ? "figure-tab active"
                : "figure-tab"
            }
            aria-pressed={index === position}
            onClick={() => setIndex(position)}
          >
            <span>{item.symbol}</span>
            {item.name}
          </button>
        ))}
      </div>

      <button
        className="soft-button scatter-button"
        onClick={() => setScatter((current) => current + 1)}
      >
        <Orbit size={19} />
        Provocar un pequeño desastre
      </button>

      <p className="microcopy">
        Puedes tocar las partículas. No tenemos presupuesto
        para reparar el universo, pero debería reconstruirse
        solo.
      </p>
    </div>
  );
}