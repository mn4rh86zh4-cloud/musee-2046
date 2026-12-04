# Le Musée des Réussites de l’Humanité

La Nuit de l’Info 2026 · 20ᵉ édition

## Visiter

Ouvrez le fichier voisin `musee-2046-autonome.html` dans un navigateur récent. Il contient la photographie, le catalogue, les sculptures et Three.js 0.170.0. Une connexion réseau est inutile.

Pour modifier les sources, servez ce dossier depuis la racine du dépôt (Node 18 ou plus récent, aucune dépendance) :

```sh
npm start
```

Ouvrez http://127.0.0.1:8046/. Le fragment `#espace-3d` donne accès à la rotonde.

## Dans le palais

Choisissez une salle depuis le plan ou touchez son seuil lumineux. Glissez pour regarder autour de vous. Les touches W, A, S et D déplacent le regardeur dans la galerie. Un cartel ouvre l’inspection de l’œuvre. Les flèches gauche et droite, ou « Précédente » et « Suivante », passent à la pièce voisine, sans boucle, dans la galerie comme dans le cartel. La visite s’ouvre sur l’archive 2D ; le palais 3D se choisit. Échap permet de quitter la visite ou de revenir en arrière.

Les archives, la netteté des souvenirs et les gravures sont conservées dans ce navigateur. La netteté baisse d’environ un point par minute de visite active, jamais sous 12 %, et pas pendant la lecture, les visites, onglet masqué ou page fermée. Les réglages d’accessibilité s’appliquent aux deux vues. Le mode éco-frugal ouvre l’archive et libère les ressources graphiques. Le terminal secret répond à la séquence 2046 et à trois pressions rapides sur l’emblème lunaire.

## Son

La narration de Mnémo lit les fichiers de `audio/` : par pièce, une version courte pour les visites et une version `-complet` qui lit tout le cartel (sauf les sources). Après toute modification d’un texte, régénérez-les. Ce sont des voix neuronales Microsoft Henri et Denise, alternées d’un socle à l’autre, générées par `tools/generer_voix.py` avec l’outil non officiel `edge-tts` : vérifiez les droits d’usage avant diffusion. Aucun appel réseau à la visite. Pour les remplacer par des voix humaines, voir `audio/ENREGISTREMENT.md`. Les cartels proposent aussi les récits français et arabes de la version mobile. Le sélecteur adapte le texte de lecture à la piste. La case « Écouter chaque étape de la visite » permet à Mnémo de prendre la parole au fil du parcours. En mode éco-frugal, la lecture reste manuelle. Le carillon d’archivage et l’ambiance (3D, désactivée par défaut) suivent le réglage « Couper tout le son » et le volume, dans le tiroir d’accessibilité.

## Régénérer la page autonome

Depuis la racine du dépôt, après toute modification des sources (Node 18 ou plus récent) :

```sh
node tools/build.mjs
node tools/build.mjs --check
```

## Sources du projet

- `index.html` contient les salles, les dialogues et les commandes.
- `sources.js` contient les références de chaque cartel et les points à vérifier.
- `app.js` rassemble le catalogue, les récits, les préférences et la mémoire locale.
- `museum3d.js` construit le bâtiment et les œuvres par géométrie procédurale.
- `audio.js` gère le lecteur de narration, le carillon et l’ambiance.
- `styles.css` définit la typographie, les contrastes et les dispositions adaptatives.
- `palais.webp` est une illustration architecturale de l’entrée.
- `vendor/` contient les modules Three.js 0.170.0 et leur licence MIT.
