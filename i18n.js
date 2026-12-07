const TEXT = {
  es: {
    keys: "Flechas para moverse, espacio para saltar. Hay que encender todas las letras.",
    touch: "Hay que saltar sobre las letras y encenderlas todas.",
    progress: (n, total) => `${n} de ${total} letras encendidas`,
    win: "¡Todas encendidas!",
    empty: "Todavía no publicamos ningún juego.",
    error: "No se pudo cargar la lista. Nuestros proyectos están en GitHub.",
    play: "Jugar",
    code: "Ver en GitHub"
  },
  en: {
    keys: "Arrow keys to move, space to jump. Light up every letter.",
    touch: "Jump on the letters and light them all up.",
    progress: (n, total) => `${n} of ${total} letters lit`,
    win: "All lit up!",
    empty: "We haven't released any games yet.",
    error: "The list couldn't be loaded. Our projects are on GitHub.",
    play: "Play",
    code: "View on GitHub"
  }
}[document.documentElement.lang === "en" ? "en" : "es"];
