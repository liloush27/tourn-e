/* ==================================================================
   TOUTES LES QUESTIONS DU JEU SONT ICI. Toutes les réponses sont écrites.

   Les accents, majuscules et petites fautes de frappe sont tolérés.

   ------------------------------------------------------------------
   COMMENT AJOUTER UNE VIDÉO YOUTUBE
   ------------------------------------------------------------------
   Sur YouTube, l'adresse ressemble à  https://www.youtube.com/watch?v=dQw4w9WgXcQ
   L'ID de la vidéo est ce qui suit "v=" ici  dQw4w9WgXcQ

   Ensuite, dans une ligne ci-dessous, ajoute l'ID, puis le début et la fin
   de l'extrait EN SECONDES (1:05 = 65) :

     blind("Rap FR", "Tchikita", "Jul", "ID_DE_LA_VIDEO", 45, 60),
     replique("Les Tontons flingueurs", "ID_DE_LA_VIDEO", 12, 20),
     voix("Omar Sy", "ID_DE_LA_VIDEO", 5, 12),

   Tant qu'une ligne n'a pas d'ID YouTube, elle est IGNOREE par le jeu
   (rien ne plante). Tu peux donc activer les morceaux un par un.

   Tu peux supprimer, ajouter ou copier des lignes librement.
   N'oublie pas la virgule à la fin de chaque ligne.

   Après chaque modification : arrête le serveur (Ctrl+C) et relance npm start.
   ================================================================== */

/* ---------- Fabriques (n'y touche pas) ---------- */
const blind = (cat, titre, artiste, yt = "", start = 0, end = 20) => ({
  cat: "Blind test · " + cat, media: true, q: "Écris le titre ET l'artiste",
  yt, start, end, t: 20,
  // Les deux sont obligatoires. Tu peux donner plusieurs écritures : ["Titre", "Autre écriture"]
  all: [[].concat(titre), [].concat(artiste)],
  a: [[].concat(artiste)[0] + " – " + [].concat(titre)[0]], // affiché à la révélation
});
const replique = (film, yt = "", start = 0, end = 10, alt = []) => ({
  cat: "Réplique de film", media: true, q: "De quel film (ou série) vient cette réplique ?",
  yt, start, end, a: [film, ...alt], t: 30,
});
// Image qui se dévoile : l'image est floue au début et devient nette quand le temps s'écoule.
// Mets la photo dans public/images/ puis écris par ex. : devoile("Quel est ce monument ?", ["Tour Eiffel"], "images/tour-eiffel.jpg"),
// Tant que le chemin de l'image est vide, la question est IGNOREE par le jeu.
const devoile = (q, reponses, img = "", alt = [], t = 20) => ({
  cat: "Image qui se dévoile", blur: true, q, img, a: [].concat(reponses, alt), t,
});
// Plus ou moins : deux propositions, on touche la bonne. La question dit ce qu'on cherche (le plus grand, le plus ancien...).
//   plusmoins("Géographie", "Quel pays compte le plus d'habitants ?", ["France", 68], ["Allemagne", 84], "millions d'habitants")
//   Ajoute true après l'unité pour chercher le PLUS PETIT / le PLUS ANCIEN :
//   plusmoins("Cinéma", "Quel film est sorti en premier ?", ["Titanic", 1997], ["Star Wars", 1977], "", true)
//   Sans unité (""), les chiffres sont affichés tels quels (pratique pour les années).
//   Le côté gauche / droite est tiré au hasard à chaque partie.
const plusmoins = (cat, q, a, b, unite = "", moins = false, t = 15) => {
  const fmt = (v) => (unite ? v.toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0") + " " + unite : String(v));
  return {
    cat: "Plus ou moins · " + cat, q, t,
    pm: [{ name: a[0], shown: fmt(a[1]) }, { name: b[0], shown: fmt(b[1]) }],
    pmAns: (moins ? a[1] < b[1] : a[1] > b[1]) ? 0 : 1, // indice de la bonne proposition
  };
};
const voix = (nom, yt = "", start = 0, end = 8, alt = []) => ({
  cat: "À qui est cette voix ?", media: true, q: "À qui appartient cette voix ?",
  yt, start, end, a: [nom, ...alt], t: 30,
});

/* ==================================================================
   QUESTIONS SANS VIDÉO (jouables tout de suite)
   Champs : cat, q (énoncé), a (réponses acceptées), t (secondes, 20 par défaut)
   Option : img: "lien d'une image" pour afficher une image avec la question
   ================================================================== */
const culture = [
   // ===== GÉOGRAPHIE =====
  // facile
  { cat: "Géographie", q: "Quelle est la capitale de l'Espagne ?", a: ["Madrid"] },
  { cat: "Géographie", q: "Quel est le plus long fleuve de France ?", a: ["La Loire", "Loire"] },
  { cat: "Géographie", q: "Quel est le plus grand pays du monde par sa superficie ?", a: ["La Russie", "Russie"] },
  { cat: "Géographie", q: "Comment s'appelle la plus haute montagne du monde ?", a: ["Everest", "Mont Everest"] },
  { cat: "Géographie", q: "Quelle est la capitale du Canada ?", a: ["Ottawa"] },
  // moyen
  { cat: "Géographie", q: "Quelle est la capitale du Brésil ?", a: ["Brasilia"] },
  { cat: "Géographie", q: "Quel est le plus grand désert chaud du monde ?", a: ["Sahara", "Le Sahara"] },
  { cat: "Géographie", q: "Quel pays d'Afrique est le plus peuplé ?", a: ["Nigeria", "Nigéria", "Le Nigeria"] },
  { cat: "Géographie", q: "Quel détroit sépare l'Espagne du Maroc ?", a: ["Gibraltar", "Détroit de Gibraltar"] },
  { cat: "Géographie", q: "Quelle est la capitale de la Turquie ?", a: ["Ankara"] },
  // difficile
  { cat: "Géographie", q: "Quelle est la capitale du Kazakhstan ?", a: ["Astana", "Nur-Sultan"], t: 25 },
  { cat: "Géographie", q: "Quel est le lac le plus profond du monde ?", a: ["Baïkal", "Le Baïkal", "Lac Baïkal"], t: 25 },
  { cat: "Géographie", q: "Quel est le plus petit pays du monde ?", a: ["Vatican", "Le Vatican", "Cité du Vatican"], t: 25 },
  { cat: "Géographie", q: "Quelle est la capitale de la Nouvelle-Zélande ?", a: ["Wellington"], t: 25 },

  // ===== HISTOIRE =====
  // facile
  { cat: "Histoire", q: "En quelle année a débuté la Révolution française ?", a: ["1789"] },
  { cat: "Histoire", q: "Qui a été le premier homme à marcher sur la Lune ?", a: ["Neil Armstrong", "Armstrong"] },
  { cat: "Histoire", q: "En quelle année s'est terminée la Seconde Guerre mondiale ?", a: ["1945"] },
  { cat: "Histoire", q: "Quel navigateur a atteint l'Amérique en 1492 ?", a: ["Christophe Colomb", "Colomb"] },
  // moyen
  { cat: "Histoire", q: "Quel roi de France était surnommé le Roi-Soleil ?", a: ["Louis XIV", "Louis 14"] },
  { cat: "Histoire", q: "En quelle année est tombé le mur de Berlin ?", a: ["1989"] },
  { cat: "Histoire", q: "En quelle année a eu lieu la bataille de Waterloo ?", a: ["1815"] },
  { cat: "Histoire", q: "Qui a été le premier président de la Ve République ?", a: ["Charles de Gaulle", "De Gaulle"] },
  { cat: "Histoire", q: "Quelle reine de France a été guillotinée en 1793 ?", a: ["Marie-Antoinette", "Marie Antoinette"] },
  // difficile
  { cat: "Histoire", q: "En quelle année les Ottomans ont-ils pris Constantinople ?", a: ["1453"], t: 25 },
  { cat: "Histoire", q: "Qui fut le premier empereur romain ?", a: ["Auguste", "Octave"], t: 25 },
  { cat: "Histoire", q: "Quels traités de 1648 ont mis fin à la guerre de Trente Ans ?", a: ["Westphalie", "Traités de Westphalie"], t: 25 },
  { cat: "Histoire", q: "À quelle dynastie appartenait Cléopâtre ?", a: ["Ptolémée", "Ptolémées", "Lagides", "Dynastie ptolémaïque"], t: 25 },

  // ===== SCIENCES =====
  // facile
  { cat: "Sciences", q: "Quelle planète est la plus proche du Soleil ?", a: ["Mercure"] },
  { cat: "Sciences", q: "Combien y a-t-il de planètes dans le système solaire ?", a: ["8", "huit"] },
  { cat: "Sciences", q: "Quelle est la formule chimique de l'eau ?", a: ["H2O"] },
  { cat: "Sciences", q: "Quel est le gaz le plus présent dans l'air que nous respirons ?", a: ["Azote", "L'azote"] },
  // moyen
  { cat: "Sciences", q: "Quel est le plus grand organe du corps humain ?", a: ["La peau", "Peau"] },
  { cat: "Sciences", q: "Qui a formulé la théorie de la relativité ?", a: ["Einstein", "Albert Einstein"] },
  { cat: "Sciences", q: "Quel est le symbole chimique du fer ?", a: ["Fe"] },
  { cat: "Sciences", q: "Quel est l'os le plus long du corps humain ?", a: ["Fémur", "Le fémur"] },
  { cat: "Sciences", q: "Comment s'appelle l'unité de mesure de la force ?", a: ["Newton", "Le newton"] },
  // difficile
  { cat: "Sciences", q: "Quel est le seul métal liquide à température ambiante ?", a: ["Mercure", "Le mercure"], t: 25 },
  { cat: "Sciences", q: "Combien d'os compte le corps d'un adulte ?", a: ["206"], t: 25 },
  { cat: "Sciences", q: "Quelle galaxie est la plus proche de la Voie lactée parmi les grandes ?", a: ["Andromède", "Galaxie d'Andromède"], t: 25 },
  { cat: "Sciences", q: "Quel élément chimique a pour numéro atomique 1 ?", a: ["Hydrogène", "L'hydrogène"], t: 25 },

  // ===== CINÉMA ET SÉRIES =====
  // facile
  { cat: "Cinéma & séries", q: "Qui a réalisé le film Titanic ?", a: ["James Cameron", "Cameron"] },
  { cat: "Cinéma & séries", q: "Dans quel film d'animation Disney trouve-t-on le lion Simba ?", a: ["Le Roi Lion", "Roi Lion"] },
  { cat: "Cinéma & séries", q: "Quel acteur joue Jack Sparrow dans Pirates des Caraïbes ?", a: ["Johnny Depp", "Depp"] },
  // moyen
  { cat: "Cinéma & séries", q: "Qui a réalisé Pulp Fiction ?", a: ["Quentin Tarantino", "Tarantino"] },
  { cat: "Cinéma & séries", q: "Qui a réalisé Inception ?", a: ["Christopher Nolan", "Nolan"] },
  { cat: "Cinéma & séries", q: "Dans quelle série suit-on le professeur de chimie Walter White ?", a: ["Breaking Bad"] },
  { cat: "Cinéma & séries", q: "Quelle série met en scène les familles Stark et Lannister ?", a: ["Game of Thrones", "Le Trône de fer"] },
  // difficile
  { cat: "Cinéma & séries", q: "Quel est le premier long-métrage d'animation des studios Disney ?", a: ["Blanche-Neige et les Sept Nains", "Blanche-Neige", "Blanche Neige"], t: 25 },
  { cat: "Cinéma & séries", q: "Qui a réalisé 2001 : l'Odyssée de l'espace ?", a: ["Stanley Kubrick", "Kubrick"], t: 25 },
  { cat: "Cinéma & séries", q: "Quel film sud-coréen a remporté l'Oscar du meilleur film en 2020 ?", a: ["Parasite"], t: 25 },

  // ===== MUSIQUE =====
  { cat: "Musique", q: "Combien de cordes a une guitare classique ?", a: ["6", "six"] },
  { cat: "Musique", q: "Quel groupe avait Freddie Mercury comme chanteur ?", a: ["Queen"] },
  { cat: "Musique", q: "Quel chanteur est surnommé « le King » ?", a: ["Elvis Presley", "Elvis"] },
  { cat: "Musique", q: "Quel compositeur a écrit la 9e symphonie avec l'« Ode à la joie » ?", a: ["Beethoven", "Ludwig van Beethoven"] },
  { cat: "Musique", q: "Quel artiste a sorti l'album Thriller ?", a: ["Michael Jackson"] },
  { cat: "Musique", q: "De quel pays vient le groupe ABBA ?", a: ["Suède", "La Suède"] },
  { cat: "Musique", q: "Quel compositeur a écrit Les Quatre Saisons ?", a: ["Vivaldi", "Antonio Vivaldi"], t: 25 },
  { cat: "Musique", q: "Quel opéra de Bizet contient la célèbre Habanera ?", a: ["Carmen"], t: 25 },

  // ===== SPORT =====
  // facile
  { cat: "Sport", q: "Quel pays a gagné la Coupe du monde de football en 2018 ?", a: ["France", "La France"] },
  { cat: "Sport", q: "Combien de joueurs d'une équipe sont sur le terrain en basket ?", a: ["5", "cinq"] },
  { cat: "Sport", q: "Quelle est la couleur du maillot du leader du Tour de France ?", a: ["Jaune"] },
  // moyen
  { cat: "Sport", q: "Quel pays a gagné la Coupe du monde de football en 2022 ?", a: ["Argentine", "L'Argentine"] },
  { cat: "Sport", q: "Quelle ville a accueilli les Jeux olympiques d'été en 2024 ?", a: ["Paris"] },
  { cat: "Sport", q: "Dans quel sport joue-t-on avec un volant ?", a: ["Badminton", "Le badminton"] },
  // difficile
  { cat: "Sport", q: "Quelle est la distance exacte d'un marathon en kilomètres ?", a: ["42,195", "42.195", "42,195 km"], t: 25 },
  { cat: "Sport", q: "Quelle ville a accueilli les Jeux olympiques d'été de 1992 ?", a: ["Barcelone"], t: 25 },
  { cat: "Sport", q: "Quel pays a remporté la première Coupe du monde de football en 1930 ?", a: ["Uruguay", "L'Uruguay"], t: 25 },

  // ===== LITTÉRATURE ET ART =====
  // facile
  { cat: "Littérature & art", q: "Qui a écrit Les Misérables ?", a: ["Victor Hugo", "Hugo"] },
  { cat: "Littérature & art", q: "Qui a peint la Joconde ?", a: ["Léonard de Vinci", "De Vinci", "Vinci", "Leonard de Vinci"] },
  { cat: "Littérature & art", q: "Qui a écrit les romans Harry Potter ?", a: ["J.K. Rowling", "JK Rowling", "Rowling"] },
  // moyen
  { cat: "Littérature & art", q: "Qui a écrit Le Petit Prince ?", a: ["Antoine de Saint-Exupéry", "Saint-Exupéry", "Saint Exupery"] },
  { cat: "Littérature & art", q: "Qui a écrit le roman 1984 ?", a: ["George Orwell", "Orwell"] },
  { cat: "Littérature & art", q: "Qui a écrit L'Étranger ?", a: ["Albert Camus", "Camus"] },
  { cat: "Littérature & art", q: "Quel peintre a réalisé Le Cri ?", a: ["Edvard Munch", "Munch"] },
  // difficile
  { cat: "Littérature & art", q: "Qui a écrit À la recherche du temps perdu ?", a: ["Marcel Proust", "Proust"], t: 25 },
  { cat: "Littérature & art", q: "Quel peintre a réalisé Guernica ?", a: ["Picasso", "Pablo Picasso"], t: 25 },
  { cat: "Littérature & art", q: "Qui a écrit Don Quichotte ?", a: ["Cervantès", "Miguel de Cervantès", "Cervantes"], t: 25 },
  { cat: "Littérature & art", q: "Qui a écrit Crime et Châtiment ?", a: ["Dostoïevski", "Dostoievski", "Fiodor Dostoïevski"], t: 25 },

  // ===== ANIMAUX ET NATURE =====
  { cat: "Animaux & nature", q: "Quel est le plus grand animal du monde ?", a: ["Baleine bleue", "La baleine bleue"] },
  { cat: "Animaux & nature", q: "Quel est l'animal terrestre le plus rapide ?", a: ["Guépard", "Le guépard"] },
  { cat: "Animaux & nature", q: "Combien de pattes a une araignée ?", a: ["8", "huit"] },
  { cat: "Animaux & nature", q: "Quel est le seul mammifère capable de voler ?", a: ["Chauve-souris", "La chauve-souris"] },
  { cat: "Animaux & nature", q: "Quel est le plus grand animal terrestre ?", a: ["Éléphant", "L'éléphant", "Éléphant d'Afrique"] },

  // ===== GASTRONOMIE =====
  { cat: "Gastronomie", q: "Quelle est l'épice la plus chère du monde ?", a: ["Safran", "Le safran"] },
  { cat: "Gastronomie", q: "Quel est l'ingrédient principal du guacamole ?", a: ["Avocat", "L'avocat"] },
  { cat: "Gastronomie", q: "Dans quel pays est né le sushi ?", a: ["Japon", "Le Japon"] },
  { cat: "Gastronomie", q: "Quel fruit sert à fabriquer le vin ?", a: ["Raisin", "Le raisin"] },
  { cat: "Gastronomie", q: "De quel pays vient la pizza ?", a: ["Italie", "L'Italie"] },

  // ===== MYTHOLOGIE =====
  { cat: "Mythologie", q: "Quel dieu grec règne sur les mers ?", a: ["Poséidon", "Poseidon"] },
  { cat: "Mythologie", q: "Comment s'appelle le roi des dieux dans la mythologie romaine ?", a: ["Jupiter"] },
  { cat: "Mythologie", q: "Quel héros grec a accompli douze travaux ?", a: ["Héraclès", "Hercule", "Heracles"] },
  { cat: "Mythologie", q: "Comment s'appelle le chien à trois têtes qui garde les Enfers ?", a: ["Cerbère", "Cerbere"], t: 25 },

  // ===== LANGUE FRANÇAISE =====
  { cat: "Langue française", q: "Quel est le pluriel de « cheval » ?", a: ["Chevaux", "Des chevaux"] },
  { cat: "Langue française", q: "Quel est le féminin d'« empereur » ?", a: ["Impératrice", "Imperatrice"] },
  { cat: "Langue française", q: "Combien de lettres compte l'alphabet français ?", a: ["26", "vingt-six", "vingt six"] },

  // ===== TECHNOLOGIE =====
  { cat: "Technologie", q: "Qui a fondé Microsoft avec Paul Allen ?", a: ["Bill Gates", "Gates"] },
  { cat: "Technologie", q: "Que signifie « WWW » dans une adresse web ?", a: ["World Wide Web"] },
  { cat: "Technologie", q: "Qui est le fondateur de Facebook ?", a: ["Mark Zuckerberg", "Zuckerberg"] },
  { cat: "Technologie", q: "Quelle entreprise a créé l'iPhone ?", a: ["Apple"] },

  // ===== QUESTIONS AJOUTÉES (facile / moyen / difficile) =====

  // ----- GÉOGRAPHIE -----
  // facile
  { cat: "Géographie", q: "Quelle est la capitale de l'Italie ?", a: ["Rome"] },
  { cat: "Géographie", q: "Quelle est la capitale de l'Allemagne ?", a: ["Berlin"] },
  { cat: "Géographie", q: "Quelle est la capitale du Japon ?", a: ["Tokyo"] },
  { cat: "Géographie", q: "Quelle est la capitale du Portugal ?", a: ["Lisbonne"] },
  { cat: "Géographie", q: "Quel est le plus grand océan du monde ?", a: ["Pacifique", "Le Pacifique", "Océan Pacifique", "L'océan Pacifique"] },
  { cat: "Géographie", q: "Sur quel continent se trouve l'Égypte ?", a: ["Afrique", "L'Afrique"] },
  { cat: "Géographie", q: "Quel fleuve traverse Paris ?", a: ["La Seine", "Seine"] },
  // moyen
  { cat: "Géographie", q: "Quelle est la capitale de l'Australie ?", a: ["Canberra"] },
  { cat: "Géographie", q: "Quelle est la capitale de la Suisse ?", a: ["Berne"] },
  { cat: "Géographie", q: "Quelle est la capitale de la Pologne ?", a: ["Varsovie"] },
  { cat: "Géographie", q: "Quelle est la capitale du Pérou ?", a: ["Lima"] },
  { cat: "Géographie", q: "Dans quel pays se trouve la ville de Marrakech ?", a: ["Maroc", "Le Maroc"] },
  { cat: "Géographie", q: "Quelle chaîne de montagnes sépare la France et l'Espagne ?", a: ["Pyrénées", "Les Pyrénées", "Pyrenees"] },
  { cat: "Géographie", q: "Quel est le plus long fleuve d'Afrique ?", a: ["Le Nil", "Nil"] },
  { cat: "Géographie", q: "Quelle est la plus grande île du monde (hors continents) ?", a: ["Groenland", "Le Groenland"] },
  // difficile
  { cat: "Géographie", q: "Quelle est la capitale de la Mongolie ?", a: ["Oulan-Bator", "Oulan Bator", "Ulan Bator", "Ulaanbaatar"], t: 25 },
  { cat: "Géographie", q: "Quelle est la capitale de l'Éthiopie ?", a: ["Addis-Abeba", "Addis Abeba", "Addis-Abéba"], t: 25 },
  { cat: "Géographie", q: "Quelle est la capitale de la Colombie ?", a: ["Bogota", "Bogotá"], t: 25 },
  { cat: "Géographie", q: "Quel est le plus grand lac d'Afrique ?", a: ["Lac Victoria", "Victoria", "Le lac Victoria"], t: 25 },
  { cat: "Géographie", q: "Quel est le plus long fleuve d'Asie ?", a: ["Yangtsé", "Yangtze", "Yangzi Jiang", "Fleuve Bleu", "Yang-Tsé"], t: 25 },
  { cat: "Géographie", q: "Quel détroit sépare l'Asie de l'Amérique du Nord ?", a: ["Détroit de Béring", "Béring", "Bering", "Détroit de Bering"], t: 25 },

  // ----- HISTOIRE -----
  // facile
  { cat: "Histoire", q: "Quel empereur français a été vaincu à Waterloo ?", a: ["Napoléon", "Napoléon Ier", "Napoleon Bonaparte", "Bonaparte", "Napoleon"] },
  { cat: "Histoire", q: "Quelle civilisation a construit les pyramides de Gizeh ?", a: ["Les Égyptiens", "Égyptiens", "Égypte antique", "Egypte", "L'Égypte antique"] },
  { cat: "Histoire", q: "Comment s'appelle le paquebot « insubmersible » qui a coulé en 1912 ?", a: ["Titanic", "Le Titanic"] },
  { cat: "Histoire", q: "Qui était surnommée la Pucelle d'Orléans ?", a: ["Jeanne d'Arc"] },
  { cat: "Histoire", q: "En quelle année l'homme a-t-il marché sur la Lune pour la première fois ?", a: ["1969"] },
  // moyen
  { cat: "Histoire", q: "Quel roi de France a été guillotiné en 1793 ?", a: ["Louis XVI", "Louis 16"] },
  { cat: "Histoire", q: "En quelle année a débuté la Première Guerre mondiale ?", a: ["1914"] },
  { cat: "Histoire", q: "Quel général carthaginois a traversé les Alpes avec des éléphants ?", a: ["Hannibal"] },
  { cat: "Histoire", q: "Quel événement a eu lieu le 14 juillet 1789 ?", a: ["Prise de la Bastille", "La prise de la Bastille", "Bastille"] },
  { cat: "Histoire", q: "Quelle reine d'Angleterre a régné de 1837 à 1901 ?", a: ["Victoria", "La reine Victoria", "Reine Victoria"] },
  { cat: "Histoire", q: "Quel dirigeant allemand a dirigé le régime nazi ?", a: ["Hitler", "Adolf Hitler"] },
  // difficile
  { cat: "Histoire", q: "Quelle bataille de 1805 est considérée comme la plus grande victoire de Napoléon ?", a: ["Austerlitz", "La bataille d'Austerlitz"], t: 25 },
  { cat: "Histoire", q: "Quel pharaon est célèbre pour son tombeau découvert en 1922 ?", a: ["Toutânkhamon", "Toutankhamon", "Tutankhamon", "Toutânkhamon Ier"], t: 25 },
  { cat: "Histoire", q: "En quelle année a été signé le traité de Versailles ?", a: ["1919"], t: 25 },
  { cat: "Histoire", q: "Quel roi de France a signé l'édit de Nantes en 1598 ?", a: ["Henri IV", "Henri 4"], t: 25 },
  { cat: "Histoire", q: "Quel empire a été fondé par Gengis Khan ?", a: ["Empire mongol", "L'empire mongol", "Mongol", "Les Mongols", "Mongols"], t: 25 },
  { cat: "Histoire", q: "Comment appelle-t-on le conflit entre la France et l'Angleterre de 1337 à 1453 ?", a: ["Guerre de Cent Ans", "La guerre de Cent Ans", "Cent Ans", "Guerre de 100 ans", "La guerre de 100 ans"], t: 25 },

  // ----- SCIENCES -----
  // facile
  { cat: "Sciences", q: "Quelle planète est surnommée la planète rouge ?", a: ["Mars"] },
  { cat: "Sciences", q: "Combien de jours compte une année ordinaire ?", a: ["365", "trois cent soixante-cinq"] },
  { cat: "Sciences", q: "Quel gaz les plantes absorbent-elles pour faire la photosynthèse ?", a: ["Dioxyde de carbone", "CO2", "Le dioxyde de carbone", "Gaz carbonique", "Le gaz carbonique"] },
  { cat: "Sciences", q: "À quelle température (en °C) l'eau bout-elle à pression normale ?", a: ["100", "100°C", "100 degrés", "cent"] },
  { cat: "Sciences", q: "Quel astre éclaire la Terre pendant la journée ?", a: ["Soleil", "Le Soleil"] },
  // moyen
  { cat: "Sciences", q: "Quelle est la plus grande planète du système solaire ?", a: ["Jupiter"] },
  { cat: "Sciences", q: "Comment s'appelle la force qui attire les objets vers la Terre ?", a: ["Gravité", "La gravité", "Gravitation", "La gravitation", "Pesanteur", "La pesanteur"] },
  { cat: "Sciences", q: "Quel scientifique a découvert la pénicilline ?", a: ["Alexander Fleming", "Fleming"] },
  { cat: "Sciences", q: "Quel est le symbole chimique de l'or ?", a: ["Au"] },
  { cat: "Sciences", q: "Quel organe pompe le sang dans le corps humain ?", a: ["Cœur", "Coeur", "Le cœur", "Le coeur"] },
  { cat: "Sciences", q: "Comment s'appelle notre galaxie ?", a: ["Voie lactée", "La Voie lactée", "Voie lactee"] },
  // difficile
  { cat: "Sciences", q: "Quel scientifique a formulé la loi de la gravitation universelle ?", a: ["Isaac Newton", "Newton"], t: 25 },
  { cat: "Sciences", q: "Quel élément chimique a pour symbole « Na » ?", a: ["Sodium", "Le sodium"], t: 25 },
  { cat: "Sciences", q: "Quel est le plus petit os du corps humain ?", a: ["Étrier", "L'étrier", "Etrier"], t: 25 },
  { cat: "Sciences", q: "Quel chimiste russe est à l'origine du tableau périodique des éléments ?", a: ["Mendeleïev", "Mendeleiev", "Dmitri Mendeleïev", "Dmitri Mendeleev", "Mendeleev"], t: 25 },
  { cat: "Sciences", q: "Quelle est la planète la plus chaude du système solaire ?", a: ["Vénus", "Venus"], t: 25 },
  { cat: "Sciences", q: "Quel physicien français a découvert la radioactivité en 1896 ?", a: ["Henri Becquerel", "Becquerel"], t: 25 },
  { cat: "Sciences", q: "Combien de dents compte un adulte, dents de sagesse comprises ?", a: ["32", "trente-deux", "trente deux"], t: 25 },

  // ----- CINÉMA & SÉRIES -----
  // facile
  { cat: "Cinéma & séries", q: "Quelle série met en scène Eleven et le « Monde à l'envers » ?", a: ["Stranger Things"] },
  { cat: "Cinéma & séries", q: "Quelle saga met en scène Luke Skywalker et Dark Vador ?", a: ["Star Wars", "La guerre des étoiles"] },
  { cat: "Cinéma & séries", q: "Quel film d'animation Pixar a pour héros un petit robot qui trie les déchets sur Terre ?", a: ["WALL-E", "Wall E", "Walle"] },
  { cat: "Cinéma & séries", q: "Quel acteur joue Iron Man dans les films Marvel ?", a: ["Robert Downey Jr.", "Robert Downey Junior", "Robert Downey Jr", "Downey Jr", "Downey"] },
  { cat: "Cinéma & séries", q: "Dans quel film d'animation retrouve-t-on les jouets Woody et Buzz l'Éclair ?", a: ["Toy Story"] },
  // moyen
  { cat: "Cinéma & séries", q: "Quel réalisateur a fait Les Dents de la mer, E.T. et Jurassic Park ?", a: ["Steven Spielberg", "Spielberg"] },
  { cat: "Cinéma & séries", q: "Quelle actrice joue Katniss Everdeen dans Hunger Games ?", a: ["Jennifer Lawrence", "Lawrence"] },
  { cat: "Cinéma & séries", q: "Dans quelle série suit-on la famille Shelby à Birmingham ?", a: ["Peaky Blinders"] },
  { cat: "Cinéma & séries", q: "Quel acteur joue le Joker dans The Dark Knight (2008) ?", a: ["Heath Ledger", "Ledger"] },
  { cat: "Cinéma & séries", q: "Dans quelle série française Omar Sy joue-t-il le voleur Assane Diop ?", a: ["Lupin", "Arsène Lupin"] },
  { cat: "Cinéma & séries", q: "Quel acteur joue le rôle de Forrest Gump ?", a: ["Tom Hanks", "Hanks"] },
  // difficile
  { cat: "Cinéma & séries", q: "Qui a réalisé Le Parrain ?", a: ["Francis Ford Coppola", "Coppola"], t: 25 },
  { cat: "Cinéma & séries", q: "Qui a réalisé Psychose (1960) ?", a: ["Alfred Hitchcock", "Hitchcock"], t: 25 },
  { cat: "Cinéma & séries", q: "Quel film de 1994 raconte l'histoire d'Andy Dufresne dans la prison de Shawshank ?", a: ["Les Évadés", "Les Evades", "The Shawshank Redemption", "Shawshank Redemption", "Shawshank"], t: 25 },
  { cat: "Cinéma & séries", q: "Quel film de Hayao Miyazaki a remporté l'Oscar du meilleur film d'animation en 2003 ?", a: ["Le Voyage de Chihiro", "Chihiro", "Voyage de Chihiro"], t: 25 },
  { cat: "Cinéma & séries", q: "Dans quelle série suit-on un parrain mafieux du New Jersey nommé Tony ?", a: ["Les Soprano", "The Sopranos", "Soprano", "Sopranos"], t: 25 },
  { cat: "Cinéma & séries", q: "Quel film du Seigneur des anneaux a remporté 11 Oscars en 2004 ?", a: ["Le Retour du roi", "Retour du roi", "The Return of the King", "Return of the King"], t: 25 },

  // ----- MUSIQUE -----
  // facile
  { cat: "Musique", q: "Quel groupe britannique a chanté « Hey Jude » ?", a: ["The Beatles", "Les Beatles", "Beatles"] },
  { cat: "Musique", q: "Quel instrument de musique possède 88 touches ?", a: ["Piano", "Le piano"] },
  { cat: "Musique", q: "Quelle chanteuse est surnommée « la Reine de la pop » ?", a: ["Madonna"] },
  { cat: "Musique", q: "Quel chanteur sud-coréen a fait danser le monde entier avec « Gangnam Style » ?", a: ["Psy", "PSY"] },
  // moyen
  { cat: "Musique", q: "Quel groupe a sorti l'album The Dark Side of the Moon ?", a: ["Pink Floyd"] },
  { cat: "Musique", q: "Quel chanteur belge a écrit « Ne me quitte pas » ?", a: ["Jacques Brel", "Brel"] },
  { cat: "Musique", q: "Quelle chanteuse britannique a sorti l'album 21 ?", a: ["Adele"] },
  { cat: "Musique", q: "Quel duo français de musique électronique est connu pour « Get Lucky » ?", a: ["Daft Punk"] },
  { cat: "Musique", q: "Quel compositeur autrichien a écrit La Flûte enchantée ?", a: ["Mozart", "Wolfgang Amadeus Mozart"] },
  { cat: "Musique", q: "Quel chanteur américain est surnommé « The Boss » ?", a: ["Bruce Springsteen", "Springsteen"] },
  // difficile
  { cat: "Musique", q: "Quel compositeur a écrit Le Boléro ?", a: ["Maurice Ravel", "Ravel"], t: 25 },
  { cat: "Musique", q: "Quel groupe irlandais a pour chanteur Bono ?", a: ["U2"], t: 25 },
  { cat: "Musique", q: "Quel compositeur polonais est célèbre pour ses nocturnes et ses polonaises pour piano ?", a: ["Frédéric Chopin", "Chopin"], t: 25 },
  { cat: "Musique", q: "Quelle chanteuse de jazz était surnommée « Lady Day » ?", a: ["Billie Holiday", "Holiday"], t: 25 },
  { cat: "Musique", q: "Quel groupe de rock a pour chanteur Mick Jagger ?", a: ["The Rolling Stones", "Rolling Stones", "Les Rolling Stones", "Stones"], t: 25 },

  // ----- SPORT -----
  // facile
  { cat: "Sport", q: "Dans quel sport marque-t-on des essais ?", a: ["Rugby", "Le rugby"] },
  { cat: "Sport", q: "Combien de joueurs d'une équipe de football sont sur le terrain ?", a: ["11", "onze"] },
  { cat: "Sport", q: "Quel sport pratique Rafael Nadal ?", a: ["Tennis", "Le tennis"] },
  { cat: "Sport", q: "Dans quel sport frappe-t-on une petite balle avec un club pour l'envoyer dans un trou ?", a: ["Golf", "Le golf"] },
  { cat: "Sport", q: "Combien d'anneaux compte le logo olympique ?", a: ["5", "cinq"] },
  // moyen
  { cat: "Sport", q: "Quel tournoi de tennis se joue sur terre battue à Paris ?", a: ["Roland-Garros", "Roland Garros"] },
  { cat: "Sport", q: "Quel pays a remporté la Coupe du monde de football en 2014 ?", a: ["Allemagne", "L'Allemagne"] },
  { cat: "Sport", q: "Combien de sets faut-il gagner pour remporter un match de tennis masculin en Grand Chelem ?", a: ["3", "trois"] },
  { cat: "Sport", q: "Quel footballeur est surnommé « CR7 » ?", a: ["Cristiano Ronaldo", "Ronaldo"] },
  { cat: "Sport", q: "Quel boxeur américain était surnommé « The Greatest » ?", a: ["Mohamed Ali", "Muhammad Ali", "Mohammed Ali", "Ali", "Cassius Clay"] },
  { cat: "Sport", q: "Quel club de football joue au Camp Nou ?", a: ["FC Barcelone", "Barcelone", "Barça", "Barca", "Le Barça", "FC Barcelona", "Barcelona"] },
  { cat: "Sport", q: "Quel joueur français a marqué un triplé en finale de la Coupe du monde 2022 ?", a: ["Kylian Mbappé", "Mbappé", "Mbappe"] },
  // difficile
  { cat: "Sport", q: "Quel nageur américain détient le record de 23 médailles d'or olympiques ?", a: ["Michael Phelps", "Phelps"], t: 25 },
  { cat: "Sport", q: "Quelle ville a accueilli les Jeux olympiques d'été en 2000 ?", a: ["Sydney"], t: 25 },
  { cat: "Sport", q: "Quel Grand Prix de Formule 1 se déroule dans les rues de Monte-Carlo ?", a: ["Monaco", "Grand Prix de Monaco", "Le Grand Prix de Monaco", "Monte-Carlo", "Monte Carlo"], t: 25 },
  { cat: "Sport", q: "Dans quel pays le judo est-il né ?", a: ["Japon", "Le Japon"], t: 25 },

  // ----- LITTÉRATURE & ART -----
  // facile
  { cat: "Littérature & art", q: "Qui a écrit Le Comte de Monte-Cristo ?", a: ["Alexandre Dumas", "Dumas"] },
  { cat: "Littérature & art", q: "Quel écrivain britannique a créé le détective Sherlock Holmes ?", a: ["Arthur Conan Doyle", "Conan Doyle", "Doyle"] },
  { cat: "Littérature & art", q: "Quel peintre est célèbre pour ses Tournesols ?", a: ["Vincent van Gogh", "Van Gogh", "Vincent Van Gogh", "Gogh"] },
  { cat: "Littérature & art", q: "Dans quel musée parisien est exposée la Joconde ?", a: ["Le Louvre", "Louvre", "Musée du Louvre", "Au Louvre"] },
  { cat: "Littérature & art", q: "Qui a écrit Roméo et Juliette ?", a: ["William Shakespeare", "Shakespeare"] },
  // moyen
  { cat: "Littérature & art", q: "Qui a écrit Madame Bovary ?", a: ["Gustave Flaubert", "Flaubert"] },
  { cat: "Littérature & art", q: "Quel peintre impressionniste a peint la série des Nymphéas ?", a: ["Claude Monet", "Monet"] },
  { cat: "Littérature & art", q: "Quel sculpteur a réalisé Le Penseur ?", a: ["Auguste Rodin", "Rodin"] },
  { cat: "Littérature & art", q: "Qui a écrit Le Seigneur des anneaux ?", a: ["J.R.R. Tolkien", "JRR Tolkien", "Tolkien"] },
  { cat: "Littérature & art", q: "Quel auteur français a écrit Germinal ?", a: ["Émile Zola", "Zola", "Emile Zola"] },
  { cat: "Littérature & art", q: "Quel peintre a réalisé La Liberté guidant le peuple ?", a: ["Eugène Delacroix", "Delacroix", "Eugene Delacroix"] },
  // difficile
  { cat: "Littérature & art", q: "Qui est l'auteur présumé de L'Odyssée ?", a: ["Homère", "Homere"], t: 25 },
  { cat: "Littérature & art", q: "Quel peintre surréaliste est célèbre pour ses montres molles dans La Persistance de la mémoire ?", a: ["Salvador Dalí", "Dalí", "Dali", "Salvador Dali"], t: 25 },
  { cat: "Littérature & art", q: "Qui a écrit Les Fleurs du mal ?", a: ["Charles Baudelaire", "Baudelaire"], t: 25 },
  { cat: "Littérature & art", q: "Qui a écrit Voyage au bout de la nuit ?", a: ["Louis-Ferdinand Céline", "Céline", "Celine", "Louis-Ferdinand Celine"], t: 25 },
  { cat: "Littérature & art", q: "Quel écrivain russe a écrit Guerre et Paix ?", a: ["Léon Tolstoï", "Tolstoï", "Tolstoi", "Leon Tolstoi", "Lev Tolstoï"], t: 25 },

  // ----- ANIMAUX & NATURE -----
  // facile
  { cat: "Animaux & nature", q: "Quel animal est surnommé le roi de la savane ?", a: ["Lion", "Le lion"] },
  { cat: "Animaux & nature", q: "Combien de pattes a un insecte ?", a: ["6", "six"] },
  { cat: "Animaux & nature", q: "Quel insecte fabrique le miel ?", a: ["Abeille", "L'abeille", "Les abeilles", "Abeilles"] },
  { cat: "Animaux & nature", q: "Quel est le plus grand félin du monde ?", a: ["Tigre", "Le tigre"] },
  // moyen
  { cat: "Animaux & nature", q: "Comment appelle-t-on les bébés de la grenouille ?", a: ["Têtards", "Têtard", "Tetard", "Les têtards", "Un têtard"] },
  { cat: "Animaux & nature", q: "Quel oiseau qui ne vole pas vit en Antarctique ?", a: ["Manchot", "Le manchot", "Pingouin", "Le pingouin"] },
  { cat: "Animaux & nature", q: "Quel animal marin a huit bras ?", a: ["Pieuvre", "La pieuvre", "Poulpe", "Le poulpe"] },
  { cat: "Animaux & nature", q: "Quel est le plus grand oiseau du monde ?", a: ["Autruche", "L'autruche"] },
  { cat: "Animaux & nature", q: "Quel animal australien se déplace en bondissant sur ses pattes arrière ?", a: ["Kangourou", "Le kangourou"] },
  // difficile
  { cat: "Animaux & nature", q: "Combien de cœurs possède une pieuvre ?", a: ["3", "trois"], t: 25 },
  { cat: "Animaux & nature", q: "Quel est l'oiseau le plus rapide du monde en piqué ?", a: ["Faucon pèlerin", "Le faucon pèlerin", "Faucon pelerin"], t: 25 },
  { cat: "Animaux & nature", q: "Quel arbre produit des glands ?", a: ["Chêne", "Le chêne", "Chene"], t: 25 },
  { cat: "Animaux & nature", q: "Quel petit animal marin a un mâle qui porte les petits dans une poche ventrale ?", a: ["Hippocampe", "L'hippocampe"], t: 25 },
  { cat: "Animaux & nature", q: "Quel est le plus grand rongeur du monde ?", a: ["Capybara", "Le capybara", "Cabiai", "Le cabiai"], t: 25 },

  // ----- GASTRONOMIE -----
  // facile
  { cat: "Gastronomie", q: "Quel fromage garnit traditionnellement une pizza Margherita ?", a: ["Mozzarella", "La mozzarella"] },
  { cat: "Gastronomie", q: "De quel pays vient le fromage feta ?", a: ["Grèce", "La Grèce"] },
  { cat: "Gastronomie", q: "Quel ingrédient principal sert à fabriquer le pain ?", a: ["Farine", "La farine"] },
  { cat: "Gastronomie", q: "Quel pays est célèbre pour ses moules-frites ?", a: ["Belgique", "La Belgique"] },
  // moyen
  { cat: "Gastronomie", q: "Dans quel pays est née la paella ?", a: ["Espagne", "L'Espagne"] },
  { cat: "Gastronomie", q: "Quel est l'ingrédient principal du houmous ?", a: ["Pois chiche", "Pois chiches", "Les pois chiches", "Pois-chiche"] },
  { cat: "Gastronomie", q: "Quel est le fruit de l'olivier ?", a: ["Olive", "L'olive", "Les olives", "Olives"] },
  { cat: "Gastronomie", q: "Comment s'appelle la soupe froide espagnole à base de tomates ?", a: ["Gaspacho", "Le gaspacho", "Gazpacho"] },
  { cat: "Gastronomie", q: "De quel pays vient le kimchi ?", a: ["Corée", "Corée du Sud", "La Corée", "La Corée du Sud"] },
  // difficile
  { cat: "Gastronomie", q: "Quelle graine est l'ingrédient principal du tahini ?", a: ["Sésame", "Le sésame", "Graines de sésame", "Sesame"], t: 25 },
  { cat: "Gastronomie", q: "De quelle région française vient la bouillabaisse ?", a: ["Provence", "La Provence", "Marseille", "PACA"], t: 25 },
  { cat: "Gastronomie", q: "Quel champignon souterrain, surnommé « diamant noir », est très recherché ?", a: ["Truffe", "La truffe", "Truffe noire"], t: 25 },
  { cat: "Gastronomie", q: "Quel alcool est à la base du mojito ?", a: ["Rhum", "Le rhum"], t: 25 },
  { cat: "Gastronomie", q: "Quelle pâtisserie française est faite de deux coques d'amande garnies de crème ou de ganache ?", a: ["Macaron", "Le macaron", "Macarons"], t: 25 },

  // ----- MYTHOLOGIE -----
  // facile
  { cat: "Mythologie", q: "Comment s'appelle le roi des dieux grecs ?", a: ["Zeus"] },
  { cat: "Mythologie", q: "Quelle déesse grecque est la déesse de la sagesse ?", a: ["Athéna", "Athena"] },
  { cat: "Mythologie", q: "Quel dieu nordique manie le marteau Mjöllnir ?", a: ["Thor"] },
  // moyen
  { cat: "Mythologie", q: "Quel héros grec avait un point faible au talon ?", a: ["Achille"] },
  { cat: "Mythologie", q: "Comment s'appelle le monstre à tête de taureau enfermé dans un labyrinthe ?", a: ["Minotaure", "Le Minotaure"] },
  { cat: "Mythologie", q: "Comment s'appelle la déesse romaine de l'amour ?", a: ["Vénus", "Venus"] },
  { cat: "Mythologie", q: "Quel dieu égyptien à tête de chacal préside à l'embaumement ?", a: ["Anubis"] },
  { cat: "Mythologie", q: "Comment s'appelle le cheval ailé de la mythologie grecque ?", a: ["Pégase", "Pegase"] },
  // difficile
  { cat: "Mythologie", q: "Comment s'appelle le fleuve des Enfers dans la mythologie grecque ?", a: ["Styx", "Le Styx"], t: 25 },
  { cat: "Mythologie", q: "Comment s'appelle le père de Thor dans la mythologie nordique ?", a: ["Odin"], t: 25 },
  { cat: "Mythologie", q: "Quelle femme, dans la mythologie grecque, ouvre une jarre qui libère tous les maux ?", a: ["Pandore"], t: 25 },
  { cat: "Mythologie", q: "Quel titan a volé le feu aux dieux pour le donner aux hommes ?", a: ["Prométhée", "Promethee"], t: 25 },
  { cat: "Mythologie", q: "Comment s'appelle le dieu grec du vin ?", a: ["Dionysos", "Dionysus", "Bacchus"], t: 25 },

  // ----- LANGUE FRANÇAISE -----
  // facile
  { cat: "Langue française", q: "Quel est le contraire de « grand » ?", a: ["Petit", "Petite"] },
  { cat: "Langue française", q: "Quel est le pluriel de « journal » ?", a: ["Journaux", "Des journaux"] },
  { cat: "Langue française", q: "Quel est le féminin de « roi » ?", a: ["Reine", "La reine"] },
  // moyen
  { cat: "Langue française", q: "Comment s'appelle le signe sous le « ç » ?", a: ["Cédille", "La cédille", "Cedille"] },
  { cat: "Langue française", q: "Comment appelle-t-on un mot de sens contraire à un autre ?", a: ["Antonyme", "Un antonyme"] },
  { cat: "Langue française", q: "Quel est le participe passé du verbe « résoudre » ?", a: ["Résolu", "Resolu"] },
  { cat: "Langue française", q: "Quelle figure de style compare deux éléments avec « comme » ?", a: ["Comparaison", "La comparaison"] },
  { cat: "Langue française", q: "Combien de voyelles compte l'alphabet français (y compris le « y ») ?", a: ["6", "six"] },
  // difficile
  { cat: "Langue française", q: "Quel est le pluriel de « œil » ?", a: ["Yeux", "Des yeux"], t: 25 },
  { cat: "Langue française", q: "Comment appelle-t-on l'accent « ^ » ?", a: ["Accent circonflexe", "Circonflexe", "Un accent circonflexe", "L'accent circonflexe"], t: 25 },
  { cat: "Langue française", q: "Quelle institution veille sur la langue française depuis 1635 ?", a: ["Académie française", "L'Académie française", "Academie francaise"], t: 25 },
  { cat: "Langue française", q: "Quelle figure de style consiste à exagérer ?", a: ["Hyperbole", "L'hyperbole"], t: 25 },
  { cat: "Langue française", q: "Comment appelle-t-on un mot qui se lit dans les deux sens, comme « kayak » ?", a: ["Palindrome", "Un palindrome"], t: 25 },

  // ----- TECHNOLOGIE -----
  // facile
  { cat: "Technologie", q: "Comment s'appelle l'assistant vocal d'Apple ?", a: ["Siri"] },
  { cat: "Technologie", q: "Quelle unité de mémoire informatique est composée de 8 bits ?", a: ["Octet", "Un octet", "Byte"] },
  { cat: "Technologie", q: "Quelle entreprise a créé Windows ?", a: ["Microsoft"] },
  // moyen
  { cat: "Technologie", q: "Quel langage de programmation porte le nom d'un serpent ?", a: ["Python"] },
  { cat: "Technologie", q: "Quel système d'exploitation mobile de Google équipe de nombreux smartphones ?", a: ["Android"] },
  { cat: "Technologie", q: "Que veut dire l'acronyme « IA » ?", a: ["Intelligence artificielle", "L'intelligence artificielle"] },
  { cat: "Technologie", q: "Quel informaticien a inventé le World Wide Web ?", a: ["Tim Berners-Lee", "Berners-Lee", "Berners Lee"] },
  { cat: "Technologie", q: "Qui a fondé Amazon ?", a: ["Jeff Bezos", "Bezos"] },
  // difficile
  { cat: "Technologie", q: "Quel système d'exploitation libre a été créé par Linus Torvalds ?", a: ["Linux", "GNU/Linux"], t: 25 },
  { cat: "Technologie", q: "Quel langage sert à structurer les pages web ?", a: ["HTML", "Le HTML"], t: 25 },
  { cat: "Technologie", q: "Quelle société japonaise a créé la console PlayStation ?", a: ["Sony"], t: 25 },

  // ----- JEUX VIDÉO -----
  // facile
  { cat: "Jeux vidéo", q: "Comment s'appelle le plombier moustachu de Nintendo ?", a: ["Mario", "Super Mario"] },
  { cat: "Jeux vidéo", q: "Quel jeu consiste à construire et explorer un monde fait de cubes ?", a: ["Minecraft"] },
  { cat: "Jeux vidéo", q: "Quel Pokémon jaune est la mascotte de la série ?", a: ["Pikachu"] },
  { cat: "Jeux vidéo", q: "Quelle console Nintendo a succédé à la Wii U en 2017 ?", a: ["Switch", "Nintendo Switch", "La Switch"] },
  // moyen
  { cat: "Jeux vidéo", q: "Comment s'appelle le héros de la série The Legend of Zelda ?", a: ["Link"] },
  { cat: "Jeux vidéo", q: "Quel studio a créé le jeu Fortnite ?", a: ["Epic Games", "Epic"] },
  { cat: "Jeux vidéo", q: "Quel hérisson bleu est la mascotte de Sega ?", a: ["Sonic", "Sonic the Hedgehog"] },
  { cat: "Jeux vidéo", q: "Dans quelle série de jeux incarne-t-on le Master Chief ?", a: ["Halo"] },
  // difficile
  { cat: "Jeux vidéo", q: "Quel jeu de Valve met en scène Gordon Freeman à Black Mesa ?", a: ["Half-Life", "Half Life"], t: 25 },
  { cat: "Jeux vidéo", q: "Quelle entreprise japonaise a créé Pac-Man ?", a: ["Namco", "Bandai Namco"], t: 25 },
  { cat: "Jeux vidéo", q: "Comment s'appelle le héros de la série de jeux The Witcher ?", a: ["Geralt", "Geralt de Riv", "Géralt"], t: 25 },
  { cat: "Jeux vidéo", q: "Quel est le premier jeu d'arcade à succès, sorti par Atari en 1972 ?", a: ["Pong"], t: 25 },
];

const repliquesTexte = [
  { cat: "Réplique de film", q: "« Je suis ton père. » De quel film ?", a: ["L'Empire contre-attaque", "Star Wars 5", "Star Wars"] },
  { cat: "Réplique de film", q: "« Houston, nous avons un problème. » De quel film ?", a: ["Apollo 13"] },
  { cat: "Réplique de film", q: "« Les cons, ça ose tout. C'est même à ça qu'on les reconnaît. » De quel film ?", a: ["Les Tontons flingueurs", "Tontons flingueurs"] },
  { cat: "Réplique de film", q: "« C'est pas faux. » Dans quelle série ?", a: ["Kaamelott"] },
];

/* ==================================================================
   BLIND TEST — titre et artiste déjà remplis, il ne manque que l'ID YouTube.
   Les joueurs gagnent le point en écrivant le titre OU l'artiste.
   ================================================================== */
const blindTest = [
  // --- Rap français ---
  blind("Rap FR", "Tchikita", "Jul", "qmtWgkxMlRw", 45, 60),
  blind("Rap FR", "Le monde ou rien", "PNL", "umF1kfVujhM", 45, 60),
  blind("Rap FR", "Luna", "Moha la squale", "qJZy8zy0Uy0", 45, 60),
  blind("Rap FR", "Au coeur du G", "Nekfeu", "PotEu-AboQ", 45, 60),
  blind("Rap FR", "Basique", "Orelsan", "2bjk26RwjyU", 45, 60),
  blind("Rap FR", "Trop beau", "Lomepal", "Bkm03KcnKHE", 45, 60),
  blind("Rap FR", "Médicament", "Niska", "AhO3INtwFwA", 45, 60),
  blind("Rap FR", "Tshirt croco", "Naps", "uTJjd5MhXaE", 45, 60),
  blind("Rap FR", "Sur la lune", "Bigflo & Oli", "wv7yHnwQMPc", 45, 60),
  blind("Rap FR", "Parfum cartier", "Jul", "Pl1d5YSEg2w", 45, 60),

  // --- Rap US ---
  blind("Rap US", "HUMBLE.", "Kendrick Lamar", "tvTRZJ-4EyI", 45, 60),
  blind("Rap US", "Started from the bottom", "Drake", "RubBzkZzpUA", 45, 60),
  blind("Rap US", "SICKO MODE", "Travis Scott", "6ONRf7h3Mdk", 45, 60),
  blind("Rap US", "Better now", "Post Malone", "UYwF-jdcVjY", 45, 60),
  blind("Rap US", "WAP", "Cardi B", "hsm4poTWjMs", 45, 60),
  blind("Rap US", "Panini", "Lil Nas X", "bXcSLI58-h8", 45, 60),
  blind("Rap US", "The Box", "Roddy Ricch", "UNZqm3dxd2w", 45, 60),
  blind("Rap US", "Bad and Boujee", "Migos", "S-sJp1FfG7Q", 45, 60),
  blind("Rap US", "Lucid Dreams", "Juice WRLD", "mzB1VGEGcSU", 45, 60),
  blind("Rap US", "Superman", "Eminem", "lPlePBCS6Ic", 45, 60),

  // --- Chanson française ---
  blind("Chanson française", "La Vie en rose", "Édith Piaf", "-0KvBnIvTFs", 45, 60),
  blind("Chanson française", "Ne me quitte pas", "Jacques Brel", "oR_SZR_tmxM", 45, 60),
  blind("Chanson française", "La Bohème", "Charles Aznavour", "fVfnEyLOkrM", 45, 60),
  blind("Chanson française", "Les Champs-Élysées", "Joe Dassin", "1JhYYUWOBBs", 45, 60),
  blind("Chanson française", "Alexandrie Alexandra", "Claude François", "ZRaOzXS1slI", 45, 60),
  blind("Chanson française", "Les lacs du Connemara", "Michel Sardou", "bpEmjxobvbY", 45, 60),
  blind("Chanson française", "Je l'aime à mourir", "Francis Cabrel", "MzvlalfN0Es", 45, 60),
  blind("Chanson française", "Quand la musique est bonne", "Jean-Jacques Goldman", "boDeijWuOY", 45, 60),
  blind("Chanson française", "Mistral gagnant", "Renaud", "_YqzuE-5RE8", 45, 60),
  blind("Chanson française", "L'Aventurier", "Indochine", "M7X6oYg6iro", 45, 60),
  blind("Chanson française", "Désenchantée", "Mylène Farmer", "lzGmpqN9zZc", 45, 60),
  blind("Chanson française", "Paroles, paroles", "Dalida", "LYAvhujK4nA", 45, 60),
  blind("Chanson française", "Foule sentimentale", "Alain Souchon", "5IRPgzPZQl8", 45, 60),
  blind("Chanson française", "Que je t'aime", "Johnny Hallyday", "V_o05vQEpQE", 45, 60),
  blind("Chanson française", "L'enfer", "Stromae", "DO8NSL5Wyeg", 45, 60),
  blind("Chanson française", "Dernière danse", "Indila", "K5KAc5CoCuk", 45, 60),
  blind("Chanson française", "Je veux", "Zaz", "0TFNGRYMz1U", 45, 60),
  blind("Chanson française", "Flou", "Angèle", "D6Wi3SmmnAE", 45, 60),
  blind("Chanson française", "Tombé sous le charme", "Christophe Maé", "yRGiYUEFFww", 45, 60),
  blind("Chanson française", "Avenir", "Louane", "niyGWxVE-e4", 45, 60),

  // --- International ---
  blind("International", "Smooth Criminal", "Michael Jackson", "h_D3VFfhvs4", 45, 60),
  blind("International", "Bohemian Rhapsody", "Queen", "fJ9rUzIMcZQ", 45, 60),
  blind("International", "Dancing Queen", "ABBA", "xFrGuyw1V8s", 45, 60),
  blind("International", "Smells Like Teen Spirit", "Nirvana", "hTWKbfoikeg", 45, 60),
  blind("International", "I Wanna Dance with Somebody", "Whitney Houston", "eH3giaIzONA", 45, 60),
  blind("International", "Baby One More Time", "Britney Spears", "C-u5WLJ9Yk4", 45, 60),
  blind("International", "Complicated", "Avril Lavigne", "5NPBIwQyPWE", 45, 60),
  blind("International", "Single Ladies", "Beyoncé", "4m1EFMoRFvY", 45, 60),
  blind("International", "Umbrella", "Rihanna", "CvBfHwUxHIk", 45, 60),
  blind("International", "Rolling in the Deep", "Adele", "rYEDA3JcQqw", 45, 60),
  blind("International", "Photograph", "Ed Sheeran", "nSDgHBxUbVQ", 45, 60),
  blind("International", "Blinding Lights", "The Weeknd", "4NRXx6U8ABQ", 45, 60),
  blind("International", "Don't Start Now", "Dua Lipa", "oygrmJFKYZY", 45, 60),
  blind("International", "bad guy", "Billie Eilish", "DyDfgMOUjCI", 45, 60),
  blind("International", "As It Was", "Harry Styles", "H5v3kku4y6Q", 45, 60),
  blind("International", "Come get it bae", "Pharrell Williams", "UfGMj10wOzg", 45, 60),
  blind("International", "Risk it all", "Bruno Mars", "lY5V4hSLWY8", 45, 60),
  blind("International", "Get Lucky", "Daft Punk", "5NV6Rdv1a3I", 45, 60),
  blind("International", "Wonderwall", "Oasis", "6hzrDeceEKc", 45, 60),
  blind("International", "Livin' on a Prayer", "Bon Jovi", "lDK9QqIzhwk", 45, 60),
];

/* ==================================================================
   RÉPLIQUES DE FILM EN VIDÉO — le titre est déjà là, ajoute l'extrait.
   Le 5e paramètre (facultatif) = autres réponses acceptées.
   Exemple : replique("Les Tontons flingueurs", "ID", 12, 20, ["Tontons flingueurs"]),
   ================================================================== */
const repliquesVideo = [
  replique("Les Visiteurs", "Mk4GJaE13gw", 50, 0),
  replique("OSS 117", "_SjPOYW3sZQ", 0, 0, ["OSS 117 Le Caire nid d'espions", "OSS 117 Rio ne répond plus"]),
  replique("La Cité de la peur", "jtniiEIo4A4", 18, 40),
  replique("Astérix et Obélix : Mission Cléopâtre", "CwhHyd-g8_0", 15, 0, ["Mission Cléopâtre", "Astérix et Obélix"]),
  replique("Un indien dans la ville", "1hJ1mxOBWZA", 40, 0),
  replique("La boum", "FWom0JPXZUE", 32, 0),
  replique("La guerre des boutons", "HEms7Jt4Uos", 0, 0),
  replique("Taxi driver", "VduL8gl-4Ag", 0, 0),
  replique("Les bronzés font du ski", "syJCMxz15KU", 40, 0),
  replique("La classe américaine", "oE76tYhHcWM", 18, 0),
  replique("Il était une fois dans l'ouest", "BxVNb52dkMI", 287, 317),
  replique("Reservoir dogs", "XwWmRiS3G0Q", 0, 0),
  replique("Le silence des agneaux", "bT4WJ_DJx50", 95, 0),
  replique("300", "jIux_1zk4m0", 30, 0),
];

/* ==================================================================
   « À QUI APPARTIENT CETTE VOIX ? » — le nom est déjà là, ajoute l'extrait.
   Le 5e paramètre (facultatif) = autres façons d'écrire le nom.
   Exemple : voix("Omar Sy", "ID", 5, 12, ["Omar"]),
   ================================================================== */
const voixVideo = [
  voix("Omar Sy", "kvnAWEZ03Qw", 72, 92),
  voix("Jean Dujardin", "ZjSKLBXMobk", 5, 25),
  voix("Gad Elmaleh", "aZUa8GRDXqE", 90, 110),
  voix("Mastu", "zYIp6uoriyY", 102, 122),
  voix("Florence Foresti", "CyNf8vooup0", 0, 20),
  voix("Raphaël Quenard", "jNhz0N1T8AU", 0, 20, ["Raphael Quenard"]),
  voix("Dany Boon", "8dhrZdkleWE", 30, 50),
  voix("Zola", "BbfrAxoggX4", 10, 30),
  voix("Alain Delon", "VzrdQ45YGmo", 54, 74),
  voix("Angèle", "cNkoBhNjLYE", 123, 143, ["Angele"]),
  voix("Gérard Depardieu", "m60drwHXavo", 27, 47),
  voix("Samir Nasri", "judRJvmNssM", 450, 470, ["Nasri"]),
  voix("Jean-Claude Van Damme", "WUBRjhGJhPo", 0, 20, ["Van Damme", "JCVD"]),
  voix("Freddy Gladieux", "mAkKzkb9_nA", 272, 292),
  voix("Timothée Chalamet", "3N23ffGtxL0&t=22s", 112, 132),
  voix("Vanessa Paradis", "EsSrTH-dDEU", 55, 75),
  voix("Jérémy Ferrari", "KTrH6ijwk1Q", 50, 70, ["Jeremy Ferrari"]),
  voix("PLK", "bhH51CWBmec", 98, 118),
  voix("Vincent Cassel", "9m-yeN2ovF0", 125, 145),
  voix("Leïla Bekhti", "jxeTI2a3fVs", 370, 390, ["Leila Bekhti"]),
];

/* ==================================================================
   QUELLE EST CETTE LANGUE ? — une phrase écrite dans une autre langue,
   il faut trouver la langue. Les réponses acceptent « allemand »,
   « l'allemand », « le allemand »... automatiquement.

   langue("phrase", "Langue", "traduction affichée à la révélation", ["autres réponses"])
   ================================================================== */
const langue = (phrase, nom, trad, alt = []) => ({
  cat: "Quelle est cette langue ?",
  q: "Dans quelle langue est cette phrase ? « " + phrase + " »",
  a: [nom + " (« " + trad + " »)", nom, "L'" + nom, "Le " + nom, "La " + nom, ...alt],
  t: 20,
});

const langues = [
  // Langues connues, mais des phrases qu'on ne peut pas deviner en français.
  // --- Allemand ---
  langue("Ich habe die Nase voll", "Allemand", "J'en ai marre (littéralement : j'ai le nez plein)", ["Deutsch"]),
  langue("Ich verstehe nur Bahnhof", "Allemand", "Je n'y comprends rien (littéralement : je ne comprends que « gare »)", ["Deutsch"]),
  langue("Das ist mir Wurst", "Allemand", "Je m'en fiche (littéralement : c'est saucisse pour moi)", ["Deutsch"]),
  // --- Espagnol ---
  langue("Estoy hasta las narices", "Espagnol", "J'en ai marre (littéralement : jusqu'au nez)", ["Espanol"]),
  langue("Todavía no he desayunado", "Espagnol", "Je n'ai pas encore pris mon petit-déjeuner", ["Espanol"]),
  langue("No hay mal que por bien no venga", "Espagnol", "À quelque chose malheur est bon", ["Espanol"]),
  // --- Italien ---
  langue("Ho una fame da lupi", "Italien", "J'ai une faim de loup"),
  langue("Piove sul bagnato", "Italien", "Il pleut sur le mouillé (un malheur n'arrive jamais seul)"),
  langue("Non vedo l'ora di partire", "Italien", "J'ai hâte de partir"),
  // --- Portugais ---
  langue("Hoje choveu o dia todo", "Portugais", "Aujourd'hui il a plu toute la journée"),
  langue("Não tenho tempo nenhum", "Portugais", "Je n'ai aucun temps (pas une minute)"),
  // --- Néerlandais ---
  langue("Het regent pijpenstelen", "Néerlandais", "Il pleut des tuyaux de pipe (il pleut des cordes)", ["Hollandais", "Flamand"]),
  langue("Ik heb zin in een kopje koffie", "Néerlandais", "J'ai envie d'une tasse de café", ["Hollandais", "Flamand"]),
  // --- Russe ---
  langue("Утро вечера мудренее", "Russe", "Le matin est plus sage que le soir (la nuit porte conseil)"),
  langue("Я не понимаю, что ты говоришь", "Russe", "Je ne comprends pas ce que tu dis"),
  // --- Japonais ---
  langue("猫の手も借りたい", "Japonais", "Je voudrais même emprunter la patte d'un chat (je suis débordé)"),
  langue("今日はとても暑いですね", "Japonais", "Il fait très chaud aujourd'hui, n'est-ce pas ?"),
  // --- Chinois ---
  langue("我今天很累，想早点睡觉", "Chinois", "Je suis fatigué aujourd'hui, je veux dormir tôt", ["Mandarin", "Chinois mandarin"]),
  langue("马马虎虎", "Chinois", "Comme ci, comme ça (littéralement : cheval cheval tigre tigre)", ["Mandarin", "Chinois mandarin"]),
  // --- Arabe ---
  langue("الصبر مفتاح الفرج", "Arabe", "La patience est la clé du soulagement"),
  langue("أنا جائع جدا", "Arabe", "J'ai très faim"),
  // --- Coréen ---
  langue("오늘 날씨가 정말 좋네요", "Coréen", "Il fait vraiment beau aujourd'hui"),
  langue("배가 너무 고파요", "Coréen", "J'ai trop faim"),
  // --- Langues nordiques ---
  langue("Var är närmaste apotek?", "Suédois", "Où est la pharmacie la plus proche ?"),
  langue("Jeg har ondt i hovedet", "Danois", "J'ai mal à la tête"),
  langue("Minä en ymmärrä mitään", "Finnois", "Je ne comprends rien"),
  // --- Europe de l'Est ---
  langue("Gdzie jest najbliższa apteka?", "Polonais", "Où est la pharmacie la plus proche ?"),
  langue("Nemám čas", "Tchèque", "Je n'ai pas le temps"),
  langue("Nem értem, mit mondasz", "Hongrois", "Je ne comprends pas ce que tu dis"),
  // --- Grec, turc, hébreu ---
  langue("Πεινάω πολύ", "Grec", "J'ai très faim"),
  langue("Δεν καταλαβαίνω τι λες", "Grec", "Je ne comprends pas ce que tu dis"),
  langue("Bugün hava çok güzel", "Turc", "Il fait très beau aujourd'hui"),
  langue("אני לא מבין מה אתה אומר", "Hébreu", "Je ne comprends pas ce que tu dis"),
  // --- Asie du Sud et du Sud-Est ---
  langue("मुझे भूख लगी है", "Hindi", "J'ai faim"),
  langue("ฉันหิวมาก", "Thaï", "J'ai très faim", ["Thai", "Thailandais", "Thaïlandais"]),
  langue("Saya tidak mengerti", "Indonésien", "Je ne comprends pas", ["Indonesien", "Bahasa indonesia"]),
  langue("Tôi đói quá", "Vietnamien", "J'ai tellement faim"),
  // --- Afrique ---
  langue("Nina njaa", "Swahili", "J'ai faim", ["Kiswahili"]),
];

/* ==================================================================
   TOP CLASSEMENT — « Quelles sont les destinations les plus choisies ? »
   Chaque joueur donne UNE réponse. Plus sa réponse est haut dans le
   classement, plus elle rapporte :  1er = 1000, 2e = 800, 3e = 600,
   4e = 400, 5e = 200 points. Hors classement = 0.

   top5("Question ?", [ réponse n°1, réponse n°2, ... ], "source")
   Chaque réponse est un nom, ou une liste de façons de l'écrire :
   ["Royaume-Uni", "Angleterre", "UK"]  (le 1er nom est celui qui s'affiche).
   Tu peux mettre de 2 à 5 réponses, de la plus citée à la moins citée.
   Un joueur qui écrit plusieurs réponses d'un coup n'a aucun point.
   ================================================================== */
const top5 = (q, reponses, source = "", t = 40) => ({
  cat: "Top classement", q, top: reponses.map((r) => [].concat(r)), source, t,
});

const tops = [
  top5("Dans quels pays étrangers les Français voyagent-ils le plus ?", [
    ["Espagne"],
    ["Italie"],
    ["Royaume-Uni", "Angleterre", "Grande-Bretagne", "UK", "Londres"],
    ["États-Unis", "Etats Unis", "USA", "US", "Amérique"],
    ["Maroc"],
  ], "AirAdvisor, nombre de passagers aériens français en 2024"),

  top5("Quels sont les pays les plus visités au monde par les touristes ?", [
    ["France"],
    ["Espagne"],
    ["États-Unis", "Etats Unis", "USA", "US", "Amérique"],
    ["Turquie"],
    ["Italie"],
  ], "ONU Tourisme, arrivées de touristes internationaux en 2024"),

  top5("Quels sont les 3 pays d'Afrique les plus visités par les touristes ?", [
    ["Maroc"],
    ["Égypte", "Egypte"],
    ["Tunisie"],
  ], "Seasia Stats, arrivées internationales en 2025"),

  // ===== NOUVEAUX TOPS (début) =====
  top5("Quels sont les 5 prénoms de garçons les plus donnés en France en 2025 ?", [
    ["Gabriel"],
    ["Noah"],
    ["Léo", "Leo"],
    ["Raphaël", "Raphael"],
    ["Louis"],
  ], "Insee, fichier des prénoms 2025"),

  top5("Quels sont les 5 prénoms de filles les plus donnés en France en 2025 ?", [
    ["Louise"],
    ["Jade"],
    ["Ambre"],
    ["Alma"],
    ["Alba"],
  ], "Insee, fichier des prénoms 2025"),

  top5("Quels sont les 3 animaux de compagnie les plus nombreux en France ?", [
    ["Poissons", "Poisson", "Poisson rouge", "Aquarium"],
    ["Chats", "Chat"],
    ["Chiens", "Chien"],
  ], "Baromètre Facco-Odoxa 2025-2026 (29 M de poissons, 16,6 M de chats, 9,6 M de chiens)"),

  top5("Quelles sont les 3 voitures neuves les plus vendues en France en 2025 ?", [
    ["Renault Clio", "Clio"],
    ["Peugeot 208", "208"],
    ["Dacia Sandero", "Sandero"],
  ], "Immatriculations 2025 en France (NGC-Data / PFA)"),

  top5("Quelles sont les 4 langues les plus parlées au monde, en comptant tous les locuteurs (natifs ou non) ?", [
    ["Anglais", "English"],
    ["Mandarin", "Chinois", "Chinois mandarin"],
    ["Hindi"],
    ["Espagnol", "Espanol"],
  ], "Ethnologue 2026, nombre total de locuteurs"),

  top5("Quels sont les 5 pays les plus peuplés du monde en 2026 ?", [
    ["Inde"],
    ["Chine"],
    ["États-Unis", "Etats Unis", "USA", "US", "Amérique"],
    ["Indonésie", "Indonesie"],
    ["Pakistan"],
  ], "ONU, projections de population 2026"),

  // Attention : l'ordre des deux premiers peut changer, ils sont séparés de quelques millions de dollars.
  top5("Quels sont les 5 plus gros succès du box-office mondial de tous les temps ?", [
    ["Avengers: Endgame", "Endgame", "Avengers"],
    ["Avatar"],
    ["Spider-Man: Brand New Day", "Brand New Day", "Spider-Man"],
    ["Avatar: La Voie de l'eau", "Avatar La Voie de l'eau", "Avatar 2", "La Voie de l'eau", "The Way of Water", "Avatar The Way of Water"],
    ["Titanic"],
  ], "Classement du box-office mondial, octobre 2026 (peut évoluer)"),
  // ===== NOUVEAUX TOPS (fin) =====

  // Ajoute les tiennes ici, par exemple :
  // top5("Quel est le sport le plus pratiqué en France ?", ["Marche", "Natation", "Vélo", "Course à pied", "Football"], "ma source"),
];

/* ==================================================================
   REMETS DANS L'ORDRE : albums, films, séries, événements
   Le joueur voit les éléments mélangés et les range avec les flèches ▲ ▼.
   Écris les éléments DANS LE BON ORDRE, TOUJOURS du plus ancien au plus récent
   (c'est ce que le jeu demande aux joueurs ; il les mélange tout seul) :

   ordre("Catégorie", "Énoncé de la question", [
     ["Élément 1", "détail affiché à la révélation (souvent l'année)"],
     ["Élément 2", "détail"],
     ...
   ], 45)

   De 3 à 6 éléments. Évite deux éléments de la même année (ordre ambigu).
   Points : chaque élément bien placé = 100 points. Tout juste = comme une
   bonne réponse (500 à 1000 selon la vitesse) et la série compte. Le dernier
   chiffre est le temps en secondes (45 par défaut).
   ================================================================== */
// Le 5e argument (facultatif) change le sens du classement, par ex. ["Le plus petit", "Le plus grand"].
// Par défaut : du plus ancien au plus récent.
const ordre = (cat, q, items, t = 45, dir = ["Le plus ancien", "Le plus récent"]) => ({
  cat: "Dans l'ordre · " + cat, q, t, dir,
  order: items.map((i) => { const [label, detail = ""] = [].concat(i); return [label, detail]; }),
});

const ordres = [
  // ===== ALBUMS =====
  ordre("Albums", "Remets ces albums de Michael Jackson dans l'ordre de sortie.", [
    ["Off the Wall", "1979"], ["Thriller", "1982"], ["Bad", "1987"], ["Dangerous", "1991"], ["Invincible", "2001"],
  ]),
  ordre("Albums", "Remets ces albums de Daft Punk dans l'ordre de sortie.", [
    ["Homework", "1997"], ["Discovery", "2001"], ["Human After All", "2005"], ["Random Access Memories", "2013"],
  ]),
  ordre("Albums", "Remets ces albums des Beatles dans l'ordre de sortie.", [
    ["Please Please Me", "1963"], ["Revolver", "1966"], ["Sgt. Pepper's Lonely Hearts Club Band", "1967"], ["Abbey Road", "1969"], ["Let It Be", "1970"],
  ]),
  ordre("Albums", "Remets ces albums d'Adele dans l'ordre de sortie.", [
    ["19", "2008"], ["21", "2011"], ["25", "2015"], ["30", "2021"],
  ]),
  ordre("Albums", "Remets ces albums des Pink Floyd dans l'ordre de sortie.", [
    ["The Piper at the Gates of Dawn", "1967"], ["The Dark Side of the Moon", "1973"], ["Wish You Were Here", "1975"], ["Animals", "1977"], ["The Wall", "1979"],
  ]),
  ordre("Albums", "Remets ces albums de Taylor Swift dans l'ordre de sortie.", [
    ["Fearless", "2008"], ["1989", "2014"], ["Lover", "2019"], ["Midnights", "2022"], ["The Tortured Poets Department", "2024"],
  ]),
  ordre("Albums", "Remets ces albums de Stromae dans l'ordre de sortie.", [
    ["Cheese", "2010"], ["Racine carrée", "2013"], ["Multitude", "2022"],
  ]),

  // ===== FILMS ET SÉRIES =====
  ordre("Films & séries", "Remets ces films Star Wars dans l'ordre de SORTIE en salle (pas dans l'ordre de l'histoire).", [
    ["Un nouvel espoir", "1977"], ["L'Empire contre-attaque", "1980"], ["Le Retour du Jedi", "1983"], ["La Menace fantôme", "1999"], ["La Revanche des Sith", "2005"],
  ]),
  ordre("Films & séries", "Remets ces films Harry Potter dans l'ordre de sortie.", [
    ["À l'école des sorciers", "2001"], ["Le Prisonnier d'Azkaban", "2004"], ["La Coupe de feu", "2005"], ["L'Ordre du Phénix", "2007"], ["Les Reliques de la Mort, 2e partie", "2011"],
  ]),
  ordre("Films & séries", "Remets ces films d'animation Disney dans l'ordre de sortie.", [
    ["Blanche-Neige et les Sept Nains", "1937"], ["La Belle et la Bête", "1991"], ["Le Roi Lion", "1994"], ["La Reine des neiges", "2013"], ["Encanto", "2021"],
  ]),
  ordre("Films & séries", "Remets ces films Pixar dans l'ordre de sortie.", [
    ["Toy Story", "1995"], ["Le Monde de Nemo", "2003"], ["Ratatouille", "2007"], ["Là-haut", "2009"], ["Vice-versa", "2015"],
  ]),
  ordre("Films & séries", "Remets ces séries dans l'ordre de leur première diffusion.", [
    ["Friends", "1994"], ["Lost", "2004"], ["Breaking Bad", "2008"], ["Game of Thrones", "2011"], ["Stranger Things", "2016"],
  ]),
  ordre("Films & séries", "Remets ces films de Christopher Nolan dans l'ordre de sortie.", [
    ["Memento", "2000"], ["Batman Begins", "2005"], ["Inception", "2010"], ["Interstellar", "2014"], ["Oppenheimer", "2023"],
  ]),
  ordre("Films & séries", "Remets ces films français dans l'ordre de sortie.", [
    ["La Haine", "1995"], ["Le Fabuleux Destin d'Amélie Poulain", "2001"], ["Bienvenue chez les Ch'tis", "2008"], ["Intouchables", "2011"], ["Qu'est-ce qu'on a fait au Bon Dieu ?", "2014"],
  ]),
  ordre("Films & séries", "Remets ces films dans l'ordre de sortie.", [
    ["Jurassic Park", "1993"], ["Titanic", "1997"], ["Matrix", "1999"], ["Gladiator", "2000"], ["Le Seigneur des anneaux : La Communauté de l'anneau", "2001"],
  ]),

  // ===== ÉVÉNEMENTS =====
  ordre("Événements", "Remets ces événements dans l'ordre chronologique.", [
    ["Prise de la Bastille", "1789"], ["Bataille de Waterloo", "1815"], ["Début de la Première Guerre mondiale", "1914"], ["Fin de la Seconde Guerre mondiale", "1945"], ["Chute du mur de Berlin", "1989"],
  ]),
  ordre("Événements", "Remets ces événements de la conquête spatiale dans l'ordre chronologique.", [
    ["Lancement de Spoutnik 1", "1957"], ["Premier vol humain dans l'espace (Gagarine)", "1961"], ["Premiers pas sur la Lune", "1969"], ["Lancement du télescope Hubble", "1990"], ["Atterrissage du rover Curiosity sur Mars", "2012"],
  ]),
  ordre("Événements", "Remets ces lancements dans l'ordre chronologique.", [
    ["Création de Facebook", "2004"], ["Lancement de YouTube", "2005"], ["Sortie du premier iPhone", "2007"], ["Lancement d'Instagram", "2010"], ["Lancement de ChatGPT", "2022"],
  ]),
  ordre("Événements", "Remets ces événements sportifs dans l'ordre chronologique.", [
    ["Coupe du monde en France : victoire des Bleus", "1998"], ["Euro : victoire de la France (but en or de Trezeguet)", "2000"], ["Coupe du monde : le coup de boule de Zidane en finale", "2006"], ["Coupe du monde au Qatar : victoire de l'Argentine", "2022"], ["Jeux olympiques d'été à Paris", "2024"],
  ]),
  ordre("Événements", "Remets ces événements du XXe siècle dans l'ordre chronologique.", [
    ["Naufrage du Titanic", "1912"], ["Krach de Wall Street", "1929"], ["Débarquement en Normandie", "1944"], ["Mai 68", "1968"], ["Catastrophe de Tchernobyl", "1986"],
  ]),
  ordre("Événements", "Remets ces événements de l'Histoire ancienne et médiévale dans l'ordre chronologique.", [
    ["Mort de Jules César", "44 av. J.-C."], ["Chute de l'Empire romain d'Occident", "476"], ["Couronnement de Charlemagne", "800"], ["Prise de Constantinople par les Ottomans", "1453"], ["Découverte de l'Amérique par Christophe Colomb", "1492"],
  ]),
  ordre("Événements", "Remets ces avancées scientifiques dans l'ordre chronologique.", [
    ["Imprimerie de Gutenberg", "vers 1450"], ["Théorie de la relativité restreinte d'Einstein", "1905"], ["Découverte de la pénicilline", "1928"], ["Découverte de la structure de l'ADN", "1953"], ["Naissance de la brebis Dolly, premier mammifère cloné", "1996"],
  ]),
  ordre("Événements", "Remets ces événements français dans l'ordre chronologique.", [
    ["Naissance de la Ve République", "1958"], ["Abolition de la peine de mort", "1981"], ["Ouverture du tunnel sous la Manche", "1994"], ["Passage à l'euro (pièces et billets)", "2002"], ["Incendie de Notre-Dame de Paris", "2019"],
  ]),

  // ===== CLASSEMENTS (pas seulement des dates : tailles, distances, poids...) =====
  ordre("Sciences", "Range ces planètes de la plus proche à la plus lointaine du Soleil.", [
    ["Mercure", "58 M km"], ["Mars", "228 M km"], ["Jupiter", "778 M km"], ["Saturne", "1 434 M km"], ["Neptune", "4 495 M km"],
  ], 45, ["La plus proche du Soleil", "La plus lointaine"]),
  ordre("Sciences", "Range ces éléments chimiques selon leur numéro atomique.", [
    ["Hydrogène", "n° 1"], ["Hélium", "n° 2"], ["Carbone", "n° 6"], ["Fer", "n° 26"], ["Or", "n° 79"],
  ], 45, ["Le plus petit numéro", "Le plus grand numéro"]),
  ordre("Animaux", "Range ces animaux du plus léger au plus lourd (adulte).", [
    ["Chat", "≈ 4 kg"], ["Lion", "≈ 190 kg"], ["Girafe", "≈ 1 200 kg"], ["Éléphant d'Afrique", "≈ 6 000 kg"], ["Baleine bleue", "≈ 150 000 kg"],
  ], 45, ["Le plus léger", "Le plus lourd"]),
  ordre("Animaux", "Range ces animaux de la gestation la plus courte à la plus longue.", [
    ["Souris", "≈ 20 jours"], ["Chat", "≈ 2 mois"], ["Humain", "9 mois"], ["Girafe", "≈ 15 mois"], ["Éléphant", "≈ 22 mois"],
  ], 45, ["La plus courte", "La plus longue"]),
  ordre("Géographie", "Range ces sommets du plus bas au plus haut.", [
    ["Puy de Dôme", "1 465 m"], ["Mont Blanc", "4 806 m"], ["Kilimandjaro", "5 895 m"], ["Aconcagua", "6 961 m"], ["Everest", "8 849 m"],
  ], 45, ["Le plus bas", "Le plus haut"]),
  ordre("Géographie", "Range ces fleuves du plus court au plus long.", [
    ["Seine", "777 km"], ["Loire", "1 006 km"], ["Rhin", "1 233 km"], ["Danube", "2 850 km"], ["Nil", "6 650 km"],
  ], 45, ["Le plus court", "Le plus long"]),
  ordre("Géographie", "Range ces pays du plus grand au plus petit (superficie).", [
    ["Russie", "17,1 M km²"], ["Canada", "10 M km²"], ["Brésil", "8,5 M km²"], ["Australie", "7,7 M km²"], ["Inde", "3,3 M km²"],
  ], 45, ["Le plus grand", "Le plus petit"]),
  ordre("Géographie", "Range ces océans du plus grand au plus petit.", [
    ["Pacifique", "≈ 165 M km²"], ["Atlantique", "≈ 106 M km²"], ["Indien", "≈ 70 M km²"], ["Austral", "≈ 20 M km²"], ["Arctique", "≈ 14 M km²"],
  ], 45, ["Le plus grand", "Le plus petit"]),
  ordre("Géographie", "Range ces villes françaises de la plus peuplée à la moins peuplée.", [
    ["Paris", "≈ 2,1 M"], ["Marseille", "≈ 870 000"], ["Lyon", "≈ 520 000"], ["Bordeaux", "≈ 260 000"], ["Rennes", "≈ 225 000"],
  ], 45, ["La plus peuplée", "La moins peuplée"]),
  ordre("Géographie", "Range ces monuments du plus bas au plus haut.", [
    ["Arc de Triomphe", "50 m"], ["Statue de la Liberté", "93 m"], ["Tour Montparnasse", "210 m"], ["Tour Eiffel", "330 m"], ["Burj Khalifa", "828 m"],
  ], 45, ["Le plus bas", "Le plus haut"]),
  ordre("Insolite", "Range ces piments du moins fort au plus fort (échelle de Scoville).", [
    ["Poivron", "0"], ["Jalapeño", "≈ 5 000"], ["Piment de Cayenne", "≈ 40 000"], ["Habanero", "≈ 300 000"], ["Carolina Reaper", "≈ 1,6 million"],
  ], 45, ["Le moins fort", "Le plus fort"]),

  // ===== AUTRES THÈMES (naissances, sorties, éditions...) =====
  ordre("Histoire", "Remets ces grandes périodes de l'Histoire dans l'ordre.", [
    ["Préhistoire", "avant l'écriture"], ["Antiquité", "jusqu'en 476"], ["Moyen Âge", "476 – 1492"], ["Temps modernes", "1492 – 1789"], ["Époque contemporaine", "depuis 1789"],
  ], 45, ["La plus ancienne", "La plus récente"]),
  ordre("Histoire", "Range ces personnages historiques du plus ancien au plus récent (date de naissance).", [
    ["Jules César", "100 av. J.-C."], ["Charlemagne", "742"], ["Léonard de Vinci", "1452"], ["Napoléon", "1769"], ["Marie Curie", "1867"],
  ]),
  ordre("Art", "Range ces artistes du plus ancien au plus récent (date de naissance).", [
    ["Michel-Ange", "1475"], ["Rembrandt", "1606"], ["Claude Monet", "1840"], ["Pablo Picasso", "1881"], ["Andy Warhol", "1928"],
  ]),
  ordre("Histoire", "Remets ces inventions dans l'ordre.", [
    ["Imprimerie de Gutenberg", "vers 1450"], ["Téléphone", "1876"], ["Premier vol des frères Wright", "1903"], ["Apple I", "1976"], ["World Wide Web", "1989"],
  ]),
  ordre("Littérature", "Remets ces romans dans l'ordre de parution.", [
    ["Les Trois Mousquetaires", "1844"], ["Les Misérables", "1862"], ["Le Petit Prince", "1943"], ["Harry Potter à l'école des sorciers", "1997"], ["Hunger Games", "2008"],
  ]),
  ordre("Sport", "Remets ces villes organisatrices des Jeux olympiques d'été dans l'ordre.", [
    ["Atlanta", "1996"], ["Sydney", "2000"], ["Athènes", "2004"], ["Pékin", "2008"], ["Londres", "2012"],
  ]),
  ordre("Sport", "Remets ces pays organisateurs de la Coupe du monde de football dans l'ordre.", [
    ["Italie", "1990"], ["États-Unis", "1994"], ["France", "1998"], ["Corée du Sud et Japon", "2002"], ["Allemagne", "2006"],
  ]),
  ordre("Jeux vidéo", "Remets ces consoles dans l'ordre de sortie.", [
    ["Atari 2600", "1977"], ["Game Boy", "1989"], ["PlayStation", "1994"], ["Wii", "2006"], ["Nintendo Switch", "2017"],
  ]),
  ordre("Jeux vidéo", "Remets ces jeux dans l'ordre de sortie.", [
    ["Pac-Man", "1980"], ["Super Mario Bros.", "1985"], ["Sonic the Hedgehog", "1991"], ["Les Sims", "2000"], ["Minecraft", "2011"],
  ]),
  ordre("Musique", "Remets ces tubes dans l'ordre de sortie.", [
    ["Bohemian Rhapsody", "1975"], ["Billie Jean", "1983"], ["Smells Like Teen Spirit", "1991"], ["Rolling in the Deep", "2010"], ["Blinding Lights", "2019"],
  ]),
  ordre("Musique", "Remets ces chansons françaises dans l'ordre de sortie.", [
    ["La Vie en rose", "1947"], ["Ne me quitte pas", "1959"], ["Alors on danse", "2009"], ["Papaoutai", "2013"],
  ]),
];

/* ==================================================================
   PLUS OU MOINS : deux propositions, une seule bonne. Voir la fabrique plusmoins en haut.
   ================================================================== */
const plusmoinsListe = [
  // --- Géographie ---
  plusmoins("Géographie", "Quel pays compte le plus d'habitants ?", ["France", 68], ["Allemagne", 84], "millions d'habitants"),
  plusmoins("Géographie", "Quel pays compte le plus d'habitants ?", ["Italie", 59], ["Espagne", 48], "millions d'habitants"),
  plusmoins("Géographie", "Quel pays compte le plus d'habitants ?", ["Canada", 40], ["Australie", 26], "millions d'habitants"),
  plusmoins("Géographie", "Quel pays est le plus grand ?", ["Algérie", 2381741], ["Mexique", 1964375], "km²"),
  plusmoins("Géographie", "Quel pays est le plus grand ?", ["Australie", 7692024], ["Inde", 3287263], "km²"),
  plusmoins("Géographie", "Quel pays est le plus grand ?", ["Italie", 301340], ["Royaume-Uni", 243610], "km²"),
  plusmoins("Géographie", "Quelle île est la plus grande ?", ["Corse", 8680], ["Sardaigne", 24090], "km²"),
  plusmoins("Géographie", "Quel fleuve est le plus long ?", ["Loire", 1006], ["Seine", 777], "km"),
  plusmoins("Géographie", "Quel fleuve est le plus long ?", ["Danube", 2850], ["Rhin", 1233], "km"),
  plusmoins("Géographie", "Quel fleuve est le plus long ?", ["Volga", 3530], ["Danube", 2850], "km"),
  plusmoins("Géographie", "Quelle montagne est la plus haute ?", ["Mont Blanc", 4806], ["Cervin", 4478], "m"),
  plusmoins("Géographie", "Quelle montagne est la plus haute ?", ["Everest", 8849], ["K2", 8611], "m"),
  plusmoins("Géographie", "Quelle montagne est la plus haute ?", ["Aconcagua", 6961], ["Denali", 6190], "m"),
  // --- Sciences et animaux ---
  plusmoins("Sciences", "Quelle planète est la plus loin du Soleil ?", ["Uranus", 2871], ["Neptune", 4495], "millions de km"),
  plusmoins("Sciences", "Quelle planète est la plus loin du Soleil ?", ["Jupiter", 778], ["Saturne", 1434], "millions de km"),
  plusmoins("Sciences", "Qui a le plus d'os ?", ["Un adulte", 206], ["Un nouveau-né", 300], "os (environ)"),
  plusmoins("Animaux", "Quel animal court le plus vite ?", ["Guépard", 110], ["Lièvre", 70], "km/h"),
  plusmoins("Animaux", "Quel animal porte ses petits le plus longtemps ?", ["Girafe", 15], ["Éléphant", 22], "mois"),
  // --- Sport ---
  plusmoins("Sport", "Quelle équipe compte le plus de joueurs sur le terrain ?", ["Volley-ball", 6], ["Basket-ball", 5], "joueurs"),
  plusmoins("Sport", "Quelle équipe compte le plus de joueurs sur le terrain ?", ["Rugby à XV", 15], ["Football", 11], "joueurs"),
  plusmoins("Sport", "Qui a remporté le plus de Ballons d'or ?", ["Lionel Messi", 8], ["Cristiano Ronaldo", 5], "Ballons d'or"),
  plusmoins("Sport", "Qui a remporté le plus de médailles d'or olympiques ?", ["Usain Bolt", 8], ["Michael Phelps", 23], "médailles d'or"),
  // --- Culture ---
  plusmoins("Cinéma", "Quel film a remporté le plus d'Oscars ?", ["Le Parrain", 3], ["Titanic", 11], "Oscars"),
  plusmoins("Cinéma", "Quel film est sorti en premier ?", ["Titanic", 1997], ["Star Wars", 1977], "", true),
  plusmoins("Cinéma", "Quel film est sorti en premier ?", ["Le Roi Lion", 1994], ["La Reine des neiges", 2013], "", true),
  plusmoins("Cinéma", "Quel film est sorti en premier ?", ["Hunger Games", 2012], ["Harry Potter à l'école des sorciers", 2001], "", true),
  plusmoins("Musique", "Quel instrument a le plus de cordes ?", ["Violon", 4], ["Guitare", 6], "cordes"),
  plusmoins("Musique", "Quel album est sorti en premier ?", ["Random Access Memories", 2013], ["Thriller", 1982], "", true),
  plusmoins("Technologie", "Qui est apparu en premier ?", ["Instagram", 2010], ["YouTube", 2005], "", true),
  plusmoins("Jeux vidéo", "Quel jeu est sorti en premier ?", ["Minecraft", 2011], ["Super Mario Bros.", 1985], "", true),
  plusmoins("Jeux vidéo", "Quel jeu est sorti en premier ?", ["Fortnite", 2017], ["Pokémon (premiers jeux)", 1996], "", true),
  // --- Histoire et gastronomie ---
  plusmoins("Histoire", "Quel monarque a régné le plus longtemps ?", ["Élisabeth II", 70], ["Louis XIV", 72], "ans de règne"),
  plusmoins("Histoire", "Qui est né en premier ?", ["Napoléon", 1769], ["Mozart", 1756], "", true),
  plusmoins("Histoire", "Qui est né en premier ?", ["Albert Einstein", 1879], ["Marie Curie", 1867], "", true),
  plusmoins("Histoire", "Quel monument a été construit en premier ?", ["Empire State Building", 1931], ["Tour Eiffel", 1889], "", true),
  plusmoins("Gastronomie", "Quel aliment est le plus calorique ?", ["Pomme", 52], ["Banane", 89], "kcal / 100 g"),
  plusmoins("Gastronomie", "Quel aliment est le plus calorique ?", ["Avocat", 160], ["Banane", 89], "kcal / 100 g"),
];

/* ==================================================================
   IMAGES QUI SE DÉVOILENT : une ligne par image (voir la fabrique devoile en haut).
   Les photos vont dans le dossier public/images/
   ================================================================== */
const devoiles = [
  devoile("Qui est cette personne ?", ["Francois Civil", "François Civil"], "images/FrancoisCivil.jpg"),
  devoile("Qui est cette personne ?", ["Ben Affleck"], "images/BenAffleck"),
  devoile("Qui est cette personne ?", ["Elizabeth Olsen"], "images/ElizabethOlsen.webp"),
  devoile("Qui est cette personne ?", ["Jessica Alba"], "images/JessicaAlba.webp"),
  devoile("Qui est cette personne ?", ["Liam Neeson"], "images/LiamNeeson.jpg"),
  devoile("Qui est cette personne ?", ["Nicole Kidman"], "images/NicoleKidman.jpg"),
  devoile("Qui est cette personne ?", ["Orlando Bloom"], "images/OrlandoBloom.jpg"),
  devoile("Qui est cette personne ?", ["Willem Dafoe"], "images/WillemDafoe.jpg"),
  devoile("Quelle est cette affiche de film ?", ["Avengers Doomsday"], "images/avengersdoomsday.jpg"),
  devoile("Quelle est cette affiche de film ?", ["Gladiator"], "images/gladiator.jpg"),
  devoile("Quelle est cette affiche de film ?", ["Je suis une légende", "Je suis une legende"], "images/Jesuisunelegende.jpg"),
  devoile("Quelle est cette affiche de film ?", ["La belle et la bête", "La belle et la bete"], "images/Labelleetlabete.webp"),
  devoile("Quelle est cette affiche de film ?", ["La haut", "La-haut", "Là-haut", "Là haut"], "images/lahaut.jpg"),
  devoile("Quelle est cette affiche de film ?", ["Tenet"], "images/Tenet.jpg"),
  devoile("Quelle est cette affiche de film ?", ["Dune"], "images/dune.jpg"),
  devoile("Quelle est cette affiche de film ?", ["Drive"], "images/drive.jpg"),
  devoile("Quelle est cette affiche de série ?", ["Black Mirror"], "images/Blackmirror.jpg"),
  devoile("Quelle est cette affiche de série ?", ["Dark"], "images/Dark.jpg"),
  devoile("Quelle est cette affiche de série ?", ["Dexter"], "images/Dexter.jpg"),
  devoile("Quelle est cette affiche de série ?", ["From"], "images/From.jpg"),
  devoile("Quelle est cette affiche de série ?", ["House of the dragon"], "images/Houseofthedragon.jpg"),
  devoile("Quelle est cette affiche de série ?", ["La casa de papel"], "images/Lacasadepapel.jpg"),
  devoile("Quelle est cette affiche de série ?", ["Power"], "images/Power.jpg"),
  devoile("Quelle est cette affiche de série ?", ["The 100"], "images/The100.jpg"),
  devoile("Quelle est cette affiche de série ?", ["The walking dead"], "images/Thewalkingdead.jpg"),

];

/* ==================================================================
   TES PROPRES CATÉGORIES : copie ce modèle autant de fois que tu veux.
   ================================================================== */
const autres = [
  // { cat: "Ma catégorie", media: true, q: "Ma question ?", yt: "ID", start: 0, end: 10, a: ["réponse"], t: 30 },
  // { cat: "Ma catégorie", q: "Question sans vidéo ?", a: ["réponse"] },
];

module.exports = [
  ...culture, ...repliquesTexte,
  ...blindTest, ...repliquesVideo, ...voixVideo, ...langues, ...tops, ...ordres, ...plusmoinsListe, ...devoiles, ...autres,
];
