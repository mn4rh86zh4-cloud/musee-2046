import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { readSite, SITE } from '../tools/catalogue.mjs';
import { createSiteServer, resolvePath } from '../tools/serve.mjs';

const TOOLS = new URL('../tools/', import.meta.url);
const SCRIPTS = ['sources.js', 'audio/manifest.js', 'audio.js', 'app.js', 'museum3d.js'];

test('chaque ressource locale citée par index.html existe', () => {
  const html = readSite('index.html');
  const refs = [...html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)].map(m => m[1])
    .filter(r => !/^(https?:|data:|mailto:)/.test(r));
  assert.ok(refs.length > 0);
  for (const ref of refs) assert.ok(existsSync(new URL(ref, SITE)), `ressource absente : ${ref}`);
  const imports = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  for (const path of Object.values(imports)) assert.ok(existsSync(new URL(path, SITE)), `module absent : ${path}`);
});

// Vercel sert le site depuis Linux : la casse des chemins doit correspondre exactement aux fichiers.
function existsExactCase(relative) {
  let dir = fileURLToPath(SITE);
  for (const part of relative.replace(/^\.\//, '').split('/')) {
    if (part === '.' || part === '') continue;
    let entries;
    try { entries = readdirSync(dir); } catch { return false; }
    if (!entries.includes(part)) return false;
    dir = dir.replace(/[\\/]$/, '') + '/' + part;
  }
  return true;
}

function siteReferences() {
  const html = readSite('index.html');
  const refs = [...html.matchAll(/(?:src|href)="([^"#][^"]*)"/g)].map(m => m[1])
    .filter(r => !/^(https?:|data:|mailto:)/.test(r));
  const importmap = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  const addons = [...readSite('museum3d.js').matchAll(/import\('three\/addons\/([^']+)'\)/g)]
    .map(m => importmap['three/addons/'] + m[1]);
  const css = [...readSite('styles.css').matchAll(/url\((['"]?)(?!data:|#)([^'")]+)\)/g)].map(m => m[2]);
  const sandbox = { window: {} };
  new Function('window', readSite('audio/manifest.js'))(sandbox.window);
  return [...refs, importmap.three, ...addons, ...css, ...Object.values(sandbox.window.MUSEE_AUDIO.clips), '404.html'];
}

test('chaque chemin respecte exactement la casse des fichiers (serveurs Linux)', () => {
  const refs = siteReferences();
  assert.ok(refs.length > 50, `trop peu de références trouvées (${refs.length})`);
  for (const ref of refs) assert.ok(existsExactCase(ref), `casse ou chemin incorrect : ${ref}`);
});

test('la visite ne charge rien depuis Internet', () => {
  // Seuls les liens vers les sources (sources.js) et l’espace de noms SVG pointent hors du site.
  for (const file of ['index.html', 'styles.css', 'app.js', 'audio.js', 'museum3d.js']) {
    const urls = (readSite(file).match(/https?:\/\/[^\s"'`)<]+/g) || [])
      .filter(u => !u.startsWith('http://www.w3.org/'));
    assert.deepEqual(urls, [], `${file} appelle une ressource externe`);
  }
});

test('les scripts du site sont syntaxiquement valides', () => {
  for (const file of SCRIPTS) {
    const run = spawnSync(process.execPath, ['--check', fileURLToPath(new URL(file, SITE))], { encoding: 'utf8' });
    assert.equal(run.status, 0, `${file} : ${run.stderr}`);
  }
});

test('la page autonome est synchronisée avec les sources', () => {
  const run = spawnSync(process.execPath, [fileURLToPath(new URL('build.mjs', TOOLS)), '--check'], { encoding: 'utf8' });
  assert.equal(run.status, 0, run.stdout + run.stderr);
});

test('le serveur local refuse de sortir du dossier du site', () => {
  assert.equal(resolvePath('/../package.json'), null);
  assert.equal(resolvePath('/%2e%2e/package.json'), null);
  assert.equal(resolvePath('/%E0%A4%A'), null);
  assert.ok(resolvePath('/').endsWith('index.html'));
});

test('le serveur local sert la page, ses scripts et répond 404 sinon', async t => {
  const server = createSiteServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const base = `http://127.0.0.1:${server.address().port}`;
  const home = await fetch(base + '/');
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type'), /text\/html/);
  assert.match(await home.text(), /Musée des Réussites/);
  const script = await fetch(base + '/app.js');
  assert.equal(script.status, 200);
  assert.match(script.headers.get('content-type'), /javascript/);
  await script.arrayBuffer();
  const missing = await fetch(base + '/introuvable.js');
  assert.equal(missing.status, 404);
  assert.match(await missing.text(), /Salle introuvable/);
});
