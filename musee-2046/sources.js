/* Références des cartels. Consultées le 3 décembre 2026.
   Format : [titre lisible, éditeur ou institution, URL].
   `review` : limite connue des sources, affichée au public sous « Limite des sources ». */
(function () {
  'use strict';
  var DATE = '2026-12-03';

  var LIST = {
    crispr: [
      ['A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity (2012)', 'Science, notice PubMed', 'https://pubmed.ncbi.nlm.nih.gov/22745249/'],
      ['The Nobel Prize in Chemistry 2020', 'NobelPrize.org', 'https://www.nobelprize.org/prizes/chemistry/2020/summary/'],
      ['History made as two female scientists take Nobel Prize in Chemistry', 'Times Higher Education', 'https://www.timeshighereducation.com/news/history-made-two-female-scientists-take-nobel-prize-chemistry'],
      ['MHRA authorises world-first gene therapy for sickle-cell disease', 'Gouvernement britannique (MHRA)', 'https://www.gov.uk/government/news/mhra-authorises-world-first-gene-therapy-that-aims-to-cure-sickle-cell-disease-and-transfusion-dependent-thalassemia'],
      ['FDA approves first gene therapies to treat patients with sickle cell disease', 'U.S. Food and Drug Administration', 'https://www.fda.gov/news-events/press-announcements/fda-approves-first-gene-therapies-treat-patients-sickle-cell-disease'],
      ['Prix annoncé de Casgevy à son autorisation', 'BioPharma Dive', 'https://www.biopharmadive.com/news/crispr-sickle-cell-price-millions-gene-therapy-vertex-bluebird/702066/']
    ],
    off: [
      ['Découvrir Open Food Facts (nombre de produits)', 'Open Food Facts', 'https://world.openfoodfacts.org/discover'],
      ['Licence ODbL', 'Wiki Open Food Facts', 'https://wiki.openfoodfacts.org/ODBL_License'],
      ['Open Food Facts (date de lancement)', 'Wikipédia (source secondaire)', 'https://en.wikipedia.org/wiki/Open_Food_Facts']
    ],
    petase: [
      ['A bacterium that degrades and assimilates poly(ethylene terephthalate) (2016)', 'Science, notice PubMed', 'https://pubmed.ncbi.nlm.nih.gov/26965627/'],
      ['Characterization and engineering of a plastic-degrading aromatic polyesterase (2018)', 'PNAS, archive PubMed Central', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5948967'],
      ['Engineering a plastic-eating enzyme', 'University of Portsmouth, via EurekAlert', 'https://www.eurekalert.org/news-releases/795864'],
      ['An engineered PET depolymerase to break down and recycle plastic bottles (2020)', 'Nature (INSA Toulouse, Carbios), notice PubMed', 'https://pubmed.ncbi.nlm.nih.gov/32269349/']
    ],
    jwst: [
      ['Webb deployment', 'NASA Science', 'https://science.nasa.gov/mission/webb/deployment'],
      ['Webb has arrived at L2', 'Agence spatiale européenne', 'https://www.esa.int/Science_Exploration/Space_Science/Webb/Webb_has_arrived_at_L2'],
      ['Webb’s excess fuel likely to extend its lifetime expectations', 'NASA', 'https://science.nasa.gov/blogs/webb/2021/12/29/nasa-says-webbs-excess-fuel-likely-to-extend-its-lifetime-expectations'],
      ['Webb fact sheet', 'ESA/Webb', 'https://esawebb.org/about/general/fact-sheet/']
    ],
    artha: [
      ['Concours Lépine : Artha, aide aux déficients visuels, primée', 'Handicap.fr', 'https://informations.handicap.fr/a-artha-ceinture-lunette-lepine-aveugle-concours-36675.php'],
      ['Louis Lépine (création du concours en 1901)', 'Wikipédia (source secondaire)', 'https://en.wikipedia.org/wiki/Louis_L%C3%A9pine']
    ],
    ocean: [
      ['The Ocean Cleanup (fondation en 2013)', 'Wikipédia (source secondaire)', 'https://en.wikipedia.org/wiki/The_Ocean_Cleanup'],
      ['The Ocean Cleanup launches system to catch plastic waste in rivers', 'Dezeen', 'https://www.dezeen.com/2019/10/29/ocean-cleanup-interceptor-river-plastic-pollution/'],
      ['Le concours Lépine récompense Mr Turbino', 'Ouest-France', 'https://www.ouest-france.fr/environnement/le-concours-lepine-recompense-mr-turbino-un-aspirateur-sous-marin-de-dechets-et-microplastiques-b166dfb0-4c9f-11f1-9125-f2209e13d826'],
      ['Mr Turbino (description par son inventeur)', 'Site officiel du projet', 'https://mrturbino.com/']
    ],
    vaccin: [
      ['Five-year data for intismeran autogene with pembrolizumab (phase 2b)', 'Merck', 'https://www.merck.com/news/moderna-merck-announce-5-year-data-for-intismeran-autogene-in-combination-with-keytruda-pembrolizumab-demonstrated-sustained-improvement-in-the-primary-endpoint-of-recurrence-free-survival-i/'],
      ['Phase 3 INTerpath-001 met endpoints (19 août 2026)', 'Merck et Moderna', 'https://www.merck.com/news/merck-and-moderna-announce-phase-3-interpath-001-trial-of-intismeran-autogene-plus-keytruda-met-endpoints-of-recurrence-free-survival-rfs-and-distant-metastasis-free-survival-dmfs-in-patient/'],
      ['INTerpath clinical program backgrounder', 'Merck et Moderna', 'https://www.merck.com/wp-content/uploads/sites/124/2026/08/Merck-Moderna_INTerpath_Clinical-Program-Backgrounder.pdf']
    ],
    eau: [
      ['Water harvesting from air with metal-organic frameworks powered by natural sunlight (2017)', 'Science, notice PubMed', 'https://pubmed.ncbi.nlm.nih.gov/28408720/'],
      ['Press release: Nobel Prize in Chemistry 2025', 'NobelPrize.org', 'https://www.nobelprize.org/prizes/chemistry/2025/press-release/']
    ],
    ia: [
      ['A reference framework to reduce the environmental impact of AI (AFNOR Spec 2314)', 'AFNOR', 'https://www.afnor.org/en/news/artificial-intelligence/reference-framework-reduce-environmental-impact-ai/'],
      ['A new chip architecture points to faster, more energy-efficient AI (NorthPole)', 'IBM Research', 'https://research.ibm.com/blog/northpole-ibm-ai-chip'],
      ['Intel builds world’s largest neuromorphic system (Loihi 2)', 'Intel', 'https://intel.com/content/www/us/en/newsroom/news/intel-builds-worlds-largest-neuromorphic-system.html']
    ],
    lisa: [
      ['Capturing the ripples of spacetime: LISA gets go-ahead', 'Agence spatiale européenne', 'https://www.esa.int/Science_Exploration/Space_Science/LISA/Capturing_the_ripples_of_spacetime_LISA_gets_go-ahead']
    ],
    fusion: [
      ['ITER in a few lines', 'ITER Organization', 'https://www.iter.org/few-lines'],
      ['Baseline 2024, press conference summary', 'ITER Organization', 'https://iter.org/sites/default/files/media/2024-07/baseline_press_conference_summary_july-2024_b.pdf']
    ],
    basalte: [
      ['Rapid carbon mineralization for permanent disposal of CO₂ emissions (2016)', 'Science, notice ADS', 'https://ui.adsabs.harvard.edu/abs/2016Sci...352.1312M'],
      ['Our story', 'Carbfix', 'https://carbfix.com/our-story']
    ]
  };

  var REVIEW = {
    crispr: 'La remarque sur l’accès au traitement dans les pays les plus touchés est un commentaire sans source dédiée.',
    off: 'La date de lancement repose sur une source secondaire.',
    artha: 'La date de création du concours repose sur une source secondaire. Le rôle de la plasticité cérébrale n’a pas de source dédiée.',
    ocean: 'La préservation de la faune marine est une affirmation de l’inventeur, non évaluée de façon indépendante.'
  };

  window.MUSEE_SOURCES = {
    date: DATE,
    get: function (id) {
      return (LIST[id] || []).map(function (s) { return { titre: s[0], editeur: s[1], url: s[2], consulte: DATE }; });
    },
    review: function (id) { return REVIEW[id] || ''; }
  };
})();
