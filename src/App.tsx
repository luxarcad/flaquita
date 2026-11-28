import {
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  ArrowDown,
  ArrowUpRight,
  AudioLines,
  CircleHelp,
  Coffee,
  Headphones,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Sparkles,
  Volume2,
} from "lucide-react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import Universe from "./components/Universe";
import ParticleGarden from "./components/ParticleGarden";
import SecretButton from "./components/SecretButton";
import PoemDialog from "./components/PoemDialog";

import { useMusic } from "./hooks/useMusic";

import { poems } from "./data/poems";
import type { PoemId } from "./data/poems";

import { tracks, playlists } from "./data/music";

import "./App.css";

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const appRef = useRef<HTMLDivElement>(null);

  const [activePoem, setActivePoem] =
    useState<PoemId | null>(null);

  const [found, setFound] = useState<PoemId[]>([]);

  const {
    attachAudio,
    playing,
    trackIndex,
    volume,
    error,
    toggle,
    next,
    previous,
    changeVolume,
    readEnergy,
    onPlay,
    onPause,
    onError,
  } = useMusic();

  const totalSecrets = Object.keys(poems).length;
  const allFound = found.length === totalSecrets;

  const currentTrack = tracks[trackIndex];

  function discover(id: PoemId) {
    setFound((current) =>
      current.includes(id)
        ? current
        : [...current, id],
    );

    setActivePoem(id);
  }

  function secret(id: PoemId, className: string) {
    return (
      <SecretButton
        found={found.includes(id)}
        label={`Explorar anomalía ${id}`}
        className={className}
        onDiscover={() => discover(id)}
      />
    );
  }

  useLayoutEffect(() => {
    const root = appRef.current;

    if (!root) return;

    const media = gsap.matchMedia();

    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.from(
          root.querySelectorAll(".hero-copy > *"),
          {
            opacity: 0,
            y: 35,
            duration: 1.1,
            stagger: 0.14,
            ease: "power3.out",
          },
        );

        root
          .querySelectorAll<HTMLElement>(".reveal")
          .forEach((element) => {
            gsap.from(element, {
              opacity: 0,
              y: 40,
              duration: 0.9,
              ease: "power3.out",

              scrollTrigger: {
                trigger: element,
                start: "top 88%",
                once: true,
              },
            });
          });
      },
    );

    return () => {
      media.revert();
    };
  }, []);

  return (
    <div ref={appRef} className="site-shell">
      <Universe readEnergy={readEnergy} />

      <header className="navigation">
        <a className="brand" href="#home">
          <Sparkles size={21} />

          <span>
            ANOMALÍA
            <span className="accent">.</span>
          </span>
        </a>

        <nav aria-label="Navegación principal">
          <a href="#garden">Universo</a>
          <a href="#music">Frecuencias</a>
        </nav>

        <div
          className="discovery-counter"
          aria-live="polite"
        >
          <Sparkles size={15} />

          {found.length}/{totalSecrets}
        </div>
      </header>

      <main>
        {/* 00 — DIAGNÓSTICO */}

        <section className="hero section" id="home">
          <div
            className="hero-orbit"
            aria-hidden="true"
          >
            <div />
            <div />
            <div />
          </div>

          <div className="hero-copy">
            <span className="eyebrow">
              00 / Diagnóstico de una anomalía
            </span>

            <h1>
              El mundo tiene
              <br />
              <em>pequeñas anomalías.</em>
            </h1>

            <p className="hero-description">
              Algunas aparecen sin avisar, cuentan sus dramas,
              se ríen de cosas cuestionables y terminan
              haciendo que los días normales sean un poquito
              menos normales.
            </p>

            <p className="hero-aside">
              Esto no es una declaración. Es una investigación
              científica de dudosa credibilidad.
            </p>

            <div className="hero-actions">
              <a
                className="primary-button"
                href="#garden"
              >
                Iniciar investigación
                <ArrowDown size={18} />
              </a>

              <button
                type="button"
                className="soft-button"
                onClick={() => void toggle()}
              >
                {playing ? (
                  <Pause size={18} />
                ) : (
                  <Headphones size={18} />
                )}

                {playing
                  ? "Pausar sonido"
                  : "Activar sonido"}
              </button>
            </div>
          </div>

          <span className="hero-coordinate">
            19° N / Frecuencia desconocida
          </span>

          {secret("moon", "secret-hero")}
        </section>

        {/* 01 — ARCHIVO ESTELAR */}

        <section className="section" id="garden">
          <div className="section-heading reveal">
            <span className="eyebrow">
              01 / Archivo estelar
            </span>

            <h2>
              Cosas que el universo
              <br />
              <em>no sabe explicar.</em>
            </h2>

            <p>
              Seis formas. Seis estados de ánimo. Ninguna
              explicación razonable de por qué existen aquí.
            </p>
          </div>

          <div className="reveal">
            <ParticleGarden>
              {secret("noise", "secret-garden")}
            </ParticleGarden>
          </div>
        </section>

        {/* 02 — NAVEGACIÓN DE LO ABSURDO */}

        <section className="section" id="diagnosis">
          <div className="section-heading reveal">
            <span className="eyebrow">
              02 / Navegación de lo absurdo
            </span>

            <h2>
              Expediente de una
              <br />
              <em>persona peculiar.</em>
            </h2>

            <p>
              Datos recopilados mediante conversaciones,
              observación y una cantidad preocupante de chisme.
            </p>
          </div>

          <div className="diagnostic-grid reveal">
            <article className="diagnostic-card">
              <Coffee size={26} />

              <span>REGISTRO 001</span>

              <h3>Capacidad narrativa</h3>

              <strong>Impresionante.</strong>

              <p>
                Una historia de cinco minutos puede convertirse
                en una serie de tres temporadas.
              </p>

              <div className="status-line">
                <i />
                En constante expansión
              </div>
            </article>

            <article className="diagnostic-card">
              <AudioLines size={26} />

              <span>REGISTRO 002</span>

              <h3>Nivel de caos</h3>

              <strong>Incatalogable.</strong>

              <p>
                Los científicos abandonaron el estudio.
                Dijeron que necesitaban vacaciones.
              </p>

              <div className="status-line">
                <i />
                Comportamiento impredecible
              </div>

              {secret("chaos", "secret-diagnostic")}
            </article>

            <article className="diagnostic-card">
              <CircleHelp size={26} />

              <span>REGISTRO 003</span>

              <h3>Color favorito</h3>

              <strong>ERROR 404.</strong>

              <p>
                Curiosamente, conozco los dramas, pero este
                dato continúa siendo información clasificada.
              </p>

              <div className="status-line">
                <i />
                Investigación pendiente
              </div>
            </article>
          </div>

          <div className="note-strip reveal">
            <Sparkles size={20} />

            <p>
              Conclusión provisional: hay personas que
              mejoran un día sin siquiera proponérselo.
            </p>
          </div>
        </section>

        {/* 03 — ANOMALÍA SONORA */}

        <section className="section" id="music">
          <div className="section-heading reveal">
            <span className="eyebrow">
              03 / Anomalía sonora
            </span>

            <h2>
              Canciones que
              <br />
              <em>dicen demasiado.</em>
            </h2>

            <p>
              Algunas conversaciones tienen banda sonora.
              Otras necesitarían hasta créditos finales.
            </p>
          </div>

          <div className="playlist-grid reveal">
            <article className="playlist-card spotify-card">
              <div className="playlist-icon">
                <Music2 size={32} />
              </div>

              <span className="eyebrow">
                Frecuencia S
              </span>

              <h3>Para los días extraños.</h3>

              <p>
                Música para pensar, reír, sobrepensar y
                fingir que no estamos sobrepensando.
              </p>

              <a
                href={playlists.spotify}
                target="_blank"
                rel="noopener noreferrer"
                className="playlist-link"
              >
                Abrir en Spotify
                <ArrowUpRight size={18} />
              </a>

              {secret("distance", "secret-playlist")}
            </article>

            <article className="playlist-card youtube-card">
              <div className="playlist-icon">
                <Play size={32} />
              </div>

              <span className="eyebrow">
                Frecuencia Y
              </span>

              <h3>Para cuando sobra la noche.</h3>

              <p>
                Selección musical completamente objetiva,
                sin mensajes subliminales. Ajá.
              </p>

              <a
                href={playlists.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="playlist-link"
              >
                Abrir en YouTube
                <ArrowUpRight size={18} />
              </a>

              {secret("lily", "secret-playlist")}
            </article>
          </div>
        </section>

        {/* 04 — EPÍLOGO PROVISIONAL */}

        <section className="section epilogue">
          <div className="reveal">
            <span className="eyebrow">
              04 / Epílogo provisional
            </span>

            <div className="epilogue-symbol">✧</div>

            <h2>
              No hay conclusión.
              <br />
              <em>Todavía.</em>
            </h2>

            <p>
              No todas las cosas bonitas tienen que explicarse.
              Algunas simplemente merecen un espacio propio
              en el universo.
            </p>

            <div
              className="secret-progress"
              aria-live="polite"
            >
              <span>
                Anomalías recuperadas:{" "}
                {found.length}/{totalSecrets}
              </span>

              <progress
                max={totalSecrets}
                value={found.length}
                aria-label="Secretos encontrados"
              />
            </div>

            {allFound ? (
              <p className="final-message">
                Felicidades, detective. Encontraste todo.
                Bueno, casi todo. Sigue pendiente lo del
                color favorito.
              </p>
            ) : (
              <p className="microcopy">
                Hay cosas escondidas por aquí. Algunas son
                bastante escurridizas.
              </p>
            )}
          </div>

          {secret("final", "secret-final")}
        </section>
      </main>

      <footer className="site-footer">
        <span>
          Diseñado en una noche de decisiones cuestionables.
        </span>

        <span>
          100% código. 0% explicaciones convincentes.
        </span>
      </footer>

      {/* ELEMENTO DE AUDIO NATIVO */}

      <audio
        ref={attachAudio}
        preload="none"
        onPlay={onPlay}
        onPause={onPause}
        onError={onError}
        onEnded={() => void next()}
      />

      {/* REPRODUCTOR FLOTANTE */}

      <aside
        className="music-dock"
        aria-label="Reproductor de música"
      >
        <div
          className={
            playing
              ? "music-art playing"
              : "music-art"
          }
        >
          <Music2 size={22} />
        </div>

        <div className="track-info">
          <strong>
            {currentTrack?.title ?? "Sin canción"}
          </strong>

          <small>
            {currentTrack?.artist ?? ""}
          </small>
        </div>

        <div className="music-controls">
          <button
            type="button"
            className="icon-button"
            aria-label="Canción anterior"
            onClick={() => void previous()}
          >
            <SkipBack size={19} />
          </button>

          <button
            type="button"
            className="play-button"
            aria-label={
              playing ? "Pausar" : "Reproducir"
            }
            onClick={() => void toggle()}
          >
            {playing ? (
              <Pause size={21} />
            ) : (
              <Play size={21} />
            )}
          </button>

          <button
            type="button"
            className="icon-button"
            aria-label="Canción siguiente"
            onClick={() => void next()}
          >
            <SkipForward size={19} />
          </button>
        </div>

        <label className="volume-control">
          <Volume2 size={18} />

          <input
            type="range"
            aria-label="Volumen"
            min="0"
            max="1"
            step="0.01"
            value={volume}
            onChange={(event) =>
              changeVolume(Number(event.target.value))
            }
          />
        </label>

        {error && (
          <p className="audio-error" role="status">
            {error}
          </p>
        )}
      </aside>

      {/* MODAL DE POESÍA */}

      {activePoem && (
        <PoemDialog
          key={activePoem}
          poem={poems[activePoem]}
          onDismiss={() => setActivePoem(null)}
        />
      )}
    </div>
  );
}