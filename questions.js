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
];

const repliquesTexte = [
  { cat: "Réplique de film", q: "« Je suis ton père. » De quel film ?", a: ["L'Empire contre-attaque", "Star Wars 5", "Star Wars"] },
  { cat: "Réplique de film", q: "« Houston, nous avons un problème. » De quel film ?", a: ["Apollo 13"] },
  { cat: "Réplique de film", q: "« Les cons, ça ose tout. C'est même à ça qu'on les reconnaît. » De quel film ?", a: ["Les Tontons flingueurs", "Tontons flingueurs"] },
  { cat: "Réplique de film", q: "« C'est pas faux. » Dans quelle série ?", a: ["Kaamelott"] },
];

const rebus = [
  { cat: "Rébus", q: "🚪 + 🍂", a: ["portefeuille", "porte feuille"], t: 30 },
  { cat: "Rébus", q: "🐶 + 🦷", a: ["chiendent", "chien dent"], t: 30 },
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
  blind("Chanson française", "La Vie en rose", "Édith Piaf", "0KvBnIvTFs", 45, 60),
  blind("Chanson française", "Ne me quitte pas", "Jacques Brel", "oR_SZR_tmxM", 45, 60),
  blind("Chanson française", "La Bohème", "Charles Aznavour", "fVfnEyLOkrM", 45, 60),
  blind("Chanson française", "Les Champs-Élysées", "Joe Dassin", "1JhYYUWOBBs", 45, 60),
  blind("Chanson française", "Alexandrie Alexandra", "Claude François", "ZRaOzXS1slI", 45, 60),
  blind("Chanson française", "Les lacs du Connemara", "Michel Sardou", "bpEmjxobvbY", 45, 60),
  blind("Chanson française", "Je l'aime à mourir", "Francis Cabrel", "MzvlalfN0Es", 45, 60),
  blind("Chanson française", "Quand la musique est bonne", "Jean-Jacques Goldman", "boDeijWuOY", 45, 60),
  blind("Chanson française", "Mistral gagnant", "Renaud", "YqzuE-5RE8", 45, 60),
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
  replique("Les Visiteurs", "Mk4GJaE13gw", 50, 55),
  replique("OSS 117", "_SjPOYW3sZQ", 0, 0, ["OSS 117 Le Caire nid d'espions", "OSS 117 Rio ne répond plus"]),
  replique("La Cité de la peur", "jtniiEIo4A4", 18, 32),
  replique("Astérix et Obélix : Mission Cléopâtre", "", 0, 10, ["Mission Cléopâtre"]),
  replique("Le Dîner de cons", "UYYwaFy05-U", 94, 120),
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
const ordre = (cat, q, items, t = 45) => ({
  cat: "Dans l'ordre · " + cat, q, t,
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
  ordre("Albums", "Remets ces albums de Queen dans l'ordre de sortie.", [
    ["Queen", "1973"], ["A Night at the Opera", "1975"], ["News of the World", "1977"], ["The Game", "1980"], ["Innuendo", "1991"],
  ]),
  ordre("Albums", "Remets ces albums des Pink Floyd dans l'ordre de sortie.", [
    ["The Piper at the Gates of Dawn", "1967"], ["The Dark Side of the Moon", "1973"], ["Wish You Were Here", "1975"], ["Animals", "1977"], ["The Wall", "1979"],
  ]),
  ordre("Albums", "Remets ces albums de Taylor Swift dans l'ordre de sortie.", [
    ["Fearless", "2008"], ["1989", "2014"], ["Lover", "2019"], ["Midnights", "2022"], ["The Tortured Poets Department", "2024"],
  ]),
  ordre("Albums", "Remets ces albums de Coldplay dans l'ordre de sortie.", [
    ["Parachutes", "2000"], ["A Rush of Blood to the Head", "2002"], ["X&Y", "2005"], ["Viva la Vida", "2008"], ["Mylo Xyloto", "2011"],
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
  ordre("Films & séries", "Remets ces séries dans l'ordre de leur première diffusion.", [
    ["Les Simpson", "1989"], ["Prison Break", "2005"], ["The Walking Dead", "2010"], ["Peaky Blinders", "2013"], ["Squid Game", "2021"],
  ]),
  ordre("Films & séries", "Remets ces films de Christopher Nolan dans l'ordre de sortie.", [
    ["Memento", "2000"], ["Batman Begins", "2005"], ["Inception", "2010"], ["Interstellar", "2014"], ["Oppenheimer", "2023"],
  ]),
  ordre("Films & séries", "Remets ces films de Quentin Tarantino dans l'ordre de sortie.", [
    ["Reservoir Dogs", "1992"], ["Pulp Fiction", "1994"], ["Kill Bill : Volume 1", "2003"], ["Inglourious Basterds", "2009"], ["Django Unchained", "2012"],
  ]),
  ordre("Films & séries", "Remets ces films Marvel dans l'ordre de sortie.", [
    ["Iron Man", "2008"], ["Avengers", "2012"], ["Black Panther", "2018"], ["Avengers : Endgame", "2019"], ["Spider-Man : No Way Home", "2021"],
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
];

/* ==================================================================
   TES PROPRES CATÉGORIES : copie ce modèle autant de fois que tu veux.
   ================================================================== */
const autres = [
  // { cat: "Ma catégorie", media: true, q: "Ma question ?", yt: "ID", start: 0, end: 10, a: ["réponse"], t: 30 },
  // { cat: "Ma catégorie", q: "Question sans vidéo ?", a: ["réponse"] },
];

module.exports = [
  ...culture, ...repliquesTexte, ...rebus,
  ...blindTest, ...repliquesVideo, ...voixVideo, ...langues, ...tops, ...ordres, ...autres,
];
