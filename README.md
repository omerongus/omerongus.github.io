# omerongus.github.io

Web de omerongus: https://omerongus.github.io/

- `index.html`: página en español
- `en/index.html`: página en inglés
- `i18n.js`: textos del minijuego y de la lista de juegos, en ambos idiomas
- `game.js`: minijuego de la portada
- `repos.js`: lista de juegos. Muestra los repos públicos de la organización, con su descripción y su campo *Website* como enlace para jugar. Los que no sean juegos se ocultan en `HIDDEN`.
- `style.css`: estilos

No hay nada que compilar: al guardar un cambio en `main`, GitHub Pages lo publica.

Para agregar una noticia, copiar un bloque `<article>` de la sección Noticias en `index.html` y su traducción en `en/index.html`. La más nueva va primero.
