# Le Musée des Réussites de l’Humanité (2006–2046)

Projet pour **La Nuit de l’Info 2026** (20ᵉ édition), sujet « Le musée des réussites de l’Humanité ».

Revenus de 2046, nous avons rapporté six souvenirs du futur, et ils s’effacent déjà. Le musée réunit des réussites documentées entre 2006 et 2026 et des innovations imaginées jusqu’en 2046. Le visiteur les parcourt en 2D ou dans un palais en 3D, et doit les archiver avant que la mémoire ne disparaisse. Le site est ouvert à toutes et tous : accessible, bilingue à l’écoute (français et arabe) et utilisable sans connexion.

## Fonctionnalités

- **Visites guidées** : trois parcours commentés par Mnémo, la conservatrice (Express, Passé → Futur, Espoir climat et science).
- **Salles thématiques** : quatre ailes autour d’une rotonde, avec un plan interactif.
- **Collections insolites** : un cabinet des curiosités filtrable (passé, futur, salle).
- **Expositions permanente et éphémère** : faits sourcés d’un côté, souvenirs fictifs de 2046 de l’autre, clairement signalés comme tels.
- **Mémoire qui s’efface** : la stabilité des souvenirs baisse pendant la visite ; archiver une pièce la consolide.
- **Palais 3D** : architecture et sculptures générées par géométrie procédurale (Three.js), déplacement au clavier, à la souris ou au toucher. L’aile du futur s’illumine à mesure que ses souvenirs sont archivés.
- **Cartels sourcés** : chaque pièce documentée cite ses références ; les limites connues des sources sont affichées.
- **Narration audio** (voix générées avec Google Gemini) : versions courtes et complètes, récits en français et en arabe, transcription à l’écran.
- **Mur participatif** : le visiteur grave son propre souvenir du futur.
- **Accessibilité** : contraste élevé, mode dyslexie, quatre tailles de texte, réduction des animations, mode éco-frugal, navigation au clavier, dialogues accessibles, annonces pour lecteurs d’écran.
- **Hors ligne** : la page autonome contient tout le musée dans un seul fichier.
- **Easter egg** : le terminal de l’IA obscure (tapez `2046`, ou touchez trois fois l’emblème lunaire).

## Technologies

- HTML, CSS et JavaScript natifs, sans framework ni étape de compilation.
- [Three.js](https://threejs.org/) 0.170.0, embarqué dans `musee-2046/vendor/` (licence MIT).
- Node.js 18 ou plus récent pour le serveur local, la génération de la page autonome et les tests, sans aucune dépendance npm.
- Python 3 et `edge-tts`, uniquement pour régénérer les voix (facultatif).

## Structure du projet

```text
.
├── musee-2046/                 Le site
│   ├── index.html              Salles, dialogues et commandes
│   ├── styles.css              Typographie, contrastes, mises en page adaptatives
│   ├── app.js                  Catalogue, récits, préférences, mémoire locale
│   ├── museum3d.js             Palais 3D (géométrie procédurale)
│   ├── audio.js                Narration, carillon et ambiance
│   ├── sources.js              Références de chaque cartel
│   ├── palais.webp             Illustration de l’entrée
│   ├── 404.html                Page « salle introuvable »
│   ├── audio/                  Narrations MP3 et manifeste
│   ├── vendor/                 Three.js 0.170.0 et sa licence
│   └── LISEZMOI.md             Guide de visite détaillé
├── musee-2046-autonome.html    Le musée en un seul fichier (généré)
├── tools/
│   ├── serve.mjs               Serveur statique local
│   ├── build.mjs               Génère la page autonome
│   ├── catalogue.mjs           Lit le catalogue hors navigateur
│   ├── cartels.mjs             Exporte les textes des cartels
│   └── generer_voix.py         Régénère les narrations
├── .github/workflows/pages.yml Déploiement GitHub Pages
├── tests/                      Tests automatiques (node:test)
├── package.json                Scripts npm
└── vercel.json                 Configuration de déploiement
```

## Installation et lancement

Prérequis : [Node.js](https://nodejs.org/) 18 ou plus récent et un navigateur récent. Aucune installation de dépendances n’est nécessaire.

```sh
git clone <adresse-du-dépôt>
cd <dossier-du-dépôt>
npm start
```

Ouvrez ensuite http://127.0.0.1:8046/. Pour un autre port :

```sh
node tools/serve.mjs 8050
```

Le fragment `#espace-3d` ouvre directement la rotonde 3D.

**Sans serveur :** ouvrez `musee-2046-autonome.html` par un double-clic. Le fichier fonctionne sans connexion.

## Modifier le musée

Après toute modification dans `musee-2046/`, régénérez la page autonome :

```sh
npm run build
```

Pour régénérer les narrations après un changement de texte (réseau requis, voir `musee-2046/audio/ENREGISTREMENT.md`) :

```sh
pip install edge-tts==7.4.2
python tools/generer_voix.py
npm run build
```

Les narrations du musée ont été générées avec Google Gemini ; vérifiez ses conditions d’utilisation avant toute diffusion commerciale. Le script `tools/generer_voix.py`, lui, utilise `edge-tts`, un outil non officiel qui passe par le service de synthèse de Microsoft : vérifiez aussi ses droits d’usage, ou remplacez les voix par des enregistrements humains.

## Tests

```sh
npm test
```

Les 15 tests vérifient :

- le catalogue : identifiants uniques, salles existantes, dates comprises entre 2006 et 2046, futur postérieur à 2026, sources en HTTPS, visites qui mènent à des pièces existantes ;
- l’audio : quatre narrations par pièce, et chaque fichier déclaré existe ;
- le site : ressources locales présentes, casse exacte de chaque chemin (serveurs Linux), aucun appel à Internet pendant la visite, scripts syntaxiquement valides ;
- la page autonome, synchronisée avec les sources ;
- le serveur local : il sert la page, renvoie la page 404 du musée et refuse de sortir du dossier du site.

Pour vérifier seulement la synchronisation de la page autonome :

```sh
npm run check
```

## Déploiement sur GitHub Pages

Le workflow `.github/workflows/pages.yml` lance les tests puis publie `musee-2046/` sur GitHub Pages à chaque push sur `main`. Pour l’activer une fois : dans le dépôt, **Settings → Pages → Source : GitHub Actions**.

Le site est alors servi sur `https://<compte>.github.io/<dépôt>/`.

## Déploiement sur Vercel

Le dépôt est prêt pour Vercel : `vercel.json` publie le dossier `musee-2046/` tel quel, sans framework, après avoir lancé les tests (`npm test`), et ajoute des en-têtes de sécurité et de cache. Aucune variable d’environnement n’est nécessaire.

| Réglage Vercel | Valeur |
|---|---|
| Framework Preset | Other |
| Build Command | `npm test` (déjà dans `vercel.json`) |
| Output Directory | `musee-2046` (déjà dans `vercel.json`) |
| Install Command | par défaut |

Les adresses inconnues affichent `musee-2046/404.html`.

## Contribuer

1. Créez une branche à partir de `main`.
2. Modifiez les sources dans `musee-2046/` (ou les outils dans `tools/`).
3. Lancez `npm run build`, puis `npm test` : tous les tests doivent passer.
4. Vérifiez la visite dans le navigateur, en 2D et en 3D, avec et sans les réglages d’accessibilité.
5. Ouvrez une pull request qui décrit le changement.

Toute nouvelle pièce documentée doit citer au moins une source vérifiable. Tout souvenir du futur doit rester signalé comme fictif.

## Équipe et crédits

Projet réalisé pendant La Nuit de l’Info 2026, 20ᵉ édition, par :

- **Chighaly Khairy** (chef d’équipe)
- Ahmed Med Mahmoud Lefdhil
- Aly Mohamed Med Aly
- Beyrouk Hbib
- Mohamed Ould Abdallahi
- Mohameden El Yedaly
- Moustapha Bechir
- مصطفى فاضل

Crédits :

- Three.js © 2010–2024 three.js authors, licence MIT (`musee-2046/vendor/LICENSE`).
- Narrations : voix de synthèse générées avec Google Gemini.
- Les sources de chaque cartel sont listées dans `musee-2046/sources.js` et affichées dans le musée.
