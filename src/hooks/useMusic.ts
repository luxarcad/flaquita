import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { tracks } from "../data/music";

function createAudioGraph(audio: HTMLAudioElement) {
  const context = new AudioContext();

  try {
    const analyser = context.createAnalyser();

    analyser.fftSize = 512;
    analyser.smoothingTimeConstant = 0.8;

    const source = context.createMediaElementSource(audio);

    source.connect(analyser);
    analyser.connect(context.destination);

    const bins = new Uint8Array(
      analyser.frequencyBinCount,
    );

    return {
      context,
      analyser,
      source,
      bins,
    };
  } catch (error) {
    void context.close();
    throw error;
  }
}

export function useMusic() {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const graphRef = useRef<
    ReturnType<typeof createAudioGraph> | null
  >(null);

  const currentRef = useRef(0);

  const [trackIndex, setTrackIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.35);
  const [error, setError] = useState("");

  // React ejecuta esta función al montar
  // o desmontar el elemento de audio.
  const attachAudio = useCallback(
    (element: HTMLAudioElement | null) => {
      audioRef.current = element;
    },
    [],
  );

  const playTrack = useCallback(
    async (index: number) => {
      const audio = audioRef.current;

      if (!audio || tracks.length === 0) return;

      const normalized =
        ((index % tracks.length) + tracks.length) %
        tracks.length;

      const track = tracks[normalized];

      if (!track) return;

      try {
        setError("");

        if (!graphRef.current) {
          try {
            graphRef.current = createAudioGraph(audio);
          } catch {
            // El reproductor puede funcionar
            // sin visualización de frecuencias.
          }
        }

        if (audio.getAttribute("src") !== track.src) {
          audio.src = track.src;
        }

        currentRef.current = normalized;

        setTrackIndex(normalized);

        audio.volume = volume;

        const resume = graphRef.current?.context.resume();

        await Promise.all([
          audio.play(),
          resume,
        ]);
      } catch (err) {
        if (
          err instanceof DOMException &&
          err.name === "AbortError"
        ) {
          return;
        }

        setPlaying(false);

        setError(
          "No se pudo reproducir esta frecuencia.",
        );
      }
    },
    [volume],
  );

  const toggle = useCallback(async () => {
    const audio = audioRef.current;

    if (!audio) return;

    if (!audio.paused) {
      audio.pause();
      return;
    }

    await playTrack(currentRef.current);
  }, [playTrack]);

  const next = useCallback(() => {
    return playTrack(currentRef.current + 1);
  }, [playTrack]);

  const previous = useCallback(() => {
    return playTrack(currentRef.current - 1);
  }, [playTrack]);

  const changeVolume = useCallback((value: number) => {
    const normalized = Math.max(0, Math.min(1, value));

    setVolume(normalized);

    if (audioRef.current) {
      audioRef.current.volume = normalized;
    }
  }, []);

  const readEnergy = useCallback(() => {
    const graph = graphRef.current;
    const audio = audioRef.current;

    if (!graph || !audio || audio.paused) {
      return 0;
    }

    graph.analyser.getByteFrequencyData(graph.bins);

    let sum = 0;

    const count = Math.min(6, graph.bins.length);

    if (count === 0) return 0;

    for (let i = 0; i < count; i++) {
      sum += graph.bins[i];
    }

    return sum / (count * 255);
  }, []);

  const onPlay = useCallback(() => {
    setPlaying(true);
    setError("");
  }, []);

  const onPause = useCallback(() => {
    setPlaying(false);
  }, []);

  const onError = useCallback(() => {
    setPlaying(false);

    setError(
      "Comprueba que exista el archivo MP3.",
    );
  }, []);

  useEffect(() => {
    const audio = audioRef.current;

    return () => {
      audio?.pause();

      const graph = graphRef.current;

      if (graph) {
        graph.source.disconnect();
        graph.analyser.disconnect();

        if (graph.context.state !== "closed") {
          void graph.context.close();
        }

        graphRef.current = null;
      }
    };
  }, []);

  return {
    attachAudio,
    trackIndex,
    playing,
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
  };
}