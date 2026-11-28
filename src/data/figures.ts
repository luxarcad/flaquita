function createMask(content: string) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg"
      width="512" height="512"
      viewBox="0 0 512 512">
      <g fill="none"
         stroke="white"
         stroke-width="17"
         stroke-linecap="round"
         stroke-linejoin="round">
        ${content}
      </g>
    </svg>
  `;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const figures = [
  {
    id: "moon",
    name: "Flor lunar",
    symbol: "☾",
    colors: ["#25223f", "#9368ff", "#f2ddff"],
    description: "Hasta el caos merece una noche bonita.",
    src: createMask(`
      <path
        fill="white"
        stroke="none"
        d="M280 65
          A184 184 0 1 0 435 354
          A151 151 0 0 1 280 65Z"
      />
      <path d="M350 210 C275 175 287 110 350 155
               C410 105 447 179 350 210Z"/>
      <path d="M350 210 C270 220 280 299 350 245
               C414 309 443 225 350 210Z"/>
      <path d="M350 210 L350 302"/>
    `),
  },

  {
    id: "rose",
    name: "Rosa",
    symbol: "✿",
    colors: ["#352035", "#ed73a9", "#ffe0ec"],
    description: "Bonita, sí. Inofensiva, discutible.",
    src: createMask(`
      <path d="M256 278
               C108 243 107 102 197 123
               C224 45 323 57 339 122
               C439 100 404 244 256 278Z"/>
      <path d="M256 278
               C170 230 169 132 253 118
               C340 130 347 226 256 278Z"/>
      <path d="M203 172 C214 119 310 133 299 185
               C288 228 235 225 231 189
               C230 169 266 159 276 181"/>
      <path d="M256 278 C235 338 280 398 256 463"/>
      <path d="M248 352 C170 367 126 315 120 304
               C199 292 239 320 248 352Z"/>
      <path d="M262 398 C335 401 383 349 390 337
               C315 330 268 365 262 398Z"/>
    `),
  },

  {
    id: "infinity",
    name: "Infinito",
    symbol: "∞",
    colors: ["#172b40", "#62bfdc", "#d2f6ff"],
    description: "Hay conversaciones que jamás deberían tener horario.",
    src: createMask(`
      <path
        stroke-width="30"
        d="M256 256
          C192 130 57 137 57 256
          C57 375 192 382 256 256
          C320 130 455 137 455 256
          C455 375 320 382 256 256Z"
      />
    `),
  },

  {
    id: "lily",
    name: "Lirio",
    symbol: "✧",
    colors: ["#33303c", "#d8c0aa", "#fff7dc"],
    description: "Incluso los días complicados guardan algo de paz.",
    src: createMask(`
      <path d="M256 263 C151 186 143 82 256 42
               C369 82 361 186 256 263Z"/>
      <path d="M256 263 C92 270 46 169 60 104
               C168 110 237 169 256 263Z"/>
      <path d="M256 263 C420 270 466 169 452 104
               C344 110 275 169 256 263Z"/>
      <path d="M256 263 C198 342 109 347 82 280
               C152 239 211 239 256 263Z"/>
      <path d="M256 263 C314 342 403 347 430 280
               C360 239 301 239 256 263Z"/>
      <path d="M256 263 L256 465"/>
      <path d="M256 386 Q179 313 132 348
               Q177 427 256 386Z"/>
    `),
  },

  {
    id: "virgo",
    name: "Virgo",
    symbol: "♍",
    colors: ["#29243f", "#b191fa", "#f0e6ff"],
    description: "Control de calidad aplicado al drama cotidiano.",
    src: createMask(`
      <path
        stroke-width="29"
        d="M90 145
          L90 345
          M90 215
          C90 100 190 100 190 215
          L190 345
          M190 215
          C190 100 290 100 290 215
          L290 345
          C290 420 420 377 408 290
          C398 220 304 220 302 295
          C300 355 366 393 427 405"
      />
    `),
  },

  {
    id: "gemini",
    name: "Géminis",
    symbol: "♊",
    colors: ["#172e3c", "#6ad8dc", "#dafdff"],
    description: "Dos personalidades. Ninguna sabe estarse quieta.",
    src: createMask(`
      <path stroke-width="30"
            d="M105 100 Q256 165 407 100"/>
      <path stroke-width="30"
            d="M105 412 Q256 347 407 412"/>
      <path stroke-width="28" d="M180 131 L180 381"/>
      <path stroke-width="28" d="M332 131 L332 381"/>
    `),
  },
];