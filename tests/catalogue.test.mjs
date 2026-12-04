import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { loadCatalogue, SITE } from '../tools/catalogue.mjs';

const { salles, pieces, routes, isFuture, audio } = loadCatalogue();
const years = p => String(p.annee || '').match(/\d{4}/g)?.map(Number) || [];

test('les quatre salles ont un identifiant unique', () => {
  assert.equal(salles.length, 4);
  assert.equal(new Set(salles.map(s => s.id)).size, 4);
});

test('chaque pièce a un identifiant unique, un titre et une salle existante', () => {
  const ids = pieces.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'identifiants en double');
  const salleIds = new Set(salles.map(s => s.id));
  for (const p of pieces) {
    assert.ok(p.titre?.trim(), `${p.id} : titre manquant`);
    assert.ok(salleIds.has(p.salle), `${p.id} : salle inconnue « ${p.salle} »`);
    assert.ok(['permanent', 'ephemere', 'insolite'].includes(p.kind), `${p.id} : type inconnu « ${p.kind} »`);
  }
});

test('le musée expose du passé documenté et des souvenirs du futur', () => {
  assert.ok(pieces.some(p => !isFuture(p)), 'aucune pièce documentée');
  assert.ok(pieces.some(isFuture), 'aucun souvenir du futur');
});

test('les dates restent entre 2006 et 2046, le futur après 2026', () => {
  for (const p of pieces) {
    const ys = years(p);
    assert.ok(ys.length, `${p.id} : année manquante`);
    for (const y of ys) {
      assert.ok(y >= 2006 && y <= 2046, `${p.id} : ${y} hors de 2006–2046`);
      if (isFuture(p)) assert.ok(y > 2026, `${p.id} : souvenir du futur daté de ${y}`);
      else assert.ok(y <= 2026, `${p.id} : pièce documentée datée de ${y}`);
    }
  }
});

test('chaque pièce documentée cite au moins une source en HTTPS', () => {
  for (const p of pieces.filter(p => !isFuture(p))) {
    assert.ok(p.sources.length > 0, `${p.id} : aucune source`);
    for (const s of p.sources) assert.match(s.url, /^https:\/\//, `${p.id} : URL non sécurisée ${s.url}`);
  }
});

test('les visites guidées ne mènent qu’à des pièces existantes', () => {
  const ids = new Set(pieces.map(p => p.id));
  assert.ok(routes.length >= 1);
  for (const r of routes) {
    assert.ok(r.ids.length > 0, `visite ${r.key} vide`);
    for (const id of r.ids) assert.ok(ids.has(id), `visite ${r.key} : pièce inconnue ${id}`);
  }
});

test('chaque pièce a ses narrations courte, complète, française et arabe', () => {
  for (const p of pieces) {
    for (const key of [p.id, p.id + '-complet', p.id + '-fr', p.id + '-ar']) {
      assert.ok(audio.clips[key], `narration manquante : ${key}`);
    }
  }
});

test('chaque fichier audio déclaré existe', () => {
  for (const [key, file] of Object.entries(audio.clips)) {
    assert.ok(existsSync(new URL(file, SITE)), `${key} : fichier absent ${file}`);
  }
});
