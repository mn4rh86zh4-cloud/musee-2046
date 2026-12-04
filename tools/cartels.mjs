// Sort, en JSON, le texte des cartels tel que l'affiche app.js. Utilisé par generer_voix.py.
import { loadCatalogue } from './catalogue.mjs';

const { pieces, isFuture } = loadCatalogue();
console.log(JSON.stringify(pieces.map(p => ({
  id: p.id, futur: isFuture(p), texte: p.texte, imagine: p.imagine, faits: p.faits, nuance: p.nuance, bati: p.bati
}))));
