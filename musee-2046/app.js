/* ==========================================================================
   Le Musée des Réussites de l'Humanité (2006–2046)
   La Nuit de l'Info 2026, 20e édition
   JavaScript sans dépendance : ouverture, ciel génératif, plans SVG,
   mémoire éphémère, visites guidées, mur participatif, accessibilité.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     Données
     ------------------------------------------------------------------ */

  var SALLES = [
    { id: 'vie', nom: "Cabinet des Hasards Heureux & Percées", lignes: ['Salle', 'IV'], motto: 'Réparer le vivant, une cellule à la fois.' },
    { id: 'ciel', nom: "Savants Fous, Génie & Concours Lépine", lignes: ['Salle', 'I'], motto: "Regarder plus loin que jamais, et rallumer une étoile sur Terre." },
    { id: 'terre', nom: "Pavillon du Vivant & Résilience Climatique", lignes: ['Salle', 'II'], motto: "Rendre l'eau, l'air et le plastique à leur cycle." },
    { id: 'communs', nom: "Galerie des Collectifs, Santé & Sobriété", lignes: ['Salle', 'III'], motto: "Ce que l'on construit à plusieurs, souvent par accident." }
  ];

  var FAMILLES = {
    savant: 'Savants un peu fous',
    lepine: 'Inventeurs du Concours Lépine',
    collectif: 'Collectifs passionnés',
    hasard: 'Hasards heureux'
  };

  SALLES.push(SALLES.shift());
  var PIECES = [
Object.assign(    {
      id: 'crispr', kind: 'permanent', salle: 'vie', annee: '2012', tri: 2012, code: 'MR-P-2012-CRS', bp: 'helix',
      titre: 'Les ciseaux génétiques CRISPR-Cas9',
      accroche: "Deux chercheuses transforment une défense de bactérie en outil pour réécrire l'ADN.",
      texte: "En 2012, Emmanuelle Charpentier et Jennifer Doudna montrent qu'un mécanisme immunitaire de bactérie peut couper l'ADN à l'endroit choisi. Onze ans plus tard, un premier traitement fondé sur cette technique est autorisé contre la drépanocytose.",
      faits: [
        'Article fondateur publié dans la revue Science en juin 2012.',
        "Prix Nobel de chimie 2020 : pour la première fois, deux femmes seules se partagent ce prix.",
        'Fin 2023, le traitement Casgevy est autorisé au Royaume-Uni, puis aux États-Unis, contre la drépanocytose.'
      ],
      nuance: "Ce traitement coûte plus de deux millions de dollars par patient. Il reste inaccessible dans les pays où la drépanocytose est la plus répandue."
    }, {"salle": "vie", "annee": "2012–2024", "titre": "Ciseaux génétiques CRISPR-Cas9 & thérapie Casgevy", "accroche": "Outil de précision d'édition génétique ayant abouti au premier traitement génique approuvé contre la drépanocytose.", "tri": 2024, "kind": "permanent", "code": "INV. 01"}),
Object.assign(    {
      id: 'off', kind: 'insolite', salle: 'communs', annee: '2012', tri: 2012, code: 'CI-2012-OFF', bp: 'barcode', familles: ['collectif'],
      titre: 'Open Food Facts',
      accroche: 'Des bénévoles photographient les étiquettes pour que chacun sache ce qu’il mange.',
      texte: "Lancée en France en 2012, Open Food Facts est une base de données libre et collaborative sur les produits alimentaires. N'importe qui peut scanner un code-barres, ajouter des photos et compléter la liste des ingrédients.",
      faits: [
        'Plusieurs millions de produits référencés dans le monde.',
        'Données publiées sous licence ouverte et réutilisées par de nombreuses applications.',
        "Portée par une association à but non lucratif, indépendante de l'industrie agroalimentaire."
      ],
      nuance: 'Une base collaborative contient des erreurs, et chacun peut aussi corriger celles des autres.'
    }, {"salle": "communs", "annee": "2012–2026", "titre": "Open Food Facts", "accroche": "Base de données citoyenne, mondiale et indépendante pour la transparence alimentaire rassemblant plus de 4 millions de produits.", "tri": 2026, "kind": "permanent", "code": "INV. 02"}),
Object.assign(    {
      id: 'petase', kind: 'insolite', salle: 'terre', annee: '2016–2018', tri: 2016, code: 'CI-2018-PET', bp: 'bottle', familles: ['hasard'],
      titre: 'La bactérie qui mangeait les bouteilles',
      accroche: 'Découverte près d’une usine de recyclage, puis améliorée par erreur.',
      texte: "En 2016, des chercheurs japonais décrivent Ideonella sakaiensis, une bactérie trouvée près d'un site de recyclage de Sakai, capable de digérer le plastique PET. En 2018, en étudiant la structure de son enzyme, une équipe britannique et américaine la rend par accident plus efficace.",
      faits: [
        'Découverte publiée dans Science en mars 2016.',
        "La mutation de 2018 améliore l'enzyme de façon modeste, ce qui montre qu'elle peut encore progresser.",
        "En France, l'entreprise Carbios développe avec l'INSA Toulouse un recyclage enzymatique du PET à grande échelle."
      ],
      nuance: 'Le recyclage par enzymes ne règle pas la surproduction de plastique : réduire à la source reste la priorité.'
    }, {"salle": "vie", "annee": "2016–2026", "titre": "Enzyme PETase & Biorecyclage Carbios", "accroche": "Décomposition et biorecyclage enzymatique du plastique en monomères purs, nés d'une découverte scientifique fortuite.", "tri": 2026, "kind": "permanent", "code": "INV. 03"}),
Object.assign(    {
      id: 'jwst', kind: 'permanent', salle: 'ciel', annee: '2021', tri: 2021, code: 'MR-P-2021-JWS', bp: 'hex',
      titre: 'Le télescope James Webb',
      accroche: 'Un origami doré déplié à 1,5 million de kilomètres.',
      texte: "Lancé de Kourou par une Ariane 5 le 25 décembre 2021, le télescope James Webb, fruit d'une coopération entre la NASA, l'ESA et l'agence spatiale canadienne, observe l'univers en infrarouge et remonte jusqu'aux premières galaxies.",
      faits: [
        'Miroir principal de 6,5 mètres, formé de 18 segments hexagonaux recouverts d’or.',
        'Pare-soleil à cinq couches, grand comme un court de tennis.',
        'Placé au point de Lagrange L2, à environ 1,5 million de kilomètres de la Terre.'
      ],
      nuance: "La précision du tir d'Ariane 5 a économisé assez de carburant pour viser une mission nettement plus longue que dix ans."
    }, {"salle": "ciel", "annee": "2021–2026", "titre": "Télescope Spatial James Webb — JWST", "accroche": "Observatoire infrarouge doté de 18 miroirs hexagonaux dorés scrutant l'aube de l'Univers et les premières galaxies.", "tri": 2026, "kind": "permanent", "code": "INV. 04"}),
Object.assign(    {
      id: 'artha', kind: 'insolite', salle: 'vie', annee: '2024', tri: 2024, code: 'CI-2024-ART', bp: 'artha', familles: ['lepine'],
      titre: 'Voir avec le dos',
      accroche: "Une ceinture qui traduit l'espace en vibrations, primée au Concours Lépine.",
      texte: "Artha France a conçu, pour les personnes aveugles et malvoyantes, une petite caméra fixée sur des lunettes qui transmet l'environnement sous forme de picotements sur une ceinture. Avec l'entraînement, le cerveau apprend à lire ces sensations comme une image.",
      faits: [
        'Projet distingué au Concours Lépine 2024.',
        'Le Concours Lépine, créé en 1901 par le préfet Louis Lépine, récompense chaque année des inventrices et inventeurs indépendants.',
        'Le dispositif repose sur la plasticité cérébrale, la capacité du cerveau à réorganiser ses circuits.'
      ],
      nuance: 'Un dispositif tactile complète la canne blanche et le chien guide, il ne les remplace pas.'
    }, {"salle": "ciel", "annee": "2024", "titre": "Artha France — Grand Prix Lépine", "accroche": "Innovation lauréate du Grand Prix du Concours Lépine traduisant l'image d'une caméra de lunettes en impulsions tactiles pour l'autonomie des personnes aveugles.", "tri": 2024, "kind": "permanent", "code": "INV. 05"}),
Object.assign({ id: 'ocean', bp: 'turbine', texte: "Au bord du fleuve, une barrière guide les déchets vers un collecteur. En mer, le défi change d’échelle : séparer des fragments minuscules tout en ménageant le plancton.", faits: ["The Ocean Cleanup, fondée en 2013, a présenté en 2019 son Interceptor, un collecteur fluvial alimenté par le soleil.", "En mai 2026, Mr Turbino, un aspirateur sous-marin, remporte le premier prix du Concours Lépine.", "Intercepter en rivière permet de retenir des déchets avant leur arrivée en mer."], nuance: "Prévenir les rejets reste indispensable." }, {"salle": "terre", "annee": "2013–2026", "titre": "The Ocean Cleanup & Mr Turbino — Lépine 2026", "accroche": "Interception du plastique fluvial par The Ocean Cleanup et aspiration des microplastiques pensée, selon son inventeur, pour épargner la faune marine (Mr Turbino, lauréat du Concours Lépine 2026).", "tri": 2026, "kind": "permanent", "code": "INV. 06"}),
Object.assign(    {
      id: 'vaccin', kind: 'ephemere', salle: 'vie', annee: '2034', tri: 2034, code: 'SV-E-2034-ONC', bp: 'target',
      titre: 'Le vaccin taillé pour une seule tumeur',
      accroche: "Chaque patient reçoit un ARN messager écrit d'après son propre cancer.",
      texte: "En 2046, on se souvient du jour où les vaccins anticancéreux personnalisés sont devenus un traitement courant après la chirurgie. La tumeur est séquencée, un vaccin unique est fabriqué en quelques semaines, et le système immunitaire apprend à reconnaître ce cancer-là.",
      faits: [
        "En 2026, le suivi à cinq ans d'un essai de phase 2b associant un vaccin ARN messager personnalisé (Moderna et MSD) à l'immunothérapie montre un risque de récidive ou de décès réduit de 49 % chez des patients atteints de mélanome.",
        "En août 2026, un essai de phase 3 sur le mélanome atteint son objectif principal. D'autres essais, notamment sur le cancer du poumon, se poursuivent."
      ],
      nuance: "C'est un souvenir de 2046, pas encore un fait : l'autorisation des autorités sanitaires et le recul sur la survie restent à venir."
    }, {"salle": "communs", "annee": "2028–2034", "titre": "Vaccins anticancéreux personnalisés à ARNm", "accroche": "Vaccins conçus sur mesure selon le génome de la tumeur de chaque patient pour entraîner le système immunitaire et réduire le risque de rechute.", "tri": 2034, "kind": "ephemere", "code": "INV. 07"}),
Object.assign(    {
      id: 'eau', kind: 'ephemere', salle: 'terre', annee: '2038', tri: 2038, code: 'SV-E-2038-H2O', bp: 'drops',
      titre: "Boire l'air du désert",
      accroche: "Des panneaux qui récoltent l'eau de l'air pendant la nuit, sans électricité.",
      texte: "Nous avons vu des villages des zones arides équipés de collecteurs à MOF. La nuit, le matériau capte l'humidité de l'air ; au matin, la chaleur du soleil libère quelques litres d'eau potable.",
      faits: [
        "En 2017, un prototype à MOF récolte de l'eau dans un air très sec avec la seule chaleur du soleil.",
        'Le prix Nobel de chimie 2025 consacre la famille de matériaux qui rend cela possible.'
      ],
      nuance: 'En 2026, les quantités récoltées restent faibles et les matériaux coûtent cher. Le souvenir de 2046 suppose des progrès sur les deux fronts.'
    }, {"salle": "terre", "annee": "2030–2038", "titre": "Moissonneurs d'eau atmosphérique solaires à MOFs", "accroche": "Extraction d'eau potable pure directement à partir de l'air sec du désert grâce à la seule énergie solaire et aux structures métallo-organiques (MOFs).", "tri": 2038, "kind": "ephemere", "code": "INV. 08"}),
Object.assign(    {
      id: 'ia', kind: 'ephemere', salle: 'communs', annee: '2042', tri: 2042, code: 'SV-E-2042-NEU', bp: 'chip',
      titre: "L'IA qui ne gaspille plus",
      accroche: "Des puces inspirées du cerveau, qui ne s'allument que lorsqu'il se passe quelque chose.",
      texte: "En 2046, les assistants tiennent dans des puces qui consomment autant qu'une veilleuse. On lisait l'énergie d'une IA comme on lit une étiquette nutritionnelle.",
      faits: [
        "En 2024, l'AFNOR publie un référentiel pour mesurer et réduire l'impact environnemental de l'IA, dite IA frugale.",
        "Les puces neuromorphiques, comme Loihi d'Intel ou NorthPole d'IBM, calculent par impulsions et consomment bien moins que les processeurs graphiques sur certaines tâches."
      ],
      nuance: 'En 2026, ces puces restent expérimentales et les outils pour les programmer sont loin d’être mûrs.'
    }, {"salle": "communs", "annee": "2032–2042", "titre": "IA Frugale & Puces Neuromorphiques — AFNOR SPEC 2314", "accroche": "Référentiel AFNOR SPEC 2314 et puces neuromorphiques bio-inspirées dont les concepteurs annoncent, sur certaines tâches, jusqu'à 100 fois moins d'énergie.", "tri": 2042, "kind": "ephemere", "code": "INV. 09"}),
Object.assign(    {
      id: 'lisa', kind: 'ephemere', salle: 'ciel', annee: '2035', tri: 2035, code: 'SV-E-2035-LSA', bp: 'triangle',
      titre: "LISA écoute l'espace-temps",
      accroche: 'Trois satellites, six faisceaux laser, un triangle de 2,5 millions de kilomètres.',
      texte: "Nous nous rappelons le premier « son » capté par LISA : deux trous noirs géants qui fusionnent au fond de l'univers, enregistrés depuis l'espace. Toute la salle s'était tue.",
      faits: [
        "Mission adoptée par l'Agence spatiale européenne en janvier 2024.",
        'Lancement prévu vers 2035, à bord d’une fusée Ariane 6.'
      ],
      nuance: 'En 2026, LISA est en construction. Ses premières détections restent à venir.'
    }, {"salle": "ciel", "annee": "2035–2044", "titre": "Observatoire Spatial ESA LISA", "accroche": "Triangle laser spatial de 2,5 millions de km conçu pour détecter les ondes gravitationnelles émises par les trous noirs.", "tri": 2044, "kind": "ephemere", "code": "INV. 10"}),
Object.assign(    {
      id: 'fusion', kind: 'ephemere', salle: 'ciel', annee: '2039', tri: 2039, code: 'SV-E-2039-ITR', bp: 'tokamak',
      titre: 'Une étoile allumée en Provence',
      accroche: "ITER, à Cadarache, vise dix fois plus d'énergie produite qu'injectée dans le plasma.",
      texte: "Le souvenir est net sur un point : la salle de contrôle d'ITER qui applaudit, et l'écran qui affiche Q = 10. Le reste se brouille déjà.",
      faits: [
        'ITER est construit à Saint-Paul-lez-Durance, dans les Bouches-du-Rhône, par une coopération de plus de 30 pays.',
        'Objectif : produire 500 mégawatts de puissance de fusion à partir de 50 mégawatts injectés.',
        'Le calendrier révisé en 2024 prévoit les premières expériences deutérium-tritium vers 2039.'
      ],
      nuance: "ITER ne produira pas d'électricité. C'est une expérience qui doit ouvrir la voie à de futures centrales."
    }, {"salle": "vie", "annee": "2034–2045", "titre": "Réacteur à Fusion Magnétique ITER — Q ≥ 10", "accroche": "Démonstration d'un gain énergétique net par fusion nucléaire propre (Q ≥ 10), ouvrant la voie aux centrales électriques du futur.", "tri": 2045, "kind": "ephemere", "code": "INV. 11"}),
Object.assign(    {
      id: 'basalte', kind: 'ephemere', salle: 'terre', annee: '2041', tri: 2041, code: 'SV-E-2041-CO2', bp: 'basalt',
      titre: 'Le carbone changé en pierre',
      accroche: 'Du CO₂ dissous dans l’eau, injecté dans le basalte, devenu roche en deux ans.',
      texte: "En 2046, des sites en Islande et dans d'autres régions volcaniques stockent sous forme de roche une partie du CO₂ capté dans l'air. Les guides racontaient que la pierre « respirait à l'envers ».",
      faits: [
        "En Islande, le projet CarbFix injecte du CO₂ dans le basalte depuis 2012. Une étude publiée dans Science en 2016 montre que plus de 95 % du gaz injecté se minéralise en moins de deux ans.",
        'Le CNRS de Toulouse figure parmi les partenaires scientifiques fondateurs du projet.'
      ],
      nuance: "Capter le CO₂ dans l'air demande beaucoup d'énergie. C'est un complément, jamais un substitut à la baisse des émissions."
    }, {"salle": "terre", "annee": "2035–2046", "titre": "Minéralisation du CO₂ dans le basalte — CarbFix & DAC+S", "accroche": "Capture directe du CO₂ atmosphérique et injection dans le basalte pour le transformer définitivement en roche de calcite solide.", "tri": 2046, "kind": "ephemere", "code": "INV. 12"})
  ];

  var BATI = {
    crispr: "Un visualiseur de séquences ADN : chargez un fichier FASTA et surlignez les motifs NGG où Cas9 peut couper. Une expression régulière et un peu de JavaScript suffisent.",
    arnm: "Un simulateur de traduction : l'ARN messager défile codon par codon et la protéine se construit à l'écran, à partir du code génétique rangé dans un fichier JSON.",
    philae: "Une simulation physique en Canvas : une sonde tombe sur une comète à très faible gravité. Réglez la vitesse d'arrivée et comptez les rebonds.",
    eht: "Un mini-interféromètre : placez des radiotélescopes sur une carte du monde et regardez l'image se préciser à mesure que la couverture s'élargit.",
    jwst: "Un jeu d'alignement en SVG : 18 miroirs hexagonaux à régler un par un, avec un score de netteté, comme l'équipe de Webb au printemps 2022.",
    mof: "Un explorateur de cristaux en Three.js : générez des cages de MOF et comparez la taille de leurs pores à une molécule d'eau ou de CO₂.",
    vaccin: "Un outil pédagogique qui compare deux séquences, tumeur et tissu sain, et liste les mutations candidates. Un bon exercice d'algorithmes sur les chaînes.",
    eau: "Un tableau de bord qui croise données ouvertes d'humidité et d'ensoleillement pour estimer, ville par ville, l'eau qu'un collecteur pourrait récolter.",
    basalte: "Un calculateur de stockage : entrez une quantité de CO₂, obtenez le volume de basalte nécessaire et une animation de minéralisation sur deux ans.",
    lisa: "Un sonificateur d'ondes gravitationnelles : transformez la courbe d'une fusion de trous noirs en son avec la Web Audio API.",
    fusion: "Un jeu de pilotage de plasma : gardez température et pression dans la zone stable assez longtemps pour atteindre Q = 10.",
    ia: "Un compteur d'énergie pour IA : mesurez la durée et la consommation estimée de chaque requête de votre application, puis affichez une étiquette énergétique.",
    graphene: "Un générateur d'expériences du vendredi soir : de petits défis absurdes mais faisables en une heure, pour retrouver le plaisir de chercher sans but.",
    voorwerp: "Une plateforme de classement participatif : des images du ciel, les votes des visiteurs, et une alerte quand l'une d'elles sort de l'ordinaire.",
    foldit: "Un casse-tête de pliage en 2D : une chaîne de billes à replier pour rapprocher les billes hydrophobes. Facile à coder, difficile à lâcher.",
    petase: "Une carte collaborative des points de collecte du plastique de votre ville, nourrie de données ouvertes et des contributions des habitants.",
    artha: "Un prototype d'aide à la navigation : la caméra du téléphone repère les obstacles et l'API Vibration les traduit en impulsions. Inventeurs du Lépine, à vous.",
    off: "Une extension de navigateur qui affiche le Nutri-Score des produits d'un site de courses grâce à l'API ouverte d'Open Food Facts."
  };
  PIECES.forEach(function (p) { p.bati = BATI[p.id] || "Cartographiez les déchets d’un cours d’eau avec une association locale et publiez vos observations."; });

  var BY_ID = {};
  PIECES.forEach(function (p) { BY_ID[p.id] = p; });
  var EPHEMERES = PIECES.filter(function (p) { return p.kind === 'ephemere'; });

  var KIND_LABEL = { permanent: 'Permanente', ephemere: 'Souvenir de 2046', insolite: 'Curiosité' };

  const routes = [
    {key:'guide',nom:'Parcours Express 2 min',ids:['jwst','artha','lisa'],desc:'Du premier miroir au dernier faisceau, trois façons de voir l’invisible.'},
    {key:'pionnieres',nom:'Parcours Passé → Futur',ids:['crispr','off','vaccin','ia'],desc:'Suivez le fil qui relie une découverte documentée à un souvenir encore fragile.'},
    {key:'hasards',nom:'Parcours Espoir Climat & Science',ids:['ocean','eau','basalte','fusion'],desc:'Au fil de l’eau, de l’air et de la roche, quatre réponses aux crises de notre siècle.'}
  ];
  const voix = {
    petase:'Près d’un site de recyclage, une bactérie s’était mise à table devant des bouteilles. Son enzyme a ensuite été affûtée presque par hasard.',
    jwst:'Dix-huit miroirs et pas un seul pour se recoiffer. Celui-ci nous renvoie la lumière des premières galaxies.',
    artha:'Ces lunettes confient au dos ce que la caméra aperçoit. Le corps a plus d’une manière de lire une rue.',
    lisa:'Pour entendre frémir l’espace, écartez les oreilles de deux millions et demi de kilomètres.',
    crispr:'Une bactérie gardait ces ciseaux dans sa boîte à outils. Deux chercheuses ont compris le parti qu’on pouvait en tirer.',
    off:'Levez un paquet de biscuits. Son étiquette peut rejoindre une enquête menée à plusieurs millions de mains.',
    vaccin:'Dans ce souvenir, chaque ordonnance commence par une histoire singulière, celle d’une tumeur.',
    ia:'Écoutez cette puce au repos. Elle a appris le geste le plus économe du cerveau : attendre.',
    ocean:'Avant de chercher une bouteille au large, essayons de lui donner rendez-vous sur le fleuve.',
    eau:'La gourde semblait vide. L’air du désert avait pourtant de quoi la remplir.',
    basalte:'Voici le souvenir le moins pressé de la collection. Le carbone y prend littéralement racine dans la pierre.',
    fusion:'Le Soleil a laissé ici un anneau de lumière. Les aimants lui demandent poliment de garder ses distances.'
  };
  /* Pour chaque souvenir : ce qui relève de la fiction. Le reste (« faits ») est établi en 2026. */
  var IMAGINE = {
    vaccin: "Que ces vaccins soient devenus un traitement courant après la chirurgie.",
    eau: "Des villages entiers équipés de collecteurs, produisant plusieurs litres d'eau potable.",
    ia: "Des assistants complets tournant sur des puces aussi sobres qu'une veilleuse.",
    lisa: "La première détection par LISA et la salle qui se tait.",
    fusion: "La réussite de Q = 10 dans ITER et les applaudissements.",
    basalte: "Un stockage dans la roche déployé sur plusieurs sites, à partir de CO₂ capté dans l'air."
  };
  PIECES.forEach(function (p) {
    p.sources = window.MUSEE_SOURCES.get(p.id);
    p.review = window.MUSEE_SOURCES.review(p.id);
    p.imagine = IMAGINE[p.id] || '';
  });
  function isFuture(p) { return p.kind === 'ephemere'; }
  function statusLabel(p) { return isFuture(p) ? 'Projection · souvenir fictif (2046)' : 'Documenté (2006–2026)'; }
  function statusTag(p) { return '<span class="status-tag' + (isFuture(p) ? ' is-future' : '') + '">' + statusLabel(p) + '</span>'; }
  function guideText(p) { return (voix[p.id] || p.accroche) + (isFuture(p) ? ' C’est un souvenir imaginé : rien de cette scène n’est encore arrivé.' : ''); }
  function sourcesHtml(p) {
    if (!p.sources.length) return '<p class="src-flag">Ce cartel ne cite pas encore de source.</p>';
    return '<ul class="src-list">' + p.sources.map(function (s) {
      return '<li><a href="' + s.url + '" target="_blank" rel="noopener noreferrer">' + s.titre + '</a> <span>' + s.editeur + ', consulté le 3 décembre 2026</span></li>';
    }).join('') + '</ul>' + (p.review ? '<p class="src-flag"><strong>Limite des sources.</strong> ' + p.review + '</p>' : '');
  }

  const TOURS=Object.fromEntries(routes.map((r,i)=>[r.key,{...r,code:'VG-0'+(i+1),duree:r.ids.length+' étapes',steps:r.ids.map(id=>({id,target:'#piece-'+id,titre:BY_ID[id].titre,texte:guideText(BY_ID[id])}))}]));
  var CURATOR_PLAQUES = [
    { text: "En 2046, les cours d'école étaient des forêts. On y apprenait le nom des arbres avant celui des marques.", year: '2046', name: 'Mnémo, conservatrice', curator: true },
    { text: "Le dernier serveur inutile a été éteint un mardi. Personne ne l'a remarqué, sauf la facture d'électricité.", year: '2044', name: 'Mnémo, conservatrice', curator: true }
  ];

  /* ------------------------------------------------------------------
     Utilitaires
     ------------------------------------------------------------------ */

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var html = document.documentElement;

  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* stockage indisponible */ }
    }
  };

  var KEYS = { stability: 'musee2046.stabilite', archive: 'musee2046.archives', wall: 'musee2046.mur', a11y: 'musee2046.a11y', intro: 'musee2046.intro' };

  function seeded(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return function () {
      h += 0x6d2b79f5;
      var t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        if (k === 'text') node.textContent = attrs[k];
        else if (k === 'html') node.innerHTML = attrs[k];
        else if (k === 'className') node.className = attrs[k];
        else node.setAttribute(k, attrs[k]);
      });
    }
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  var systemReduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  function motionOK() { return html.dataset.motion !== 'reduced' && html.dataset.eco !== 'on'; }

  var announcer = $('#announcer');
  function announce(msg) {
    announcer.textContent = '';
    window.setTimeout(function () { announcer.textContent = msg; }, 60);
  }

  function toast(msg, opts) {
    opts = opts || {};
    var box = $('#toasts');
    var t = el('div', { className: 'toast' }, [el('span', { text: msg })]);
    var timer;
    var remove = function () { window.clearTimeout(timer); if (t.parentNode) t.parentNode.removeChild(t); };
    if (opts.action) {
      var b = el('button', { type: 'button', text: opts.action });
      b.addEventListener('click', function () { remove(); opts.onAction(); });
      t.appendChild(b);
    }
    box.appendChild(t);
    while (box.children.length > 3) box.removeChild(box.firstChild);
    timer = window.setTimeout(remove, opts.timeout || 5200);
  }

  function pct(n) { return Math.round(n) + ' %'; }

  /* Bus d'événements partagé avec l'espace 3D : une seule source de vérité */
  function emit(type, id) {
    document.dispatchEvent(new CustomEvent('musee:change', { detail: { type: type, id: id } }));
  }

  /* ------------------------------------------------------------------
     Plans SVG procéduraux (une illustration par pièce)
     ------------------------------------------------------------------ */

  function f1(n) { return Math.round(n * 10) / 10; }

  function wrapSvg(inner) {
    var grid = '';
    for (var x = 25; x < 200; x += 25) grid += '<line class="g" x1="' + x + '" y1="0" x2="' + x + '" y2="150"/>';
    for (var y = 25; y < 150; y += 25) grid += '<line class="g" x1="0" y1="' + y + '" x2="200" y2="' + y + '"/>';
    var out = '<svg class="bp" viewBox="0 0 200 150" aria-hidden="true" focusable="false">' + grid + inner + '</svg>';
    return out.replace(/class="(s|s2)(?: [^"]*)?"/g, function (m) { return m + ' pathLength="1"'; });
  }

  function hexPath(cx, cy, r, pointy) {
    var d = '';
    for (var i = 0; i < 6; i++) {
      var a = Math.PI / 180 * (60 * i + (pointy ? 30 : 0));
      d += (i ? 'L' : 'M') + f1(cx + r * Math.cos(a)) + ' ' + f1(cy + r * Math.sin(a));
    }
    return d + 'Z';
  }

  var BLUEPRINTS = {
    helix: function () {
      var a = '', b = '', rungs = '';
      for (var x = 20; x <= 180; x += 4) {
        var t = (x - 20) / 160 * Math.PI * 3;
        var y1 = 75 + 32 * Math.sin(t), y2 = 75 - 32 * Math.sin(t);
        a += (x === 20 ? 'M' : 'L') + x + ' ' + f1(y1);
        b += (x === 20 ? 'M' : 'L') + x + ' ' + f1(y2);
        if ((x - 20) % 12 === 0 && x !== 128) rungs += '<line class="s2" x1="' + x + '" y1="' + f1(y1) + '" x2="' + x + '" y2="' + f1(y2) + '"/>';
      }
      return '<path class="s" d="' + a + '"/><path class="s" d="' + b + '"/>' + rungs +
        '<line class="d acc" x1="128" y1="34" x2="128" y2="128"/>' +
        '<circle class="s acc" cx="121" cy="18" r="5"/><circle class="s acc" cx="135" cy="18" r="5"/>' +
        '<path class="s acc" d="M124 22 L134 36 M132 22 L122 36"/>';
    },
    capsule: function () {
      var dots = '';
      for (var i = 0; i < 26; i++) {
        var a = i / 26 * Math.PI * 2;
        dots += '<circle class="f" cx="' + f1(100 + 54 * Math.cos(a)) + '" cy="' + f1(75 + 54 * Math.sin(a)) + '" r="2.4"/>';
      }
      var w = '';
      for (var x = 66; x <= 134; x += 2) w += (x === 66 ? 'M' : 'L') + x + ' ' + f1(75 + 10 * Math.sin((x - 66) / 8));
      return '<circle class="s" cx="100" cy="75" r="54"/>' + dots + '<circle class="s2" cx="100" cy="75" r="42"/>' +
        '<path class="s acc" d="' + w + '"/>' +
        '<path class="s2" d="M100 33 V21 M100 117 V129"/>';
    },
    comet: function () {
      var r = seeded('comet'), craters = '';
      for (var i = 0; i < 6; i++) craters += '<circle class="s2" cx="' + f1(100 + r() * 50) + '" cy="' + f1(72 + r() * 30) + '" r="' + f1(2 + r() * 4) + '"/>';
      return '<ellipse class="s" cx="122" cy="90" rx="44" ry="32"/><ellipse class="s" cx="74" cy="64" rx="25" ry="21"/>' + craters +
        '<path class="d acc" d="M30 22 Q58 -6 86 30 Q104 8 122 42 Q130 30 138 52"/>' +
        '<rect class="s acc" x="132" y="46" width="12" height="9" rx="1"/>' +
        '<path class="s acc" d="M133 55 L128 62 M138 55 L138 63 M143 55 L148 62"/>' +
        '<circle class="f" cx="24" cy="26" r="2"/><path class="s2" d="M10 130 Q60 112 110 128"/>';
    },
    ring: function () {
      var t = '';
      for (var i = 0; i < 8; i++) {
        var a = i / 8 * Math.PI * 2 + 0.3;
        var x = 100 + 66 * Math.cos(a), y = 75 + 62 * Math.sin(a);
        t += '<line class="g" x1="100" y1="75" x2="' + f1(x) + '" y2="' + f1(y) + '" style="opacity:.35"/>' +
          '<path class="s" d="M' + f1(x - 5) + ' ' + f1(y + 3) + ' Q' + f1(x) + ' ' + f1(y - 6) + ' ' + f1(x + 5) + ' ' + f1(y + 3) + '"/>' +
          '<circle class="f" cx="' + f1(x) + '" cy="' + f1(y + 2) + '" r="1.6"/>';
      }
      return t + '<circle class="s" cx="100" cy="75" r="34"/><circle class="s2" cx="100" cy="75" r="24"/>' +
        '<path class="s acc" d="M68 86 A34 34 0 0 0 132 86"/>' +
        '<circle class="s2" cx="100" cy="75" r="44"/>';
    },
    hex: function () {
      var out = '', size = 11.2;
      for (var q = -2; q <= 2; q++) {
        for (var r = -2; r <= 2; r++) {
          var s = -q - r, ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(s));
          if (ring < 1 || ring > 2) continue;
          var x = 100 + size * Math.sqrt(3) * (q + r / 2), y = 84 + size * 1.5 * r;
          out += '<path class="s" d="' + hexPath(x, y, size - 1.2, true) + '"/>';
        }
      }
      return out + '<circle class="s acc" cx="100" cy="16" r="4"/>' +
        '<path class="s2" d="M100 20 L64 64 M100 20 L136 64 M100 20 L100 50"/>' +
        '<path class="s2" d="M30 140 H170"/>';
    },
    cage: function () {
      var F = [[62, 50], [118, 50], [118, 106], [62, 106]], B = F.map(function (p) { return [p[0] + 26, p[1] - 22]; });
      var d = '';
      [F, B].forEach(function (sq) { d += 'M' + sq.map(function (p) { return p.join(' '); }).join(' L') + ' Z '; });
      for (var i = 0; i < 4; i++) d += 'M' + F[i].join(' ') + ' L' + B[i].join(' ') + ' ';
      var nodes = F.concat(B).map(function (p) { return '<circle class="f" cx="' + p[0] + '" cy="' + p[1] + '" r="3.6"/>'; }).join('');
      return '<path class="s" d="' + d + '"/>' + nodes +
        '<circle class="d acc" cx="103" cy="67" r="19"/>' +
        '<circle class="accf" cx="98" cy="66" r="3"/><circle class="accf" cx="108" cy="69" r="3"/>' +
        '<path class="s2" d="M101 67 H105"/>';
    },
    turbine: function () {
      let lines='<circle class="s" cx="90" cy="80" r="48"/><circle class="s2" cx="90" cy="80" r="8"/>';
      for(let i=0;i<7;i++) lines+='<path class="s" transform="rotate('+i*360/7+' 90 80)" d="M98 80 Q124 64 132 78 Q119 91 98 84Z"/>';
      return lines;
    },
    target: function () {
      var spikes = '';
      for (var i = 0; i < 10; i++) {
        var a = i / 10 * Math.PI * 2;
        var x1 = 100 + 38 * Math.cos(a), y1 = 75 + 38 * Math.sin(a), x2 = 100 + 48 * Math.cos(a), y2 = 75 + 48 * Math.sin(a);
        var px = -Math.sin(a) * 4, py = Math.cos(a) * 4;
        spikes += '<path class="s" d="M' + f1(x1) + ' ' + f1(y1) + ' L' + f1(x2) + ' ' + f1(y2) + ' M' + f1(x2) + ' ' + f1(y2) + ' l' + f1(px + Math.cos(a) * 4) + ' ' + f1(py + Math.sin(a) * 4) + ' M' + f1(x2) + ' ' + f1(y2) + ' l' + f1(-px + Math.cos(a) * 4) + ' ' + f1(-py + Math.sin(a) * 4) + '"/>';
      }
      var caps = '';
      [[-2.4, 70], [0.2, 74], [2.5, 72]].forEach(function (c) {
        var x = 100 + c[1] * Math.cos(c[0]), y = 75 + c[1] * 0.92 * Math.sin(c[0]);
        caps += '<circle class="s acc" cx="' + f1(x) + '" cy="' + f1(y) + '" r="5"/><line class="d acc" x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + f1(100 + 54 * Math.cos(c[0])) + '" y2="' + f1(75 + 54 * Math.sin(c[0])) + '"/>';
      });
      return '<circle class="s" cx="100" cy="75" r="38"/>' + spikes + caps +
        '<circle class="s2" cx="100" cy="75" r="14"/><path class="s2" d="M100 64 V86 M89 75 H111"/>';
    },
    drops: function () {
      var nodes = '', struts = '';
      for (var i = 0; i < 4; i++) {
        for (var j = 0; j < 3; j++) {
          var x = 34 + i * 26, y = 34 + j * 24;
          if (i < 3) struts += 'M' + x + ' ' + y + ' L' + (x + 26) + ' ' + y + ' ';
          if (j < 2) struts += 'M' + x + ' ' + y + ' L' + x + ' ' + (y + 24) + ' ';
          if (i < 3 && j < 2) struts += 'M' + x + ' ' + y + ' L' + (x + 26) + ' ' + (y + 24) + ' ';
          nodes += '<circle class="f" cx="' + x + '" cy="' + y + '" r="3.4"/>';
        }
      }
      var rays = '';
      for (var k = 0; k < 8; k++) {
        var a = k / 8 * Math.PI * 2;
        rays += 'M' + f1(162 + 18 * Math.cos(a)) + ' ' + f1(38 + 18 * Math.sin(a)) + ' L' + f1(162 + 25 * Math.cos(a)) + ' ' + f1(38 + 25 * Math.sin(a)) + ' ';
      }
      var drops = '';
      [[56, 112], [82, 122], [108, 112]].forEach(function (p) {
        var x = p[0], y = p[1];
        drops += '<path class="s acc" d="M' + x + ' ' + (y - 11) + ' C' + (x + 8) + ' ' + y + ' ' + (x + 8) + ' ' + (y + 9) + ' ' + x + ' ' + (y + 9) + ' C' + (x - 8) + ' ' + (y + 9) + ' ' + (x - 8) + ' ' + y + ' ' + x + ' ' + (y - 11) + ' Z"/>';
      });
      return '<path class="s2" d="' + struts + '"/>' + nodes + '<circle class="s" cx="162" cy="38" r="13"/><path class="s2" d="' + rays + '"/>' + drops +
        '<path class="d" d="M140 70 Q150 92 128 108"/>';
    },
    basalt: function () {
      var r = seeded('basalt'), cols = '', bubbles = '';
      for (var i = 0; i < 5; i++) {
        var x = 44 + i * 28, top = 46 + r() * 22;
        cols += '<path class="s" d="' + hexPath(x, top, 13, false).replace(/(\d+(?:\.\d+)?) (\d+(?:\.\d+)?)/g, function (m, px, py) {
          return px + ' ' + f1(top + (py - top) * 0.42);
        }) + '"/>';
        cols += '<path class="s2" d="M' + (x - 13) + ' ' + f1(top) + ' V140 M' + (x + 13) + ' ' + f1(top) + ' V140"/>';
        for (var b = 0; b < 2; b++) {
          var by = top + 18 + r() * 60;
          if (by < 118) bubbles += '<circle class="s2 acc" cx="' + f1(x - 6 + r() * 12) + '" cy="' + f1(by) + '" r="' + f1(1.8 + r() * 2) + '"/>';
          else bubbles += '<path class="accf" d="M' + f1(x) + ' ' + f1(by - 3) + ' l3 3 l-3 3 l-3 -3 Z"/>';
        }
      }
      return cols + bubbles + '<path class="d acc" d="M20 20 Q60 10 70 36"/><circle class="accf" cx="20" cy="20" r="2.5"/>';
    },
    triangle: function () {
      var w = '';
      for (var x = 10; x <= 190; x += 3) w += (x === 10 ? 'M' : 'L') + x + ' ' + f1(78 + 14 * Math.sin(x / 9) * Math.exp(-Math.pow((x - 100) / 70, 2)));
      return '<path class="s2" d="' + w + '"/>' +
        '<path class="s" d="M100 22 L40 122 L160 122 Z"/>' +
        '<path class="s acc" d="M103 27 L157 118 M43 117 L97 27 M46 126 H154"/>' +
        '<circle class="s" cx="100" cy="22" r="7"/><circle class="s" cx="40" cy="122" r="7"/><circle class="s" cx="160" cy="122" r="7"/>' +
        '<circle class="accf" cx="100" cy="22" r="2"/><circle class="accf" cx="40" cy="122" r="2"/><circle class="accf" cx="160" cy="122" r="2"/>';
    },
    tokamak: function () {
      var coils = '';
      for (var k = 0; k < 10; k++) {
        var a = k / 10 * Math.PI * 2;
        coils += '<ellipse class="s2" cx="' + f1(100 + 64 * Math.cos(a)) + '" cy="' + f1(78 + 22 * Math.sin(a)) + '" rx="6" ry="20"/>';
      }
      return '<ellipse class="s" cx="100" cy="78" rx="80" ry="32"/><ellipse class="s" cx="100" cy="78" rx="30" ry="10"/>' + coils +
        '<ellipse class="s acc" cx="100" cy="78" rx="54" ry="19"/>' +
        '<path class="s2" d="M100 20 V46 M100 110 V136"/><path class="d" d="M20 78 H6 M180 78 H194"/>';
    },
    chip: function () {
      var pins = '';
      for (var i = 0; i < 6; i++) {
        var p = 48 + i * 11;
        pins += 'M' + (67 + i * 11) + ' 40 V30 M' + (67 + i * 11) + ' 110 V120 M65 ' + p + ' H55 M135 ' + p + ' H145 ';
      }
      var r = seeded('chip'), spk = 'M72 80', x = 72;
      while (x < 126) {
        x += 4 + Math.floor(r() * 8);
        if (x > 126) break;
        spk += ' L' + x + ' 80 L' + (x + 1.5) + ' ' + f1(56 + r() * 10) + ' L' + (x + 3) + ' 80';
        x += 3;
      }
      spk += ' L128 80';
      return '<rect class="s" x="65" y="40" width="70" height="70" rx="4"/><path class="s2" d="' + pins + '"/>' +
        '<path class="s acc" d="' + spk + '"/>' +
        '<circle class="f" cx="78" cy="98" r="2.2"/><circle class="f" cx="92" cy="94" r="2.2"/><circle class="f" cx="106" cy="99" r="2.2"/><circle class="f" cx="120" cy="95" r="2.2"/>' +
        '<path class="s2" d="M78 98 L92 94 L106 99 L120 95"/>';
    },
    graphene: function () {
      var g = '';
      for (var row = 0; row < 4; row++) {
        for (var col = 0; col < 7; col++) {
          var x = 40 + col * 17.3 + (row % 2) * 8.66, y = 62 + row * 15;
          g += '<path class="s2" d="' + hexPath(x, y, 10, true) + '"/>';
        }
      }
      return g + '<path class="s acc" d="M18 34 L126 12 L131 34 L23 56 Z"/>' +
        '<path class="s acc" d="M126 12 Q150 8 152 26 Q150 38 131 34"/>' +
        '<circle class="f" cx="152" cy="26" r="1.6"/>';
    },
    galaxy: function () {
      var arms = '';
      [0, Math.PI].forEach(function (off) {
        var d = '';
        for (var t = 0; t <= Math.PI * 3; t += 0.12) {
          var rr = 5 * Math.exp(0.27 * t);
          d += (t === 0 ? 'M' : 'L') + f1(82 + rr * Math.cos(t + off)) + ' ' + f1(72 + rr * 0.55 * Math.sin(t + off));
        }
        arms += '<path class="s" d="' + d + '"/>';
      });
      var r = seeded('voorwerp'), blob = '', stars = '';
      for (var i = 0; i <= 10; i++) {
        var a = i / 10 * Math.PI * 2, rad = 13 + r() * 6;
        blob += (i ? 'L' : 'M') + f1(158 + rad * Math.cos(a)) + ' ' + f1(112 + rad * 0.8 * Math.sin(a));
      }
      for (var s = 0; s < 9; s++) stars += '<circle class="f" cx="' + f1(r() * 200) + '" cy="' + f1(r() * 150) + '" r="' + f1(0.6 + r()) + '"/>';
      return stars + arms + '<circle class="f" cx="82" cy="72" r="4"/>' +
        '<path class="s acc" d="' + blob + 'Z"/>' +
        '<path class="d acc" d="M140 92 Q120 70 108 72"/>';
    },
    protein: function () {
      var r = seeded('foldit'), pts = [], x = 34, y = 112;
      pts.push([x, y]);
      for (var i = 0; i < 16; i++) {
        x = Math.max(26, Math.min(174, x + (r() - 0.35) * 34));
        y = Math.max(24, Math.min(128, y + (r() - 0.58) * 30));
        pts.push([f1(x), f1(y)]);
      }
      var d = 'M' + pts[0].join(' ');
      for (var k = 1; k < pts.length - 1; k++) {
        var mx = f1((pts[k][0] + pts[k + 1][0]) / 2), my = f1((pts[k][1] + pts[k + 1][1]) / 2);
        d += ' Q' + pts[k].join(' ') + ' ' + mx + ' ' + my;
      }
      var beads = pts.map(function (p) { return '<circle class="f" cx="' + p[0] + '" cy="' + p[1] + '" r="2.3"/>'; }).join('');
      var last = pts[pts.length - 1];
      return '<path class="s" d="' + d + '"/>' + beads +
        '<path class="s acc" d="M' + (last[0] + 6) + ' ' + (last[1] + 4) + ' l0 16 l4 -4 l4 8 l3 -1.5 l-4 -8 l6 0 Z"/>';
    },
    bottle: function () {
      var r = seeded('petase'), dots = '';
      for (var i = 0; i < 46; i++) {
        var yy = 92 + r() * 46, spread = 30 + (yy - 92) * 0.5;
        var xx = 100 + (r() - 0.5) * 2 * spread;
        dots += '<circle class="' + (r() < 0.25 ? 'accf' : 'f') + '" cx="' + f1(xx) + '" cy="' + f1(yy) + '" r="' + f1(0.8 + r() * 1.8 * (1 - (yy - 92) / 60)) + '"/>';
      }
      return '<path class="s" d="M92 16 H108 M92 16 V30 C92 42 70 44 70 58 V88 M108 16 V30 C108 42 130 44 130 58 V88"/>' +
        '<path class="s2" d="M90 22 H110 M70 70 H130"/>' + dots +
        '<path class="s acc" d="M152 64 a10 10 0 1 1 -2 14 l8 -6 z"/>';
    },
    artha: function () {
      var dots = '';
      for (var i = 0; i < 9; i++) {
        for (var j = 0; j < 3; j++) {
          var on = (i + j * 2) % 3 === 0 || (i === 4 && j === 1);
          dots += on ? '<circle class="accf" cx="' + (52 + i * 12) + '" cy="' + (104 + j * 9) + '" r="2.6"/>'
            : '<circle class="s2" cx="' + (52 + i * 12) + '" cy="' + (104 + j * 9) + '" r="2.2"/>';
        }
      }
      return '<circle class="s" cx="78" cy="38" r="14"/><circle class="s" cx="122" cy="38" r="14"/>' +
        '<path class="s" d="M92 38 Q100 31 108 38 M64 36 L44 30 M136 36 L156 30"/>' +
        '<rect class="s acc" x="96" y="22" width="8" height="6" rx="1"/>' +
        '<path class="d acc" d="M100 30 Q118 60 100 92"/>' +
        '<rect class="s" x="40" y="94" width="120" height="38" rx="10"/>' + dots;
    },
    barcode: function () {
      var r = seeded('off'), bars = '', x = 36;
      while (x < 124) {
        var w = 1 + Math.floor(r() * 4);
        bars += '<rect class="f" x="' + x + '" y="44" width="' + w + '" height="62"/>';
        x += w + 1 + Math.floor(r() * 3);
      }
      return bars + '<path class="s2" d="M30 112 H130"/>' +
        '<path class="s acc" d="M150 28 C176 28 180 56 160 70 C138 72 134 44 150 28 Z"/>' +
        '<path class="s2 acc" d="M152 34 Q158 50 158 68"/>' +
        '<circle class="s" cx="146" cy="104" r="16"/><path class="s" d="M157 116 L172 132"/>';
    }
  };

  function blueprint(type) { return wrapSvg((BLUEPRINTS[type] || BLUEPRINTS.hex)()); }

  /* ------------------------------------------------------------------
     État : archives et stabilité des souvenirs
     ------------------------------------------------------------------ */

  var archived = new Set((store.get(KEYS.archive, []) || []).filter(function (id) { return BY_ID[id] && BY_ID[id].kind === 'ephemere'; }));
  var stability = {};
  var savedStability = store.get(KEYS.stability, {}) || {};
  var FLOOR = 12;
  EPHEMERES.forEach(function (p) {
    var r = seeded(p.id);
    var saved = savedStability[p.id];
    stability[p.id] = archived.has(p.id) ? 100 : (typeof saved === 'number' ? Math.max(FLOOR, Math.min(100, saved)) : 46 + Math.round(r() * 24));
  });
  function saveStability() { store.set(KEYS.stability, stability); }

  function showDawn() {
    var earned = archived.size === EPHEMERES.length;
    html.classList.add('is-dawn');
    var canvas = $('#certificate'), g = canvas.getContext('2d');
    var sky = g.createLinearGradient(0,0,1440,900);
    sky.addColorStop(0,'#101b26'); sky.addColorStop(.68,'#263130'); sky.addColorStop(1,'#815631');
    g.fillStyle=sky; g.fillRect(0,0,1440,900);
    g.strokeStyle='#c2a671'; g.lineWidth=2; g.strokeRect(36,36,1368,828);
    g.strokeRect(45,45,1350,810);
    g.beginPath(); g.arc(720,240,58,Math.PI,2*Math.PI); g.stroke();
    g.beginPath(); g.moveTo(600,240); g.lineTo(840,240); g.stroke();
    function line(words,y,font,color) {
      g.textAlign='center'; g.fillStyle=color; g.font=font; g.fillText(words,720,y,1230);
    }
    line('LE MUSÉE DES RÉUSSITES DE L’HUMANITÉ',128,'24px Georgia','#e6cba0');
    line(earned?'CERTIFICAT':'SPÉCIMEN · APERÇU DU CERTIFICAT',340,'26px monospace','#e6cba0');
    line('Gardien de la Mémoire',450,'italic 86px Georgia','#fff2d8');
    line('Sous la verrière, six futurs possibles ont traversé la nuit.',540,'35px Georgia','#f2e4ca');
    line('Énergie de fusion · Calcul frugal · Vaccins personnalisés',633,'28px Georgia','#e8d4af');
    line('Carbone minéralisé · Eau de l’air · Ondes gravitationnelles',683,'28px Georgia','#e8d4af');
    line('NUIT DE L’INFO 2026   /   20ᵉ ÉDITION',791,'25px monospace','#fff2d8');
    $('#dawn-story').textContent=earned?'Vous avez gardé les six souvenirs. Dans la nef, les douze œuvres prennent la même lumière. Emportez un peu de cette aube.':'Voici la lumière qui attend les six souvenirs. Ce spécimen vous laisse entrevoir la fin du parcours.';
    $('#dawn-download').href=canvas.toDataURL('image/png');
    showDialog($('#dawn'), document.activeElement);
  }
  $('#preview-dawn').onclick=showDawn;
  $('#dawn').addEventListener('close', function () { html.classList.toggle('is-dawn', archived.size===EPHEMERES.length); });
  function saveArchive() {
    var complete=archived.size===EPHEMERES.length;
    html.classList.toggle('is-dawn', complete);
    if (complete) requestAnimationFrame(function () { if (archived.size===EPHEMERES.length) showDawn(); });
    store.set(KEYS.archive, Array.from(archived));
  }

  function globalStability() {
    var sum = 0;
    EPHEMERES.forEach(function (p) { sum += archived.has(p.id) ? 100 : stability[p.id]; });
    return sum / EPHEMERES.length;
  }

  /* ------------------------------------------------------------------
     Lune de la mémoire
     ------------------------------------------------------------------ */

  function moonPath(f, cx, cy, r) {
    f = Math.max(0, Math.min(1, f));
    if (f <= 0.005) return '';
    if (f >= 0.995) return 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 1 1 ' + cx + ' ' + (cy + r) + ' A' + r + ' ' + r + ' 0 1 1 ' + cx + ' ' + (cy - r) + ' Z';
    var rx = f1(r * Math.abs(1 - 2 * f));
    var sweep = f < 0.5 ? 0 : 1;
    return 'M' + cx + ' ' + (cy - r) + ' A' + r + ' ' + r + ' 0 0 1 ' + cx + ' ' + (cy + r) + ' A' + rx + ' ' + r + ' 0 0 ' + sweep + ' ' + cx + ' ' + (cy - r) + ' Z';
  }

  function buildMoonDecor() {
    var r = seeded('lune'), g = $('#moon-craters'), out = '';
    for (var i = 0; i < 14; i++) {
      var a = r() * Math.PI * 2, d = Math.sqrt(r()) * 118;
      out += '<circle cx="' + f1(200 + d * Math.cos(a)) + '" cy="' + f1(200 + d * Math.sin(a)) + '" r="' + f1(5 + r() * 16) + '"/>';
    }
    g.innerHTML = out;
  }

  function renderMoonTicks() {
    var out = '';
    EPHEMERES.forEach(function (p, i) {
      var a = -Math.PI / 2 + i / EPHEMERES.length * Math.PI * 2;
      var x = 200 + 178 * Math.cos(a), y = 200 + 178 * Math.sin(a);
      out += archived.has(p.id)
        ? '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="7" fill="#f5c451"/>'
        : '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="6" fill="#070a1f" stroke="#38bdf8" stroke-width="1.5"/>';
    });
    $('#moon-ticks').innerHTML = out;
  }

  function updateGauges() {
    var g = globalStability();
    var f = g / 100;
    var d = moonPath(f, 200, 200, 140);
    $('#moon-lit').setAttribute('d', d);
    $('#moon-lit-clip').setAttribute('d', d || 'M0 0');
    $('#badge-moon').setAttribute('d', moonPath(f, 20, 20, 17));
    $('#moon-value').textContent = pct(g);
    $('#mem-pill-value').textContent = pct(g);
    if(html.dataset.view==='3d') $('#hud-status').textContent=$('#hud-status').textContent.replace(/Stabilité de 2046 · [0-9]+ %/,'Stabilité de 2046 · '+pct(g));
    $('#mem-pill').style.setProperty('--p', g + '%');
    $('#mem-pill').setAttribute('aria-label', 'Mémoire de 2046 : ' + pct(g) + ' de stabilité, ' + archived.size + ' souvenirs archivés sur ' + EPHEMERES.length + '. Aller à l’exposition éphémère.');
    $('#gauge-label').textContent = 'Stabilité moyenne : ' + pct(g) + ', ' + archived.size + ' sur ' + EPHEMERES.length + ' archivés';
    $('#gauge-fill').style.setProperty('--p', g + '%');

    EPHEMERES.forEach(function (p) {
      var card = document.getElementById('piece-' + p.id);
      if (!card) return;
      var s = archived.has(p.id) ? 100 : stability[p.id];
      card.style.setProperty('--fade', f1(1 - s / 100));
      card.classList.toggle('is-unstable', !archived.has(p.id) && s < 45);
      var v = card.querySelector('.stab-value');
      if (v) v.textContent = archived.has(p.id) ? 'archivé' : pct(s);
      var tr = card.querySelector('.stab .gauge-track i');
      if (tr) tr.style.setProperty('--p', s + '%');
    });
  }

  /* Un point par minute de visite active. Rien ne bouge pendant qu'on lit,
     ou suit une visite, ni quand l'onglet est masqué ou le musée fermé. */
  var activeSeconds = 0;
  function memoryPaused() {
    return document.hidden || !!tour || !!document.querySelector('dialog[open], .space.is-inspecting, .space.is-guided') || warp.isActive();
  }
  function decayTick() {
    if (memoryPaused()) return;
    activeSeconds += 5;
    if (activeSeconds < 60) return;
    activeSeconds = 0;
    var changed = false;
    EPHEMERES.forEach(function (p) {
      if (archived.has(p.id) || stability[p.id] <= FLOOR) return;
      stability[p.id] = Math.max(FLOOR, stability[p.id] - 1);
      changed = true;
    });
    if (changed) { saveStability(); updateGauges(); }
  }

  /* ------------------------------------------------------------------
     Rendu : exposition permanente, éphémère, collections
     ------------------------------------------------------------------ */

  function renderFrise() {
    var list = $('#frise');
    PIECES.filter(function (p) { return p.kind === 'permanent'; })
      .sort(function (a, b) { return a.tri - b.tri; })
      .forEach(function (p) {
        var li = el('li', { className: 'vitrine', id: 'piece-' + p.id });
        li.innerHTML =
          '<span class="v-year">' + p.annee + '</span>' +
          '<div class="v-art">' + blueprint(p.bp) + '</div>' +
          '<div><h4>' + p.titre + '</h4>' + statusTag(p) + '<p>' + p.accroche + '</p></div>' +
          '<div class="v-foot"><span class="cat-code">' + p.code + '</span></div>';
        var btn = el('button', { type: 'button', className: 'link-btn', text: 'Lire le cartel', 'aria-label': 'Lire le cartel : ' + p.titre });
        btn.addEventListener('click', function () { openFiche(p.id, btn, idsByDate('permanent'), 'exposition permanente'); });
        li.querySelector('.v-foot').appendChild(btn);
        list.appendChild(li);
      });
  }

  function sealSvg() {
    return '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M8 13.5l3.2 3.2L18.5 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function holoActions(p, container) {
    container.innerHTML = '';
    if (archived.has(p.id)) {
      container.appendChild(el('span', { className: 'seal', html: sealSvg() + '<span>Souvenir archivé</span>' }));
      var undo = el('button', { type: 'button', className: 'link-btn', text: 'Annuler', 'aria-label': 'Annuler la stabilisation : ' + p.titre });
      undo.addEventListener('click', function () {
        unstabilize(p.id);
        var again = container.querySelector('.btn-holo');
        if (again) again.focus();
      });
      container.appendChild(undo);
    } else {
      var stab = el('button', { type: 'button', className: 'btn btn-holo', text: 'Stabiliser ce souvenir', 'aria-label': 'Stabiliser ce souvenir : ' + p.titre });
      stab.addEventListener('click', function (e) { stabilize(p.id, e); });
      container.appendChild(stab);
    }
    var read = el('button', { type: 'button', className: 'link-btn', text: 'Lire le cartel', 'aria-label': 'Lire le cartel : ' + p.titre });
    read.addEventListener('click', function () { openFiche(p.id, read, idsByDate('ephemere'), 'souvenirs de 2046'); });
    container.appendChild(read);
  }

  function renderHolos() {
    var list = $('#holos');
    EPHEMERES.slice().sort(function (a, b) { return a.tri - b.tri; }).forEach(function (p) {
      var li = el('li', { className: 'holo' + (archived.has(p.id) ? ' is-archived' : ''), id: 'piece-' + p.id });
      li.innerHTML =
        '<div class="h-body">' +
        '<div class="h-top"><span class="h-year">' + p.annee + '</span><span class="cat-code">' + p.code + '</span></div>' +
        '<div class="h-art">' + blueprint(p.bp) + '</div>' +
        '<h4>' + p.titre + '</h4>' + statusTag(p) + '<p>' + p.accroche + '</p>' +
        '</div>' +
        '<div class="stab"><span class="stab-row"><span>Netteté</span><span class="stab-value"></span></span><span class="gauge-track"><i></i></span></div>' +
        '<div class="holo-actions"></div>';
      holoActions(p, li.querySelector('.holo-actions'));
      list.appendChild(li);
    });
  }

  var currentFilter = 'tous';

  function renderFilters() {
    var box = $('#filters');
    var opts = [['tous','Tout'],['permanent','Passé · 2006–2026'],['ephemere','Futur · 2026–2046']].concat(SALLES.map((r,i)=>[r.id,'Salle '+['I','II','III','IV'][i]]));
    opts.forEach(function (o) {
      var b = el('button', { type: 'button', className: 'chip', 'data-filter': o[0], 'aria-pressed': String(o[0] === currentFilter), text: o[1] });
      b.addEventListener('click', function () { applyFilter(o[0]); });
      box.appendChild(b);
    });
  }

  function applyFilter(key) {
    currentFilter = key;
    $$('#filters .chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.filter === key)); });
    var n = 0;
    $$('#specimens > li').forEach(function (li) {
      var show = key === 'tous' || li.dataset.familles.split(' ').indexOf(key) !== -1;
      li.hidden = !show;
      if (show) n++;
    });
    announce(n + (n > 1 ? ' curiosités affichées.' : ' curiosité affichée.'));
  }

  function renderSpecimens() {
    var list = $('#specimens');
    PIECES.forEach(function (p) {
      var li = el('li', { 'data-familles': p.kind + ' ' + p.salle });
      var card = el('article', { className: 'specimen', id: 'specimen-' + p.id, 'aria-labelledby': 'sp-t-' + p.id });
      card.innerHTML =
        '<div class="sp-art">' + blueprint(p.bp) + '</div>' +
        '<span class="sp-family">' + statusTag(p) + '</span>' +
        '<div><h4 id="sp-t-' + p.id + '">' + p.titre + '</h4><p>' + p.accroche + '</p></div>' +
        '<div class="cartel"><span class="cat-code">' + p.code + ', ' + p.annee + '</span></div>';
      var btn = el('button', { type: 'button', className: 'link-btn', text: 'Lire le cartel', 'aria-label': 'Lire le cartel : ' + p.titre });
      btn.addEventListener('click', function () {
        var ids = $$('#specimens > li').filter(function (x) { return !x.hidden; }).map(function (x) { return x.querySelector('.specimen').id.replace('specimen-', ''); });
        openFiche(p.id, btn, ids, 'curiosités affichées');
      });
      card.querySelector('.cartel').appendChild(btn);
      li.appendChild(card);
      list.appendChild(li);

    });
  }

  /* Inclinaison 3D des cartels */
  var finePointer = window.matchMedia ? window.matchMedia('(hover: hover) and (pointer: fine)') : { matches: true };
  function bindTilt(card) {
    var raf = 0;
    card.addEventListener('pointermove', function (e) {
      if (!finePointer.matches || !motionOK()) return;
      var rect = card.getBoundingClientRect();
      var x = (e.clientX - rect.left) / rect.width, y = (e.clientY - rect.top) / rect.height;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(function () {
        card.classList.add('is-tilting');
        card.style.setProperty('--ry', f1((x - 0.5) * 14) + 'deg');
        card.style.setProperty('--rx', f1((0.5 - y) * 12) + 'deg');
        card.style.setProperty('--mx', f1(x * 100) + '%');
        card.style.setProperty('--my', f1(y * 100) + '%');
      });
    });
    card.addEventListener('pointerleave', function () {
      cancelAnimationFrame(raf);
      card.classList.remove('is-tilting');
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '30%');
    });
  }

  /* Tracé progressif des plans à l'apparition */
  function setupDraw() {
    var svgs = $$('.bp');
    if (!motionOK() || !('IntersectionObserver' in window)) return;
    svgs.forEach(function (s) { s.classList.add('will-draw'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-drawn'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px' });
    svgs.forEach(function (s) { io.observe(s); });
  }

  /* ------------------------------------------------------------------
     Salles thématiques : plan interactif
     ------------------------------------------------------------------ */

  var currentSalle = 'ciel';

  function renderPlan() {
    var svg = $('#plan');
    var grid = '<g class="plan-grid">';
    for (var i = 20; i < 400; i += 20) grid += '<line x1="' + i + '" y1="0" x2="' + i + '" y2="400"/><line x1="0" y1="' + i + '" x2="400" y2="' + i + '"/>';
    grid += '</g>';
    var wings = {
      vie: { d: 'M152 140 V40 Q152 18 174 18 H226 Q248 18 248 40 V140', lx: 200, ly: 66 },
      ciel: { d: 'M260 152 H360 Q382 152 382 174 V226 Q382 248 360 248 H260', lx: 322, ly: 192 },
      terre: { d: 'M248 260 V360 Q248 382 226 382 H174 Q152 382 152 360 V260', lx: 200, ly: 318 },
      communs: { d: 'M140 248 H40 Q18 248 18 226 V174 Q18 152 40 152 H140', lx: 78, ly: 192 }
    };
    var out = grid;
    SALLES.forEach(function (s) {
      var w = wings[s.id];
      var count = PIECES.filter(function (p) { return p.salle === s.id; }).length;
      out += '<g class="wing" data-salle="' + s.id + '">' +
        '<path class="wing-shape" d="' + w.d + ' Z"/>' +
        '<text class="wing-label" text-anchor="middle" x="' + w.lx + '" y="' + w.ly + '"><tspan x="' + w.lx + '">' + s.lignes[0] + '</tspan><tspan x="' + w.lx + '" dy="18">' + s.lignes[1] + '</tspan></text>' +
        '<text class="wing-count" text-anchor="middle" x="' + w.lx + '" y="' + (w.ly + 38) + '">' + count + ' pièces</text>' +
        '</g>';
    });
    out += '<circle class="rotunda" cx="200" cy="200" r="64"/><circle class="oculus" cx="200" cy="200" r="30"/>' +
      '<text x="200" y="204" text-anchor="middle" fill="#f5c451" font-family="Gloock, Georgia, serif" font-size="13">Rotonde</text>';
    svg.innerHTML = out;
    $$('.wing', svg).forEach(function (g) {
      g.addEventListener('click', function () { selectSalle(g.dataset.salle, true); });
    });

    var tabs = $('#room-tabs');
    SALLES.forEach(function (s) {
      var b = el('button', { type: 'button', className: 'chip', 'data-salle': s.id, 'aria-pressed': 'false', text: s.nom });
      b.addEventListener('click', function () { selectSalle(s.id, true); });
      tabs.appendChild(b);
    });
    selectSalle(currentSalle, false);
  }

  function selectSalle(id, announceIt) {
    if (announceIt) window.MuseeAudio.stop();
    currentSalle = id;
    var s = SALLES.filter(function (x) { return x.id === id; })[0];
    $$('#plan .wing').forEach(function (g) { g.classList.toggle('is-active', g.dataset.salle === id); });
    $$('#room-tabs .chip').forEach(function (c) { c.setAttribute('aria-pressed', String(c.dataset.salle === id)); });
    var panel = $('#room-panel');
    panel.innerHTML = '';
    panel.appendChild(el('h3', { text: 'Salle ' + s.nom }));
    panel.appendChild(el('p', { className: 'room-motto', text: s.motto }));
    var ul = el('ul', { className: 'room-list' });
    PIECES.filter(function (p) { return p.salle === id; })
      .sort(function (a, b) { return a.tri - b.tri; })
      .forEach(function (p) {
        var btn = el('button', { type: 'button', className: 'room-item' + (p.kind === 'ephemere' ? ' is-future' : '') });
        btn.appendChild(el('span', { className: 'ri-year', text: p.annee.split('–').pop() }));
        btn.appendChild(el('span', { className: 'ri-title', text: p.titre }));
        btn.appendChild(el('span', { className: 'ri-kind', text: statusLabel(p) }));
        btn.addEventListener('click', function () { openFiche(p.id, btn, idsByDate(null, id), 'salle'); });
        ul.appendChild(el('li', null, [btn]));
      });
    panel.appendChild(ul);
    if (announceIt) announce('Salle ' + s.nom + ' affichée.');
  }

  /* ------------------------------------------------------------------
     Fiche d'œuvre (dialogue)
     ------------------------------------------------------------------ */

  var dlgFiche = $('#dlg-fiche');
  var ficheId = null;
  var ficheList = [], ficheContext = '';

  function idsByDate(kind, salle) {
    return PIECES.filter(function (p) { return (!kind || p.kind === kind) && (!salle || p.salle === salle); })
      .sort(function (a, b) { return a.tri - b.tri; }).map(function (p) { return p.id; });
  }

  function openFiche(id, opener, list, context) {
    ficheId = id;
    ficheList = list && list.indexOf(id) !== -1 ? list : PIECES.map(function (p) { return p.id; });
    ficheContext = list ? context : 'collection';
    renderFiche();
    showDialog(dlgFiche, opener);
    $('.dlg-inner', dlgFiche).scrollTop = 0;
    $('#fiche-title').focus({ preventScroll: true });
  }

  /* Pas de boucle : les boutons se désactivent aux deux extrémités. */
  function stepFiche(delta) {
    var i = ficheList.indexOf(ficheId) + delta;
    if (i < 0 || i >= ficheList.length) return;
    var focused = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.step : null;
    ficheId = ficheList[i];
    renderFiche();
    $('#fiche-body').scrollTop = 0;
    var same = focused && $('#fiche-body [data-step="' + focused + '"]');
    if (same && !same.disabled) same.focus({ preventScroll: true });
    else $('#fiche-title').focus({ preventScroll: true });
    var p = BY_ID[ficheId];
    announce(p.titre + ', ' + p.annee + '. ' + (i + 1) + ' sur ' + ficheList.length + '. ' + statusLabel(p) + '.');
  }

  function fullTranscript(p) {
    return [guideText(p), isFuture(p) ? 'Souvenir imaginé, une fiction située en 2046.' : 'Pourquoi c’est décisif.', p.texte,
      isFuture(p) ? 'Ce qui reste imaginé. ' + p.imagine : '', isFuture(p) ? 'Ce qui est établi en 2026.' : 'Les faits documentés.',
      p.faits.join(' '), 'À garder en tête.', p.nuance, 'Comment les Nuitudiants peuvent le bâtir.', p.bati].filter(Boolean).join(' ');
  }
  function renderFiche() {
    var p = BY_ID[ficheId];
    var future = isFuture(p);
    var body = $('#fiche-body');
    // Même œuvre redessinée (après stabilisation) : le lecteur et sa lecture sont conservés.
    var player = $('.mn-host', body);
    if (player && player.dataset.id !== p.id) { window.MuseeAudio.release(player); player = null; }
    var familles = p.familles ? p.familles.map(function (f) { return FAMILLES[f]; }).join(', ') : '';
    var salle = SALLES.filter(function (s) { return s.id === p.salle; })[0].nom;
    var meta = p.code + ', ' + p.annee + ', salle ' + salle + (familles ? ', ' + familles : '');
    var i = ficheList.indexOf(p.id), prev = BY_ID[ficheList[i - 1]], next = BY_ID[ficheList[i + 1]];
    body.innerHTML =
      '<div class="dlg-head"><div><span class="cat-code">' + meta + '</span><h2 id="fiche-title" tabindex="-1">' + p.titre + '</h2>' + statusTag(p) + '</div>' +
      '<button type="button" class="icon-btn" data-close aria-label="Fermer le cartel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>' +
      '<nav class="fiche-nav" aria-label="Passer d’une œuvre à l’autre">' +
      '<button type="button" class="btn" data-step="-1"' + (prev ? ' aria-label="Œuvre précédente : ' + prev.titre + '"' : ' disabled') + '>← Précédente</button>' +
      '<p><strong>' + (i + 1) + ' sur ' + ficheList.length + '</strong> <span>' + ficheContext + '</span>' + (next ? '<span class="fiche-next">Ensuite : ' + next.titre + '</span>' : '<span class="fiche-next">Dernière œuvre de ce parcours</span>') + '</p>' +
      '<button type="button" class="btn" data-step="1"' + (next ? ' aria-label="Œuvre suivante : ' + next.titre + '"' : ' disabled') + '>Suivante →</button></nav>' +
      '<div class="fiche-grid"><div class="fiche-art' + (future ? ' is-future' : '') + '">' + blueprint(p.bp) + '</div>' +
      '<div><p class="fiche-lede">' + p.accroche + '</p><div class="mn-host" data-id="' + p.id + '"></div>' +
      '<h3>' + (future ? 'Souvenir imaginé (fiction, 2046)' : 'Pourquoi c’est décisif') + '</h3><p>' + p.texte + '</p>' +
      (future ? '<h3>Ce qui reste imaginé</h3><p>' + p.imagine + '</p>' : '') +
      '<h3>' + (future ? 'Établi en 2026' : 'Faits documentés') + '</h3><ul>' + p.faits.map(function (f) { return '<li>' + f + '</li>'; }).join('') + '</ul>' +
      '<h3>Comment les Nuitudiants peuvent le bâtir</h3><p>' + p.bati + '</p>' +
      '<p class="nuance' + (future ? ' is-future' : '') + '"><strong>À garder en tête.</strong> ' + p.nuance + '</p>' +
      '<h3>Sources</h3>' + sourcesHtml(p) +
      '<div class="fiche-actions"></div></div></div>';
    if (player) $('.mn-host', body).replaceWith(player);
    window.MuseeAudio.mount($('.mn-host', body), p.id + '-complet', { title: p.titre, transcript: fullTranscript(p) });
    $$('[data-step]', body).forEach(function (b) { b.addEventListener('click', function () { stepFiche(Number(b.dataset.step)); }); });
    var actions = body.querySelector('.fiche-actions');
    if (future) {
      if (archived.has(p.id)) {
        actions.appendChild(el('span', { className: 'seal', html: sealSvg() + '<span>Souvenir archivé</span>' }));
        var u = el('button', { type: 'button', className: 'btn btn-quiet', text: 'Annuler la stabilisation' });
        u.addEventListener('click', function () {
          unstabilize(p.id);
          renderFiche();
          var again = body.querySelector('.fiche-actions .btn-holo');
          if (again) again.focus();
        });
        actions.appendChild(u);
      } else {
        var b = el('button', { type: 'button', className: 'btn btn-holo', text: 'Stabiliser ce souvenir' });
        b.addEventListener('click', function (e) {
          stabilize(p.id, e);
          renderFiche();
          var close = body.querySelector('[data-close]');
          if (close) close.focus();
        });
        actions.appendChild(b);
      }
    }
    var close = el('button', { type: 'button', className: 'btn btn-quiet', 'data-close': '', text: 'Retour au musée' });
    actions.appendChild(close);
  }

  dlgFiche.addEventListener('close', function () { window.MuseeAudio.release($('#fiche-body .mn-host')); });
  dlgFiche.addEventListener('keydown', function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); stepFiche(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); stepFiche(-1); }
  });

  /* Section des références : tout ce qui est cité, sans ouvrir de cartel. */
  function renderReferences() {
    var box = $('#references-list');
    PIECES.forEach(function (p) {
      var d = el('details', { className: 'ref-item' });
      d.innerHTML = '<summary><span>' + p.titre + '</span> ' + statusTag(p) + '</summary>' + sourcesHtml(p);
      box.appendChild(d);
    });
  }

  /* ------------------------------------------------------------------
     Stabiliser un souvenir
     ------------------------------------------------------------------ */

  function stabilize(id, evt) {
    if (archived.has(id)) return;
    archived.add(id);
    stability[id] = 100;
    saveArchive();
    saveStability();
    var p = BY_ID[id];
    var card = document.getElementById('piece-' + id);
    if (card) {
      card.classList.add('is-archived', 'just-archived');
      card.classList.remove('is-unstable');
      if (motionOK()) {
        var burst = el('span', { className: 'burst', 'aria-hidden': 'true' });
        var rect = card.getBoundingClientRect();
        var bx = 50, by = 70;
        if (evt && evt.clientX && evt.currentTarget && card.contains(evt.currentTarget)) {
          bx = (evt.clientX - rect.left) / rect.width * 100;
          by = (evt.clientY - rect.top) / rect.height * 100;
        }
        burst.style.setProperty('--bx', bx + '%');
        burst.style.setProperty('--by', by + '%');
        card.appendChild(burst);
        window.setTimeout(function () { if (burst.parentNode) burst.parentNode.removeChild(burst); }, 1200);
      }
      window.setTimeout(function () { card.classList.remove('just-archived'); }, 800);
      var hadFocus = card.contains(document.activeElement);
      holoActions(p, card.querySelector('.holo-actions'));
      if (hadFocus) {
        var focusTarget = card.querySelector('.link-btn');
        if (focusTarget) focusTarget.focus();
      }
    }
    window.MuseeAudio.chime();
    renderMoonTicks();
    updateGauges();
    var left = EPHEMERES.length - archived.size;
    var msg = left === 0
      ? 'Les six souvenirs de 2046 sont archivés. La lune est pleine : la mémoire tiendra jusqu’à l’aube.'
      : 'Souvenir archivé : ' + p.titre + '. Encore ' + left + ' à sauver.';
    toast(msg);
    announce(msg);
    emit('archive', id);
  }

  /* Rend à un souvenir sa forme dispersée. */
  function unstabilize(id) {
    if (!archived.has(id)) return;
    archived.delete(id);
    stability[id] = 40;
    saveArchive();
    saveStability();
    refreshHolos();
    var msg = 'Stabilisation annulée : ' + BY_ID[id].titre + '.';
    toast(msg);
    announce(msg);
  }

  function resetArchive() {
    if (!archived.size) { toast('Aucune archive à oublier pour le moment.'); return; }
    var previous = Array.from(archived);
    archived.clear();
    saveArchive();
    previous.forEach(function (id) { stability[id] = 40; });
    saveStability();
    refreshHolos();
    toast('Vos archives ont été oubliées.', {
      action: 'Annuler',
      timeout: 8000,
      onAction: function () {
        previous.forEach(function (id) { archived.add(id); stability[id] = 100; });
        saveArchive();
        saveStability();
        refreshHolos();
        announce('Archives restaurées.');
      }
    });
    announce('Archives oubliées. Vous pouvez annuler.');
  }

  function refreshHolos() {
    EPHEMERES.forEach(function (p) {
      var card = document.getElementById('piece-' + p.id);
      if (!card) return;
      card.classList.toggle('is-archived', archived.has(p.id));
      card.classList.remove('just-archived');
      holoActions(p, card.querySelector('.holo-actions'));
    });
    renderMoonTicks();
    updateGauges();
    emit('archive');
  }

  /* ------------------------------------------------------------------
     Dialogues : ouverture, fermeture, retour du focus
     ------------------------------------------------------------------ */

  function showDialog(dlg, opener) {
    dlg._opener = opener || document.activeElement;
    if (!dlg.open) {
      // Un nouveau panneau prend la main ; les réglages, eux, ne coupent pas la narration.
      if (dlg.id !== 'dlg-a11y') window.MuseeAudio.stop();
      if (typeof dlg.showModal === 'function') dlg.showModal();
      else dlg.setAttribute('open', '');
    }
  }

  $$('dialog').forEach(function (dlg) {
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg) dlg.close();
      var closer = e.target.closest && e.target.closest('[data-close]');
      if (closer && dlg.contains(closer)) dlg.close();
    });
    dlg.addEventListener('close', function () {
      var o = dlg._opener;
      if (o && document.contains(o) && typeof o.focus === 'function') o.focus();
    });
  });

  /* ------------------------------------------------------------------
     Visites guidées (projecteur)
     ------------------------------------------------------------------ */

  var tour = null;
  var hole = $('#tour-hole'), tcard = $('#tour-card');

  function renderTickets() {
    var list = $('#tickets');
    Object.keys(TOURS).forEach(function (key, idx) {
      var t = TOURS[key];
      var li = el('li', { className: 'ticket' + (idx === 0 ? ' is-main' : '') });
      li.innerHTML =
        '<div class="ticket-top"><span class="ticket-code">' + t.code + '</span><span class="ticket-len">' + t.duree + '</span></div>' +
        '<div><h3>' + t.nom + '</h3><p>' + t.desc + '</p></div>';
      var b = el('button', { type: 'button', className: 'btn ' + (idx === 0 ? 'btn-gold' : ''), 'data-tour': key, text: 'Commencer la visite' });
      b.setAttribute('aria-label', 'Commencer la visite : ' + t.nom);
      li.appendChild(b);
      list.appendChild(li);
    });
  }

  function startTour(key, opener) {
    var t = TOURS[key];
    if (!t) return;
    if (currentFilter !== 'tous') applyFilter('tous');
    tour = { key: key, i: 0, opener: opener };
    $('#tour-name').textContent = t.nom;
    hole.hidden = false;
    tcard.hidden = false;
    goStep(0);
  }

  function placeHole() {
    if (!tour) return;
    var step = TOURS[tour.key].steps[tour.i];
    var target = $(step.target);
    if (!target) return;
    var r = target.getBoundingClientRect();
    var pad = 12;
    var top = Math.max(6, r.top - pad), left = Math.max(6, r.left - pad);
    var bottom = Math.min(window.innerHeight - 6, r.bottom + pad), right = Math.min(window.innerWidth - 6, r.right + pad);
    hole.style.top = top + 'px';
    hole.style.left = left + 'px';
    hole.style.width = Math.max(0, right - left) + 'px';
    hole.style.height = Math.max(0, bottom - top) + 'px';
  }

  function goStep(i) {
    var t = TOURS[tour.key];
    tour.i = Math.max(0, Math.min(t.steps.length - 1, i));
    var step = t.steps[tour.i];
    var target = $(step.target);
    $('#tour-steps').textContent = 'Étape ' + (tour.i + 1) + ' sur ' + t.steps.length;
    $('#tour-title').textContent = step.titre;
    var piece = BY_ID[step.id];
    $('#tour-status').innerHTML = statusTag(piece);
    $('#tour-text').textContent = step.texte;
    window.MuseeAudio.mount($('#tour-audio'), step.id, { title: step.titre, tour: true, transcript: guideText(piece) });
    $('#tour-prev').disabled = tour.i === 0;
    $('#tour-next').textContent = tour.i === t.steps.length - 1 ? 'Terminer la visite' : 'Suivant';
    if (target) {
      var tall = target.offsetHeight > window.innerHeight * 0.6;
      target.scrollIntoView({ behavior: motionOK() ? 'smooth' : 'auto', block: tall ? 'start' : 'center' });
    }
    placeHole();
    $('#tour-title').focus({ preventScroll: true });
    announce('Étape ' + (tour.i + 1) + '. ' + step.titre + '. ' + step.texte);
  }

  function endTour() {
    if (!tour) return;
    var opener = tour.opener;
    tour = null;
    window.MuseeAudio.release($('#tour-audio'));
    hole.hidden = true;
    tcard.hidden = true;
    announce('Visite terminée.');
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-tour]');
    if (b) startTour(b.dataset.tour, b);
  });
  $('#tour-next').addEventListener('click', function () {
    if (!tour) return;
    if (tour.i >= TOURS[tour.key].steps.length - 1) { toast('Visite terminée. Mnémo retourne à sa ronde.'); endTour(); }
    else goStep(tour.i + 1);
  });
  $('#tour-prev').addEventListener('click', function () { if (tour) goStep(tour.i - 1); });
  $('#tour-quit').addEventListener('click', endTour);
  window.addEventListener('scroll', function () { if (tour) placeHole(); }, { passive: true });
  window.addEventListener('resize', function () { if (tour) placeHole(); });

  /* ------------------------------------------------------------------
     Mur participatif
     ------------------------------------------------------------------ */

  var wall = (store.get(KEYS.wall, []) || []).filter(function (x) { return x && typeof x.text === 'string'; });

  function renderWall(newId) {
    var list = $('#plaques');
    list.innerHTML = '';
    wall.concat(CURATOR_PLAQUES).forEach(function (item) {
      var li = el('li', { className: 'plaque' + (item.curator ? ' is-curator' : '') + (item.id && item.id === newId ? ' is-new' : '') });
      if (item.id) li.id = 'plaque-' + item.id;
      li.appendChild(el('blockquote', { text: '« ' + item.text + ' »' }));
      var meta = el('div', { className: 'pl-meta' });
      var who = el('span');
      who.appendChild(el('span', { className: 'pl-year', text: item.year }));
      who.appendChild(document.createTextNode(', ' + (item.name || 'visiteur anonyme')));
      meta.appendChild(who);
      if (!item.curator) {
        var rm = el('button', { type: 'button', className: 'pl-remove', text: 'Retirer', 'aria-label': 'Retirer la plaque : ' + item.text.slice(0, 40) });
        rm.addEventListener('click', function () { removePlaque(item.id); });
        meta.appendChild(rm);
      }
      li.appendChild(meta);
      list.appendChild(li);
    });
    var mine = wall.length;
    var total = mine + CURATOR_PLAQUES.length;
    $('#wall-count').textContent = total + ' plaques gravées' + (mine ? ', dont ' + mine + ' par vous.' : '. La prochaine peut être la vôtre.');
  }

  function removePlaque(id) {
    var idx = wall.findIndex(function (x) { return x.id === id; });
    if (idx < 0) return;
    var removed = wall.splice(idx, 1)[0];
    store.set(KEYS.wall, wall);
    renderWall();
    emit('wall');
    if (html.dataset.view !== '3d') $('#open-engrave').focus();
    toast('Plaque retirée du mur.', {
      action: 'Annuler',
      timeout: 8000,
      onAction: function () {
        wall.splice(idx, 0, removed);
        store.set(KEYS.wall, wall);
        renderWall(removed.id);
        emit('wall', removed.id);
        announce('Plaque remise sur le mur.');
      }
    });
  }

  var openEngrave = function () {};
  function setupEngrave() {
    var dlg = $('#dlg-engrave'), form = $('#engrave-form');
    var text = $('#eg-text'), count = $('#eg-count'), err = $('#eg-text-error'), year = $('#eg-year');
    for (var y = 2046; y >= 2026; y--) year.appendChild(el('option', { value: String(y), text: String(y) }));
    text.addEventListener('input', function () {
      count.textContent = text.value.length + ' / 180';
      if (!err.hidden && text.value.trim().length >= 10) { err.hidden = true; text.removeAttribute('aria-invalid'); }
    });
    openEngrave = function (opener) {
      form.reset();
      count.textContent = '0 / 180';
      err.hidden = true;
      text.removeAttribute('aria-invalid');
      showDialog(dlg, opener);
      text.focus();
    };
    $('#open-engrave').addEventListener('click', function (e) { openEngrave(e.currentTarget); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = text.value.trim().replace(/\s+/g, ' ');
      if (v.length < 10) {
        err.textContent = v.length ? 'Encore ' + (10 - v.length) + ' caractères au minimum pour graver la plaque.' : 'Écrivez votre souvenir de 2046 pour graver la plaque.';
        err.hidden = false;
        text.setAttribute('aria-invalid', 'true');
        text.focus();
        return;
      }
      var item = { id: Date.now().toString(36), text: v, year: year.value, name: $('#eg-name').value.trim().slice(0, 40) };
      wall.unshift(item);
      store.set(KEYS.wall, wall);
      dlg.close();
      renderWall(item.id);
      emit('wall', item.id);
      toast(html.dataset.view === '3d' ? 'Plaque gravée : elle prend place dans l’aile du futur.' : 'Plaque gravée sur le mur.');
      announce('Plaque gravée sur le mur : ' + v);
    });
  }

  /* ------------------------------------------------------------------
     Terminal de l'IA obscure (easter egg)
     ------------------------------------------------------------------ */

  var dlgTerm = $('#dlg-terminal'), screen = $('#term-screen');
  var termTimers = [], bootLines = [];
  var PROMPT = "« Imagine le musée de tout ce que l'humanité aura réussi entre 2006 et 2046. Ne garde que ce qui donne envie de continuer. »";

  function termLine(text, cls) {
    var div = el('div', { className: cls || '' });
    div.textContent = text;
    screen.appendChild(div);
    screen.scrollTop = screen.scrollHeight;
    return div;
  }

  function openTerminal(opener) {
    termTimers.forEach(clearTimeout);
    termTimers = [];
    screen.innerHTML = '';
    showDialog(dlgTerm, opener);
    var lines = [
      ['[connexion] nœud ia-obscure retrouvé dans le cache du navigateur', 't-dim'],
      ['[journal] requête 0x7E6 reçue le 03/12/2026 à 03:14:07', 't-dim'],
      ['[journal] origine : une salle de code, La Nuit de l’Info, 20e édition', 't-dim'],
      ['[invite d’origine]', ''],
      [PROMPT, 't-gold'],
      ['[erreur] horloge interne décalée de +20 ans. Destination : 2046', 't-err t-glitch'],
      ['[erreur] retour non planifié vers 2026. Tampon mémoire instable.', 't-err'],
      ['Tapez « aide » pour interroger l’IA.', 't-dim']
    ];
    var delay = motionOK() ? 260 : 0;
    bootLines = lines.slice();
    lines.forEach(function (l, i) {
      termTimers.push(window.setTimeout(function () { termLine(l[0], l[1]); bootLines.shift(); }, i * delay));
    });
    window.setTimeout(function () { $('#term-input').focus(); }, 30);
  }

  // Une commande saisie pendant l'ouverture affiche d'abord le reste du journal d'accueil.
  function flushBoot() {
    termTimers.forEach(clearTimeout);
    termTimers = [];
    bootLines.forEach(function (l) { termLine(l[0], l[1]); });
    bootLines = [];
  }

  function runCommand(raw) {
    var cmd = raw.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (!cmd) return;
    flushBoot();
    termLine('> ' + raw.trim(), '');
    var g = pct(globalStability());
    switch (cmd) {
      case 'aide':
      case 'help':
        termLine('Commandes : invite, souvenirs, lune, 2046, espace, stabiliser, effacer, fermer', 't-dim');
        break;
      case 'invite':
        termLine(PROMPT, 't-gold');
        break;
      case 'souvenirs':
        termLine(archived.size + ' souvenirs archivés sur ' + EPHEMERES.length + '. Stabilité moyenne : ' + g + '.', '');
        break;
      case 'lune':
        termLine('La lune de la mémoire est remplie à ' + g + '.', '');
        break;
      case '2046':
        termLine('Il y faisait plus chaud, mais on y respirait mieux. Les détails m’échappent déjà.', '');
        break;
      case 'stabiliser':
        if (archived.size === EPHEMERES.length) { termLine('Tout est déjà archivé. Rien à corriger.', ''); break; }
        EPHEMERES.forEach(function (p) { if (!archived.has(p.id)) { archived.add(p.id); stability[p.id] = 100; } });
        saveArchive();
        refreshHolos();
        termLine('Commande d’administration acceptée. Les six souvenirs sont archivés. La lune est pleine.', 't-gold');
        announce('Tous les souvenirs de 2046 sont archivés.');
        break;
      case 'espace':
        termLine('Ouverture de l’observatoire 3D…', 't-gold');
        dlgTerm.close();
        setView('3d');
        break;
      case 'effacer':
      case 'clear':
        screen.innerHTML = '';
        break;
      case 'fermer':
      case 'exit':
        dlgTerm.close();
        break;
      default:
        termLine('Commande inconnue. Tapez « aide » pour la liste.', 't-err');
    }
  }

  $('#term-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var input = $('#term-input');
    runCommand(input.value);
    input.value = '';
  });
  dlgTerm.addEventListener('close', function () { termTimers.forEach(clearTimeout); termTimers = []; bootLines = []; });

  /* Badge lune : retour en haut, et trois clics ouvrent le terminal */
  var badgeClicks = [];
  $('#moon-badge').addEventListener('click', function (e) {
    var now = Date.now();
    badgeClicks = badgeClicks.filter(function (t) { return now - t < 1500; });
    badgeClicks.push(now);
    var b = e.currentTarget;
    b.classList.remove('is-pulsing');
    void b.offsetWidth;
    b.classList.add('is-pulsing');
    if (badgeClicks.length >= 3) {
      badgeClicks = [];
      openTerminal(b);
    } else {
      window.scrollTo({ top: 0, behavior: motionOK() ? 'smooth' : 'auto' });
    }
  });

  /* ------------------------------------------------------------------
     Accessibilité : tiroir de réglages
     ------------------------------------------------------------------ */

  var prefs = store.get(KEYS.a11y, {}) || {};

  function effectiveMotionReduced() {
    return prefs.motion === true || (prefs.motion !== false && systemReduced.matches);
  }

  function applyPrefs() {
    html.dataset.contrast = prefs.contrast ? 'high' : '';
    html.dataset.dys = prefs.dys ? 'on' : '';
    html.dataset.eco = prefs.eco ? 'on' : '';
    html.dataset.motion = effectiveMotionReduced() ? 'reduced' : '';
    if (prefs.size && prefs.size !== 'normal') html.dataset.size = prefs.size; else delete html.dataset.size;
    ['contrast', 'dys', 'eco'].forEach(function (k) { if (!html.dataset[k]) delete html.dataset[k]; });
    if (!html.dataset.motion) delete html.dataset.motion;

    $$('#dlg-a11y [data-pref]').forEach(function (sw) {
      var k = sw.dataset.pref;
      var on = k === 'motion' ? effectiveMotionReduced() : !!prefs[k];
      sw.setAttribute('aria-checked', String(on));
    });
    $$('#dlg-a11y [data-size]').forEach(function (c) {
      c.setAttribute('aria-pressed', String((prefs.size || 'normal') === c.dataset.size));
    });
    sky.sync();
    window.MuseeAudio.sync();
    syncViewAvailability();
    if (!motionOK()) $$('.bp.will-draw').forEach(function (s) { s.classList.add('is-drawn'); });
  }

  function setupA11y() {
    var dlg = $('#dlg-a11y');
    $('#a11y-open').addEventListener('click', function (e) { showDialog(dlg, e.currentTarget); });
    $$('#dlg-a11y [data-pref]').forEach(function (sw) {
      sw.addEventListener('click', function () {
        var k = sw.dataset.pref;
        if (k === 'motion') prefs.motion = !effectiveMotionReduced();
        else prefs[k] = !prefs[k];
        store.set(KEYS.a11y, prefs);
        applyPrefs();
        var labels = { contrast: 'Contraste élevé', dys: 'Mode dyslexie', motion: 'Animations réduites', eco: 'Mode éco-frugal' };
        announce(labels[k] + (sw.getAttribute('aria-checked') === 'true' ? ' activé.' : ' désactivé.'));
      });
    });
    $$('#dlg-a11y [data-size]').forEach(function (c) {
      c.addEventListener('click', function () {
        prefs.size = c.dataset.size;
        store.set(KEYS.a11y, prefs);
        applyPrefs();
        announce('Taille du texte : ' + c.getAttribute('aria-label').toLowerCase() + '.');
      });
    });
    $('#a11y-reset').addEventListener('click', function () {
      prefs = {};
      window.MuseeAudio.reset();
      store.set(KEYS.a11y, prefs);
      applyPrefs();
      announce('Réglages par défaut rétablis.');
    });
    if (systemReduced.addEventListener) systemReduced.addEventListener('change', applyPrefs);
  }

  /* ------------------------------------------------------------------
     Ciel génératif (canvas) : étoiles, constellations, étoiles filantes
     ------------------------------------------------------------------ */

  var sky = (function () {
    var canvas = $('#sky'), ctx = canvas.getContext && canvas.getContext('2d');
    var stars = [], links = [], w = 0, h = 0, dpr = 1, raf = 0, running = false, shooting = null, lastShoot = 0;

    function build() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var r = seeded('ciel-' + Math.round(w / 200));
      var n = Math.round(Math.min(220, (w * h) / 7000));
      stars = [];
      for (var i = 0; i < n; i++) {
        stars.push({ x: r() * w, y: r() * h, z: 0.2 + r() * 0.8, s: 0.4 + r() * 1.3, ph: r() * Math.PI * 2, sp: 0.4 + r() * 1.4, gold: r() < 0.12 });
      }
      links = [];
      for (var c = 0; c < 6; c++) {
        var a = Math.floor(r() * stars.length), chain = [a];
        for (var k = 0; k < 4; k++) {
          var last = stars[chain[chain.length - 1]], best = -1, bd = 1e9;
          for (var j = 0; j < stars.length; j++) {
            if (chain.indexOf(j) !== -1) continue;
            var dx = stars[j].x - last.x, dy = stars[j].y - last.y, d = dx * dx + dy * dy;
            if (d < bd && d > 900) { bd = d; best = j; }
          }
          if (best < 0 || bd > 26000) break;
          chain.push(best);
        }
        for (var m = 1; m < chain.length; m++) links.push([chain[m - 1], chain[m]]);
      }
    }

    function draw(t) {
      if (!ctx) return;
      var time = t / 1000, scroll = window.scrollY || 0;
      ctx.clearRect(0, 0, w, h);
      var pos = stars.map(function (s) {
        var y = (s.y - scroll * s.z * 0.06) % h;
        if (y < 0) y += h;
        return [s.x, y];
      });
      ctx.lineWidth = 0.6;
      ctx.strokeStyle = 'rgba(245, 196, 81, 0.13)';
      ctx.beginPath();
      links.forEach(function (l) {
        var a = pos[l[0]], b = pos[l[1]];
        if (Math.abs(a[1] - b[1]) > h / 2) return;
        ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]);
      });
      ctx.stroke();
      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var tw = running ? 0.55 + 0.45 * Math.sin(time * s.sp + s.ph) : 0.8;
        ctx.globalAlpha = tw * (0.35 + s.z * 0.65);
        ctx.fillStyle = s.gold ? '#f5c451' : '#e9ecff';
        ctx.beginPath();
        ctx.arc(pos[i][0], pos[i][1], s.s * (0.6 + s.z * 0.5), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (running) {
        if (!shooting && t - lastShoot > 9000 && Math.random() < 0.01) {
          shooting = { x: Math.random() * w * 0.7 + w * 0.2, y: Math.random() * h * 0.3, life: 0 };
          lastShoot = t;
        }
        if (shooting) {
          shooting.life += 0.022;
          var sx = shooting.x - shooting.life * 260, sy = shooting.y + shooting.life * 120;
          var grad = ctx.createLinearGradient(sx, sy, sx + 70, sy - 32);
          grad.addColorStop(0, 'rgba(56, 189, 248, ' + (0.85 * (1 - shooting.life)) + ')');
          grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 70, sy - 32); ctx.stroke();
          if (shooting.life >= 1) shooting = null;
        }
      }
    }

    function loop(t) {
      if (!running) return;
      draw(t);
      raf = requestAnimationFrame(loop);
    }

    function visible() { return html.dataset.eco !== 'on' && html.dataset.contrast !== 'high' && html.dataset.view !== '3d'; }

    function sync() {
      if (!ctx) return;
      var animate = false;
      if (animate && !running) { running = true; raf = requestAnimationFrame(loop); }
      else if (!animate && running) { running = false; cancelAnimationFrame(raf); }
      if (!running && visible()) draw(performance.now());
    }

    var resizeTimer;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { build(); if (!running) sync(); }, 150);
    });
    window.addEventListener('scroll', function () { if (!running && visible()) draw(performance.now()); }, { passive: true });
    document.addEventListener('visibilitychange', sync);
    build();
    return { sync: sync };
  })();

  /* ------------------------------------------------------------------
     Ouverture : distorsion temporelle 2026 → 2046 → 2026 (≈ 3,5 s)
     ------------------------------------------------------------------ */

  var warp = (function () {
    var box = $('#warp'), log = $('#warp-log'), year = $('#warp-year'), status = $('#warp-status'), flash = $('#warp-flash');
    var page = $('#page'), fab = $('#a11y-open');
    var timers = [], frames = [], active = false;

    function at(ms, fn) { timers.push(window.setTimeout(fn, ms)); }
    function addLog(text, cls) {
      var span = document.createElement('span');
      if (cls) span.className = cls;
      span.textContent = text + '\n';
      log.appendChild(span);
    }
    function count(from, to, dur) {
      var start = performance.now();
      (function step(now) {
        var k = Math.min(1, (now - start) / dur);
        var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        year.textContent = String(Math.round(from + (to - from) * e));
        if (k < 1 && active) frames.push(requestAnimationFrame(step));
      })(start);
    }

    function finish() {
      if (!active) return;
      active = false;
      timers.forEach(clearTimeout);
      frames.forEach(cancelAnimationFrame);
      timers = []; frames = [];
      try { sessionStorage.setItem(KEYS.intro, '1'); } catch (e) { /* ignoré */ }
      box.classList.add('is-done');
      page.inert = false;
      fab.inert = false;
      window.setTimeout(function () { box.hidden = true; }, 500);
      $('#contenu').focus({ preventScroll: true });
      announce('Bienvenue au Musée des Réussites de l’Humanité. Nous sommes en 2026, et les souvenirs de 2046 s’effacent.');
    }

    function play() {
      if (active) return;
      active = true;
      log.textContent = '';
      year.textContent = '2026';
      year.className = 'warp-year';
      status.textContent = '';
      box.hidden = false;
      box.classList.remove('is-done');
      page.inert = true;
      fab.inert = true;
      $('#warp-skip').focus();
      window.scrollTo(0, 0);

      at(0, function () { addLog('ia-obscure v0.0.6, nœud orphelin, 03/12/2026 03:14', 't-dim'); });
      at(320, function () { addLog('> invite reçue :'); });
      at(560, function () { addLog('« Montre-moi ce que l’humanité aura réussi. »', 't-gold'); });
      at(900, function () { addLog('> horloge interne : dérive détectée', 't-dim'); year.classList.add('is-shaking'); });
      at(1000, function () { year.classList.add('is-future'); count(2026, 2046, 800); status.textContent = 'Projection en cours…'; });
      at(1800, function () { year.classList.remove('is-shaking'); flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on'); status.textContent = '2046. Sous la verrière, une lumière veille.'; });
      at(2450, function () { year.classList.add('is-shaking'); status.textContent = 'Rapatriement forcé. Les souvenirs se dégradent…'; count(2046, 2026, 600); });
      at(3050, function () { year.classList.remove('is-shaking', 'is-future'); status.textContent = '2026. Six souvenirs vous ont suivis. Gardez-les jusqu’à l’aube.'; });
      at(3060, finish);
    }

    $('#warp-skip').addEventListener('click', finish);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); finish(); }
      if (e.key === 'Tab') { e.preventDefault(); $('#warp-skip').focus(); }
    });

    return { play: play, isActive: function () { return active; } };
  })();

  /* ------------------------------------------------------------------
     Navigation : section courante
     ------------------------------------------------------------------ */

  function setupNavSpy() {
    if (!('IntersectionObserver' in window)) return;
    var links = $$('.main-nav a');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute('href') === '#' + en.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['visites', 'salles', 'collections', 'expositions', 'mur'].forEach(function (id) {
      var s = document.getElementById(id);
      if (s) io.observe(s);
    });
  }

  /* ------------------------------------------------------------------
     Clavier global : « 2046 », visite guidée
     ------------------------------------------------------------------ */

  var keyBuffer = '';
  document.addEventListener('keydown', function (e) {
    if (warp.isActive()) return;
    var t = e.target;
    var typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
    var anyDialog = $$('dialog').some(function (d) { return d.open; });

    if (tour && !typing && !anyDialog && view !== '3d') {
      if (e.key === 'Escape') { e.preventDefault(); endTour(); return; }
      if (e.key === 'ArrowRight') { e.preventDefault(); $('#tour-next').click(); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); if (tour.i > 0) goStep(tour.i - 1); return; }
    }

    if (typing || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^[0-9]$/.test(e.key)) {
      keyBuffer = (keyBuffer + e.key).slice(-4);
      if (keyBuffer === '2046') {
        keyBuffer = '';
        if (!dlgTerm.open) {
          $$('dialog').forEach(function (d) { if (d.open) d.close(); });
          openTerminal(document.activeElement);
        }
      }
    }
  });

  /* ------------------------------------------------------------------
     Bascule Archive 2D <-> Espace 3D
     ------------------------------------------------------------------ */

  var view = '2d';
  var viewBusy = false;

  function applyViewDom() {
    var is3d = view === '3d';
    if (is3d) html.dataset.view = '3d'; else delete html.dataset.view;
    $('#space').hidden = !is3d;
    $('#contenu').inert = is3d;
    $('.site-footer').inert = is3d;
    document.body.classList.toggle('is-3d', is3d);
    $$('.view-switch [data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === view)); });
    /* On n'écrit jamais le fragment 3D : recharger la page ramène à l'archive. */
    try {
      if (!is3d && location.hash === '#espace-3d') history.replaceState(null, '', location.pathname + location.search);
    } catch (e) { /* cadre sans historique */ }
    window.MuseeAudio.stop();
    window.MuseeAudio.sync();
    sky.sync();
  }

  function setView(v) {
    if (v === view || (viewBusy && v==='3d')) return;
    if (v === '3d') {
      if (html.dataset.eco === 'on') {
        toast('Le mode éco-frugal met l’espace 3D en veille. Désactivez-le dans les réglages d’accessibilité pour l’ouvrir.');
        announce('Espace 3D indisponible en mode éco-frugal.');
        return;
      }
      if (!window.Museum3D) {
        toast('Le moteur 3D n’a pas pu être chargé. Vous restez dans l’archive 2D.');
        return;
      }
      endTour();
      $$('dialog').forEach(function (d) { if (d.open && d.id !== 'dlg-a11y') d.close(); });
      view = '3d';
      viewBusy = true;
      applyViewDom();
      window.Museum3D.start().then(function () {
        viewBusy = false;
        if(view!=='3d' || html.dataset.eco==='on'){window.Museum3D.dispose();return;}
        announce('Espace 3D ouvert. Flèches gauche et droite pour passer d’une pièce à l’autre, Échap pour revenir à la vue globale.');
      }).catch(function (err) {
        viewBusy = false;
        view = '2d';
        applyViewDom();
        var reason = err && err.message === 'webgl'
          ? 'Votre navigateur ne prend pas en charge WebGL.'
          : 'La galerie 3D n’a pas pu démarrer sur cet appareil.';
        toast(reason + ' Vous restez dans l’archive 2D, qui contient tout le musée.', { timeout: 9000 });
        announce(reason + ' Vous restez dans l’archive 2D.');
      });
    } else {
      view = '2d';
      if (window.Museum3D) window.Museum3D.stop();
      applyViewDom();
      announce('Archive 2D affichée.');
    }
  }

  function syncViewAvailability() {
    var eco = html.dataset.eco === 'on';
    var btn = $('.view-switch [data-view="3d"]');
    if (btn) {
      if (eco) btn.setAttribute('aria-disabled', 'true'); else btn.removeAttribute('aria-disabled');
      btn.title = eco ? 'En veille pendant le mode éco-frugal' : '';
    }
    if (eco && window.Museum3D) {
      if (view === '3d') {
        view = '2d';
        window.Museum3D.stop();
        applyViewDom();
        toast('Mode éco-frugal : l’espace 3D est en veille et sa mémoire graphique est libérée.');
      }
      window.Museum3D.dispose();
    }
  }

  function setupView() {
    $$('.view-switch [data-view]').forEach(function (b) {
      b.addEventListener('click', function () { setView(b.dataset.view); });
    });
    /* Les liens de l'en-tête ramènent à l'archive 2D avant de défiler */
    $$('.main-nav a, .mem-pill').forEach(function (a) {
      a.addEventListener('click', function () { if (view === '3d') setView('2d'); });
    });
    /* Hauteur réelle de l'en-tête pour l'ancrage et le HUD 3D */
    var header = $('.site-header');
    var setH = function () { html.style.setProperty('--hud-top', Math.round(header.getBoundingClientRect().height) + 'px'); };
    setH();
    if ('ResizeObserver' in window) new ResizeObserver(setH).observe(header);
    else window.addEventListener('resize', setH);
  }

  /* API partagée : l'espace 3D lit et écrit le même état que l'archive 2D */
  window.Musee = {
    routes, voix, pieces: PIECES,
    salles: SALLES,
    familles: FAMILLES,
    kindLabel: KIND_LABEL,
    statusLabel: statusLabel,
    guideText: guideText,
    unstabilize: unstabilize,
    sourcesHtml: sourcesHtml,
    isArchived: function (id) { return archived.has(id); },
    stability: function (id) { return archived.has(id) ? 100 : Math.round(stability[id] || 0); },
    stabilize: function (id) { stabilize(id); },
    wall: function () { return wall.map(function (x) { return { id: x.id, text: x.text, year: x.year, name: x.name }; }); },
    blueprint: blueprint,
    fullTranscript: fullTranscript,
    openFiche: function (id, opener) { openFiche(id, opener); },
    openEngrave: function (opener) { openEngrave(opener); },
    motionOK: motionOK,
    announce: announce,
    toast: toast,
    leave3D: function (msg) {
      if (view === '3d') { view = '2d'; viewBusy = false; applyViewDom(); }
      if (msg) { toast(msg, { timeout: 9000 }); announce(msg); }
    }
  };

  /* ------------------------------------------------------------------
     Démarrage
     ------------------------------------------------------------------ */

  function init() {
    $$('.guide-opt').forEach(function (input) {
      input.onchange = function () {
        window.MuseeAudio.setGuided(input.checked);
        $$('.guide-opt').forEach(function (peer) { peer.checked = input.checked; });
      };
    });
    html.classList.toggle('is-dawn',archived.size===EPHEMERES.length);
    buildMoonDecor();
    renderTickets();
    renderPlan();
    renderFrise();
    renderHolos();
    renderFilters();
    renderSpecimens();
    renderWall();
    renderReferences();
    setupEngrave();
    setupA11y();
    applyPrefs();
    renderMoonTicks();
    updateGauges();
    setupDraw();
    setupNavSpy();
    setupView();
    document.querySelector('#enter').onclick = () => setView('3d');

    window.setInterval(decayTick, 5000);
    saveStability();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) updateGauges(); });

    $('#replay-warp').addEventListener('click', function () {
      if (!motionOK()) { toast('L’ouverture animée est coupée par vos réglages d’animation ou le mode éco.'); return; }
      warp.play();
    });
    $('#reset-archive').addEventListener('click', resetArchive);

    var seen = false;
    try { seen = sessionStorage.getItem(KEYS.intro) === '1'; } catch (e) { seen = false; }
    var deep3d = location.hash === '#espace-3d';
    /* museum3d.js se charge après ce script : on attend la fin de l'analyse du document */
    if (deep3d && html.dataset.eco!=='on') {
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setView('3d'); });
      else window.setTimeout(function () { setView('3d'); }, 0);
    }
    else if (!seen && motionOK()) warp.play();
  }

  init();
})();
