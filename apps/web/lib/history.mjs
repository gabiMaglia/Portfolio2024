// Sección oculta «Así empezó todo» (T-030): el juego propio embebido. Sin sitemap, sin
// llms.txt, sin entrada en robots.txt: el acceso es sólo el hongo del panel Proyectos.
export const HISTORY_PATH = '/history';
export const GAME_URL = 'https://gabimaglia.github.io/MarioArkanoid/';

// noindex requiere que el robot pueda leer la página, por eso robots.txt no la bloquea.
// El canonical propio evita heredar el de la home (`/${locale}`).
export const historyMetadata = ({ locale, title }) => ({
  title,
  robots: { index: false, follow: false },
  alternates: { canonical: `/${locale}${HISTORY_PATH}` },
});
