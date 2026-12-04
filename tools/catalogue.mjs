// Lit le catalogue du musée (salles, pièces, visites, narrations) sans ouvrir de navigateur.
// Partagé par cartels.mjs et par les tests.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

export const SITE = new URL('../musee-2046/', import.meta.url);

export const readSite = path => readFileSync(new URL(path, SITE), 'utf8').replace(/\r\n/g, '\n');

export function loadCatalogue() {
  const app = readSite('app.js');
  // Le catalogue précède les utilitaires et ne touche pas à la page.
  const end = app.lastIndexOf('/* ----', app.indexOf('Utilitaires'));
  const catalogue = app.slice(0, end) +
    '\nglobalThis.out = { salles: SALLES, pieces: PIECES, routes: routes, isFuture: isFuture };\n})();';
  const sandbox = { window: {} };
  runInNewContext(readSite('sources.js') + '\n' + readSite('audio/manifest.js') + '\n' + catalogue, sandbox);
  return { ...sandbox.out, audio: sandbox.window.MUSEE_AUDIO };
}
