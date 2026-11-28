import { useEffect, useRef, useState } from "react";

import { Languages, Sparkles, X } from "lucide-react";
import gsap from "gsap";

import type { Poem } from "../data/poems";

interface PoemDialogProps {
  poem: Poem;
  onDismiss: () => void;
}

export default function PoemDialog({
  poem,
  onDismiss,
}: PoemDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [translated, setTranslated] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (!dialog) return;

    dialog.showModal();

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const tween = reducedMotion
    ? null
    : gsap.fromTo(
      dialog,
      { opacity: 0, y: 24, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 0.48,
        ease: "power3.out",
      },
    );

    return () => {
      tween?.kill();
      gsap.set(dialog, { clearProps: "all" });

      if (dialog.open) dialog.close();
    };
  }, []);

  const lines = translated
    ? poem.translation
    : poem.original;

  return (
    <dialog
      className="poem-dialog"
      ref={dialogRef}
      aria-labelledby="poem-title"
      onCancel={(event) => {
        event.preventDefault();
        onDismiss();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onDismiss();
        }
      }}
    >
      <div className="poem-inner">
        <button
          type="button"
          className="icon-button poem-close"
          aria-label="Cerrar poema"
          onClick={onDismiss}
        >
          <X size={20} />
        </button>

        <div className="poem-symbol">
          <Sparkles size={28} />
        </div>

        <span className="eyebrow">
          Archivo recuperado / {poem.language}
        </span>

        <h2 id="poem-title">{poem.title}</h2>

        <div
          className="verse"
          lang={translated ? "es" : poem.lang}
        >
          {lines.map((line, index) => (
            <p key={index}>{line}</p>
          ))}
        </div>

        {poem.lang !== "es" && (
          <button
            type="button"
            className="soft-button"
            aria-pressed={translated}
            onClick={() => setTranslated(!translated)}
          >
            <Languages size={17} />

            {translated
              ? "Ver versión original"
              : "Traducir al español"}
          </button>
        )}

        <small className="poem-footer">
          Este archivo no tiene ninguna intención sospechosa.
          Supuestamente.
        </small>
      </div>
    </dialog>
  );
}