const base = import.meta.env.BASE_URL;

export const tracks = [
  {
    title: "Frecuencia 01",
    artist: "Algo para empezar",
    src: `${base}audio/track-01.mp3`,
  },
  {
    title: "Frecuencia 02",
    artist: "Caos seleccionado",
    src: `${base}audio/track-02.mp3`,
  },
  {
    title: "Frecuencia 03",
    artist: "Después de medianoche",
    src: `${base}audio/track-03.mp3`,
  },
  {
    title: "Frecuencia 04",
    artist: "Una coincidencia más",
    src: `${base}audio/track-04.mp3`,
  },
];

export const playlists = {
  spotify: "https://open.spotify.com/",
  youtube: "https://www.youtube.com/",
};