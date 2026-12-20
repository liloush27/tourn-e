// Types : "qcm" (choices + a = index de la bonne réponse) ou "texte" (a = liste de réponses acceptées).
// cat : libellé affiché au-dessus de la question. t = durée en secondes (20 par défaut).
// Blind test : renseigne yt avec l'ID d'une vidéo YouTube (la partie après "v=" dans l'URL),
// et start = seconde de départ. Les blind tests avec yt vide sont ignorés.

module.exports = [
  // --- Culture générale ---
  { cat: "Culture générale", type: "qcm", q: "Quelle est la capitale de l'Australie ?", choices: ["Sydney", "Canberra", "Melbourne", "Perth"], a: 1 },
  { cat: "Culture générale", type: "qcm", q: "Quel est le plus grand océan du monde ?", choices: ["Atlantique", "Indien", "Pacifique", "Arctique"], a: 2 },
  { cat: "Culture générale", type: "qcm", q: "Qui a peint « La Nuit étoilée » ?", choices: ["Monet", "Van Gogh", "Picasso", "Cézanne"], a: 1 },
  { cat: "Culture générale", type: "qcm", q: "Combien y a-t-il de joueurs sur le terrain dans une équipe de football ?", choices: ["9", "10", "11", "12"], a: 2 },
  { cat: "Culture générale", type: "texte", q: "Quel est le symbole chimique de l'or ?", a: ["Au"] },

  // --- Répliques de film ---
  { cat: "Réplique de film", type: "qcm", q: "« Je suis ton père. »", choices: ["Star Wars : L'Empire contre-attaque", "Matrix", "Le Seigneur des anneaux", "Retour vers le futur"], a: 0 },
  { cat: "Réplique de film", type: "qcm", q: "« Houston, nous avons un problème. »", choices: ["Gravity", "Apollo 13", "Interstellar", "Armageddon"], a: 1 },
  { cat: "Réplique de film", type: "texte", q: "« Les cons, ça ose tout. C'est même à ça qu'on les reconnaît. » De quel film ?", a: ["Les Tontons flingueurs", "Tontons flingueurs"] },
  { cat: "Réplique de film", type: "texte", q: "« C'est pas faux. » Dans quelle série ?", a: ["Kaamelott"] },

  // --- Rébus ---
  { cat: "Rébus", type: "texte", q: "🚪 + 🍂", a: ["portefeuille", "porte feuille", "porte-feuille"], t: 30 },
  { cat: "Rébus", type: "texte", q: "🐶 + 🦷", a: ["chiendent", "chien dent"], t: 30 },

  // --- Blind test (à compléter avec tes propres morceaux) ---
  { cat: "Blind test", type: "texte", q: "Quel est ce titre ?", yt: "", start: 0, a: ["titre ici"], t: 30 },
];
