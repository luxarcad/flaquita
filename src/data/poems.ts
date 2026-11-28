export interface Poem {
  title: string;
  language: string;
  lang: string;
  original: string[];
  translation: string[];
}

export const poems = {
  moon: {
    title: "Une petite anomalie",
    language: "Francés",
    lang: "fr",

    original: [
      "Dans le bruit, tu fais une pause.",
      "Avec toi, même le lundi marche mieux.",
      "Nul besoin de choisir une couleur :",
      "Au ciel, tu empruntes le désordre des étoiles,",
      "Et je garde la place à côté de moi.",
    ],

    translation: [
      "En medio del ruido, eres una pausa.",
      "Contigo, hasta el lunes funciona mejor.",
      "No hace falta elegir un color:",
      "Le robas al cielo el desorden de las estrellas,",
      "Y yo guardo el lugar a mi lado.",
    ],
  },

  noise: {
    title: "The quiet kind of chaos",
    language: "Inglés",
    lang: "en",

    original: [
      "Funny how the day gets lighter.",
      "Long before the sun gives up.",
      "All your stories bend the clock.",
      "Quiet is never quite your thing.",
      "Underneath the chaos, there is warmth.",
      "If the world asks what changed,",
      "Some things need no explanation.",
    ],

    translation: [
      "Es curioso cómo el día se vuelve más ligero.",
      "Mucho antes de que el sol se rinda.",
      "Todas tus historias doblan el tiempo.",
      "El silencio nunca ha sido lo tuyo.",
      "Debajo del caos, hay calidez.",
      "Si el mundo pregunta qué cambió,",
      "Algunas cosas no necesitan explicación.",
    ],
  },

  chaos: {
    title: "Pequenas coincidências",
    language: "Portugués",
    lang: "pt",

    original: [
      "Falar contigo é esquecer a pressa.",
      "Lá fora, o mundo continua a girar.",
      "Até os dias sem sentido ganham histórias.",
      "Quando ris, a noite demora a chegar.",
      "Um pequeno caos cabe no teu sorriso.",
      "Imagino que o céu tenha inveja.",
      "Talvez seja só coincidência.",
      "Ainda assim, gosto desses dias.",
    ],

    translation: [
      "Hablar contigo es olvidar las prisas.",
      "Afuera, el mundo sigue girando.",
      "Hasta los días sin sentido ganan historias.",
      "Cuando ríes, la noche tarda en llegar.",
      "Un pequeño caos cabe en tu sonrisa.",
      "Imagino que el cielo siente envidia.",
      "Quizá sea solamente una coincidencia.",
      "Aun así, disfruto esos días.",
    ],
  },

  distance: {
    title: "月の秘密",
    language: "Japonés",
    lang: "ja",

    original: [
      "月は何も聞かない。",
      "ただ、夜のそばにいる。",
      "君の話が途切れたら、",
      "星が続きを灯す。",
    ],

    translation: [
      "La luna no pregunta nada.",
      "Solo permanece junto a la noche.",
      "Cuando tu historia se interrumpe,",
      "Las estrellas iluminan su continuación.",
    ],
  },

  lily: {
    title: "Il colore sconosciuto",
    language: "Italiano",
    lang: "it",

    original: [
      "Non conosco il tuo colore preferito,",
      "ma riconosco il suono delle tue risate.",
      "Certe cose non hanno bisogno di un nome,",
      "basta che ritornino, ogni tanto.",
    ],

    translation: [
      "No conozco tu color favorito,",
      "pero reconozco el sonido de tus risas.",
      "Ciertas cosas no necesitan un nombre,",
      "basta con que regresen de vez en cuando.",
    ],
  },

  final: {
    title: "Coincidencias sospechosas",
    language: "Español",
    lang: "es",

    original: [
      "Cada vez que el mundo se pone serio,",
      "Un comentario tuyo lo descompone.",
      "Y el lunes se cree viernes,",
      "Entre dramas y risas prestadas.",
      "Ya no sé qué color tiene un buen día,",
      "Aunque empieza a parecerse a ti.",
    ],

    translation: [
      "Cada vez que el mundo se pone serio,",
      "Un comentario tuyo lo descompone.",
      "Y el lunes se cree viernes,",
      "Entre dramas y risas prestadas.",
      "Ya no sé qué color tiene un buen día,",
      "Aunque empieza a parecerse a ti.",
    ],
  },
} satisfies Record<string, Poem>;

export type PoemId = keyof typeof poems;