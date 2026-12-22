// Blind test avec des extraits Deezer (30 secondes).
// Colle ici les liens de tes playlists PUBLIQUES (ou juste leur numéro), entre guillemets.
// Exemple : "https://www.deezer.com/fr/playlist/123456789",
const PLAYLISTS = [
  "https://www.deezer.com/fr/playlist/12430383083",
  "https://www.deezer.com/fr/playlist/12430383923",
  "https://www.deezer.com/fr/playlist/12991679663",
  "https://www.deezer.com/fr/playlist/7559091362",
  "https://www.deezer.com/fr/playlist/63456291",
];
const PAR_PLAYLIST = 25; // morceaux tirés au hasard dans chaque playlist (100 premiers titres)

async function deezer(chemin) {
  const res = await fetch("https://api.deezer.com/" + chemin, { signal: AbortSignal.timeout(8000) });
  const data = await res.json();
  if (!res.ok || data.error) throw new Error((data.error && data.error.message) || "HTTP " + res.status);
  return data;
}
const idDe = (lien) => (String(lien).trim().match(/(?:playlist\/|^)(\d+)/) || [])[1];
const melange = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// « Titre (Remastered) - Radio Edit » devient « Titre »
const nettoie = (t) => t.replace(/\s*[([].*?[)\]]/g, "").replace(/\s+-\s+.*$/, "").replace(/\s+(feat|ft)\.? .*$/i, "").trim() || t;
const lisible = (s) => /[a-z0-9]/i.test(s.normalize("NFD"));

async function charger() {
  const morceaux = new Map();
  for (const lien of PLAYLISTS.filter((l) => l.trim())) {
    const id = idDe(lien);
    if (!id) { console.log("Blind test : lien non reconnu : " + lien); continue; }
    try {
      const { data } = await deezer(`playlist/${id}/tracks?limit=100`);
      const ok = data.filter((t) => t.preview && !morceaux.has(t.id) && lisible(nettoie(t.title_short || t.title)) && lisible(t.artist.name));
      melange(ok).slice(0, PAR_PLAYLIST).forEach((t) => morceaux.set(t.id, t));
    } catch (e) {
      console.log(`Blind test : playlist ${id} non chargée (${e.message})`);
    }
  }
  return [...morceaux.values()].map((t) => {
    const titre = nettoie(t.title_short || t.title), artiste = t.artist.name;
    return { cat: "Blind test · Deezer", q: "Écris le titre ET l'artiste", deezerId: t.id, t: 20, all: [[titre], [artiste]], a: [artiste + " – " + titre] };
  });
}

// L'adresse d'un extrait expire : on la redemande au moment de jouer.
const extrait = async (id) => (await deezer("track/" + id)).preview;

module.exports = { charger, extrait };
