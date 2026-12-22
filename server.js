const path = require("path");
const crypto = require("crypto");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const ALL_QUESTIONS = require("./questions");
const blindtest = require("./blindtest");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(path.join(__dirname, "public")));

const ROUNDS = 10; // nombre de questions par défaut (l'hôte peut le changer dans le salon)
// Une question marquée media:true n'est jouée que si tu as renseigné son yt (ID YouTube).
// Une question blur:true (image qui se dévoile) n'est jouée que si son image est renseignée.
const USABLE = ALL_QUESTIONS.filter((q) => (!q.media || q.yt) && (!q.blur || q.img));
const rooms = {};

// Adresse de l'extrait de la question en cours (ne révèle ni le titre ni l'artiste)
app.get("/extrait/:code/:idx", async (req, res) => {
  const r = rooms[req.params.code];
  const q = r && String(r.i) === req.params.idx && r.qs[r.i];
  if (!q || !q.deezerId) return res.sendStatus(404);
  try {
    const url = await blindtest.extrait(q.deezerId);
    if (!url) return res.sendStatus(404);
    res.set("Cache-Control", "no-store").redirect(url);
  } catch (e) {
    console.log("Blind test : extrait indisponible (" + e.message + ")");
    res.sendStatus(502);
  }
});

// ----- Catégories : « Blind test · Rap FR » et « Blind test · Rap US » comptent comme un seul groupe « Blind test » -----
const groupOf = (q) => q.cat.split(" · ")[0];
const GROUPS = [...new Set(USABLE.map(groupOf))].map((name) => ({ name, count: USABLE.filter((q) => groupOf(q) === name).length }));
const poolOf = (r) => (r.sel ? USABLE.filter((q) => r.sel.includes(groupOf(q))) : USABLE); // r.sel = null : toutes les catégories

// ----- Reconnexion : délais de grâce (en millisecondes) -----
const HOST_GRACE = 15 * 1000;       // un hôte déconnecté garde son rôle ce temps-là
const LOBBY_GRACE = 60 * 1000;      // dans le salon d'attente, un joueur absent est retiré après ce délai
const EMPTY_GRACE = 10 * 60 * 1000; // un salon sans personne de connecté est supprimé après ce délai

// ----- Séries de bonnes réponses : 2 d'affilée = +50, 3 = +100, 4 = +150, 5 et plus = +200 -----
const streakBonus = (n) => Math.min(Math.max(n - 1, 0), 4) * 50;

// ----- « Remets dans l'ordre » : chaque élément bien placé rapporte 100 points ; tout juste = 500 à 1000 points -----
const ORDER_POINTS = 100;

// ----- Blind test : [points de base, bonus de rapidité maximum] -----
const BLIND_POINTS = { artiste: [200, 100], titre: [400, 200], deux: [900, 600] };

// ----- « Plus ou moins » : une chance sur deux de deviner, donc des points plus bas (300 à 600) -----
const PM_BASE = 300;
const DEFAULT_DIR = ["Le plus ancien", "Le plus récent"];
// Les deux propositions sont affichées dans un ordre tiré au hasard à chaque question (r.flip)
const pmSides = (r, q) => (r.flip ? [q.pm[1], q.pm[0]] : q.pm);
const pmGood = (r, q) => (r.flip ? 1 - q.pmAns : q.pmAns);

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// Vrai si le texte tapé (n) contient m, avec une faute de frappe tolérée pour les mots longs.
function has(n, m) {
  if (!m) return false;
  if (n.includes(m)) return true;
  if (m.length < 6) return false;
  for (let L = m.length - 1; L <= m.length + 1; L++)
    for (let i = 0; i + L <= n.length; i++) if (lev(n.slice(i, i + L), m) <= 1) return true;
  return false;
}
function isCorrect(q, v) {
  const n = norm(v || "");
  if (!n) return false;
  // Question à plusieurs éléments obligatoires (blind test : titre ET artiste)
  if (q.all) return q.all.every((groupe) => groupe.some((x) => has(n, norm(x))));
  if (!q.a) return false;
  return q.a.some((x) => { const m = norm(x); return n === m || (m.length >= 6 && lev(n, m) <= 1); });
}
// ----- Jeu « Top classement » : plus la réponse est populaire, plus elle rapporte -----
const TOP_POINTS = [1000, 800, 600, 400, 200]; // points du 1er, 2e, 3e, 4e, 5e
function topRank(q, v) {
  const n = norm(v || "");
  if (!n) return -1;
  // 1) On cherche chaque réponse du classement dans le texte tapé, et où elle se trouve.
  const spans = q.top.map((groupe) => {
    const s = [];
    groupe.forEach((x) => {
      const m = norm(x);
      if (!m) return;
      if (m.length <= 3) { if (n === m) s.push([0, n.length]); return; } // « US », « UK » : mot exact seulement
      let i = n.indexOf(m);
      while (i !== -1) { s.push([i, i + m.length]); i = n.indexOf(m, i + 1); }
    });
    return s;
  });
  if (spans.some((s) => s.length)) {
    // Une réponse contenue dans une plus longue d'un autre rang est ignorée
    // (ex. « Avatar » dans « Avatar 2 »). Si plusieurs réponses distinctes restent : refusé.
    const dedans = (a, b) => b[0] <= a[0] && a[1] <= b[1] && b[1] - b[0] > a[1] - a[0];
    const gardees = [];
    spans.forEach((s, i) => {
      if (s.some((a) => !spans.some((t, j) => j !== i && t.some((b) => dedans(a, b))))) gardees.push(i);
    });
    return gardees.length === 1 ? gardees[0] : -1;
  }
  // 2) Aucune réponse exacte : on tolère une faute de frappe sur les mots longs.
  const flou = [];
  q.top.forEach((groupe, i) => { if (groupe.some((x) => { const m = norm(x); return m.length > 5 && has(n, m); })) flou.push(i); });
  return flou.length === 1 ? flou[0] : -1;
}
const answerText = (q) => (q.order ? q.order.map((o) => o[0]).join(" → ") : q.top ? q.top[0][0] : q.a[0]);

// ----- Jeu « Remets dans l'ordre » -----
// Le joueur renvoie les positions (dans la liste mélangée affichée) rangées dans l'ordre qu'il propose.
// On compte les éléments qui sont exactement à leur place ; tous bien placés = ordre parfait.
function orderResult(r, q, v) {
  const n = q.order.length;
  if (!Array.isArray(v) || v.length !== n || new Set(v).size !== n || v.some((k) => !(k >= 0 && k < n))) return null;
  const orig = v.map((k) => r.shuf[k]); // rang réel de chaque élément proposé
  const exact = orig.filter((rang, i) => rang === i).length;
  return { orig, exact, total: n };
}
function orderText(r, q, v) {
  const res = orderResult(r, q, v);
  return res ? res.orig.map((i) => q.order[i][0]).join(" → ") : "Réponse invalide";
}

function makeCode() {
  let c;
  do { c = Math.random().toString(36).slice(2, 6).toUpperCase(); } while (rooms[c]);
  return c;
}

// ----- Joueurs connectés / hôte / salons vides -----
const online = (r) => Object.values(r.players).filter((p) => p.connected);
const everyoneAnswered = (r) => { const o = online(r); return o.length > 0 && o.every((p) => p.answered); };
function pickHost(r) {
  const e = Object.entries(r.players).find(([, p]) => p.connected);
  if (e) r.hostId = e[0];
}
function closeRoom(r) {
  clearTimeout(r.timer);
  clearTimeout(r.emptyTimer);
  Object.values(r.players).forEach((p) => { clearTimeout(p.hostTimer); clearTimeout(p.dropTimer); });
  delete rooms[r.code];
}
// Renvoie true si le salon a été fermé.
function checkEmpty(r) {
  clearTimeout(r.emptyTimer);
  if (!Object.keys(r.players).length) { closeRoom(r); return true; }
  if (!online(r).length) r.emptyTimer = setTimeout(() => closeRoom(r), EMPTY_GRACE);
  return false;
}

function view(r) {
  const q = r.qs[r.i];
  return {
    code: r.code, state: r.state, hostId: r.hostId, idx: r.i + 1, total: r.qs.length, max: poolOf(r).length, cats: r.state === "lobby" ? GROUPS : null, sel: r.sel,
    players: Object.entries(r.players).map(([id, p]) => ({
      id, name: p.name, score: p.score, answered: p.answered, gain: p.gain,
      connected: p.connected, streak: p.streak, best: p.best,
      ...(r.state === "reveal" ? { ans: p.answered ? (q && q.order ? orderText(r, q, p.value) : q && q.pm ? ((pmSides(r, q)[+p.value] || {}).name || "") : String(p.value)) : "", ok: !!p.perfect, rank: p.rank || 0, bonus: p.bonus || 0, note: p.note || "" } : {}),
    })),
    q: q && r.state !== "lobby" && r.state !== "end"
      ? { cat: q.cat, q: q.deezerId ? "Titre et/ou artiste ? Les deux rapportent bien plus !" : q.q, img: q.img, audio: q.deezerId ? `/extrait/${r.code}/${r.i}` : null, yt: q.yt, start: q.start, end: q.end, showVideo: q.showVideo !== false, top: !!q.top, blur: !!q.blur, dir: q.order ? (q.dir || DEFAULT_DIR) : null, choices: q.pm ? pmSides(r, q).map((x) => x.name) : null, items: q.order && r.shuf ? r.shuf.map((orig, k) => ({ id: k, label: q.order[orig][0] })) : null }
      : null,
    remaining: r.state === "question" ? Math.max(0, r.endsAt - Date.now()) : 0,
    limit: q ? (q.t || 20) * 1000 : 0,
    reveal: r.state === "reveal"
      ? { answer: q.pm ? q.pm[q.pmAns].name : answerText(q), pm: q.pm ? pmSides(r, q).map((x) => ({ name: x.name, value: x.shown })) : null, dir: q.order ? (q.dir || DEFAULT_DIR) : null, source: q.source || "", top: q.top ? q.top.map((g, i) => ({ name: g[0], pts: TOP_POINTS[i] })) : null, order: q.order ? q.order.map(([name, detail]) => ({ name, detail })) : null }
      : null,
  };
}
const push = (r) => io.to(r.code).emit("state", view(r));

function nextQuestion(r) {
  r.i++;
  if (r.i >= r.qs.length) { r.state = "end"; return push(r); }
  const q = r.qs[r.i];
  if (q.order) { // mélange (jamais déjà dans le bon ordre)
    const idx = q.order.map((_, i) => i);
    let s;
    do { s = shuffle(idx); } while (q.order.length > 1 && s.every((v, i) => v === i));
    r.shuf = s;
  } else r.shuf = null;
  r.flip = !!q.pm && Math.random() < 0.5; // « plus ou moins » : on inverse parfois gauche et droite
  Object.values(r.players).forEach((p) => { p.answered = false; p.value = null; p.at = 0; p.gain = 0; p.bonus = 0; });
  r.state = "question";
  r.endsAt = Date.now() + (q.t || 20) * 1000;
  clearTimeout(r.timer);
  r.timer = setTimeout(() => reveal(r), (q.t || 20) * 1000 + 300);
  push(r);
}

function reveal(r) {
  if (r.state !== "question") return;
  clearTimeout(r.timer);
  const q = r.qs[r.i];
  const limit = (q.t || 20) * 1000;
  Object.values(r.players).forEach((p) => {
    p.gain = 0; p.rank = 0; p.bonus = 0; p.note = ""; p.perfect = false;
    let base = 0, partial = 0;
    const left = Math.max(0, limit - p.at);
    if (q.top) {
      const rang = p.answered ? topRank(q, p.value) : -1;
      if (rang >= 0) { p.rank = rang + 1; base = TOP_POINTS[rang]; }
    } else if (q.order) {
      const res = p.answered ? orderResult(r, q, p.value) : null;
      if (res && res.exact === res.total) base = 500 + Math.round((500 * left) / limit); // tout juste : points d'une bonne réponse + série
      else if (res) { // sinon : 100 points par élément bien placé, sans série
        partial = res.exact * ORDER_POINTS;
        p.note = res.exact === 0 ? "aucun bien placé" : res.exact + (res.exact > 1 ? " bien placés" : " bien placé");
      }
    } else if (q.pm) {
      if (p.answered && String(p.value) === String(pmGood(r, q))) base = PM_BASE + Math.round((PM_BASE * left) / limit);
    } else if (q.deezerId) {
      const n = norm((p.answered && p.value) || "");
      const [titre, artiste] = q.all.map((groupe) => groupe.some((x) => has(n, norm(x))));
      const pts = (cle) => BLIND_POINTS[cle][0] + Math.round((BLIND_POINTS[cle][1] * left) / limit);
      if (titre && artiste) base = pts("deux"); // compte pour la série
      else if (titre || artiste) { // un seul des deux : des points, mais pas de série
        partial = pts(titre ? "titre" : "artiste");
        p.note = titre ? "titre seul" : "artiste seul";
      }
    } else if (p.answered && isCorrect(q, p.value)) {
      base = 500 + Math.round((500 * left) / limit);
    }
    if (base > 0) {
      p.perfect = true;
      p.streak++;
      p.best = Math.max(p.best, p.streak);
      p.bonus = streakBonus(p.streak);
      p.gain = base + p.bonus;
      p.score += p.gain;
    } else {
      if (partial > 0) { p.gain = partial; p.score += partial; }
      if (p.answered || p.connected) p.streak = 0; // un joueur déconnecté qui n'a pas pu répondre garde sa série
    }
  });
  r.state = "reveal";
  push(r);
}

io.on("connection", (socket) => {
  let room = null, pid = null;

  const cleanName = (n) => String(n || "").trim().slice(0, 20) || "Joueur";
  const safeId = (id) => String(id || "").slice(0, 64) || crypto.randomUUID();

  // Rattache cette connexion à un joueur (nouveau, ou déjà connu : reconnexion).
  const attach = (r, id, name) => {
    let p = r.players[id];
    if (p) { clearTimeout(p.hostTimer); clearTimeout(p.dropTimer); }
    else p = r.players[id] = { name: cleanName(name), score: 0, answered: false, gain: 0, bonus: 0, streak: 0, best: 0 };
    p.connected = true;
    p.sid = socket.id;
    room = r; pid = id;
    socket.join(r.code);
    clearTimeout(r.emptyTimer);
    if (!r.hostId || !r.players[r.hostId]) r.hostId = id;
    push(r);
  };

  // Marque un joueur comme absent (sans effacer son score) et prévoit la suite.
  const goOffline = (r, id) => {
    const p = r.players[id];
    if (!p || !p.connected) return;
    p.connected = false;
    p.sid = null;
    if (r.hostId === id) {
      p.hostTimer = setTimeout(() => {
        if (!p.connected && r.hostId === id && rooms[r.code]) { pickHost(r); push(r); }
      }, HOST_GRACE);
    }
    if (r.state === "lobby") {
      p.dropTimer = setTimeout(() => {
        if (p.connected || r.players[id] !== p || !rooms[r.code]) return;
        delete r.players[id];
        if (r.hostId === id) pickHost(r);
        if (!checkEmpty(r)) push(r);
      }, LOBBY_GRACE);
    }
    if (r.state === "question" && everyoneAnswered(r)) reveal(r);
    else push(r);
    checkEmpty(r);
  };

  socket.on("create", ({ name, pid: id } = {}, cb) => {
    const r = { code: makeCode(), hostId: null, players: {}, state: "lobby", qs: [], i: -1, sel: null };
    rooms[r.code] = r;
    attach(r, safeId(id), name);
    cb && cb({ ok: true });
  });

  socket.on("join", ({ name, code, pid: id } = {}, cb) => {
    const r = rooms[String(code || "").trim().toUpperCase()];
    if (!r) return cb && cb({ ok: false, error: "Salon introuvable. Vérifie le code." });
    // 1) Reconnexion avec le même identifiant. 2) À défaut, reprise d'un joueur absent du même prénom.
    let known = id && r.players[String(id).slice(0, 64)] ? String(id).slice(0, 64) : null;
    if (!known) {
      const nm = cleanName(name).toLowerCase();
      const old = Object.entries(r.players).find(([, p]) => !p.connected && p.name.toLowerCase() === nm);
      if (old) known = old[0];
    }
    if (known) attach(r, known, name);
    else if (r.state !== "lobby") return cb && cb({ ok: false, error: "La partie a déjà commencé." });
    else attach(r, safeId(id), name);
    cb && cb({ ok: true });
  });

  socket.on("start", (data) => {
    if (!room || room.hostId !== pid || room.state !== "lobby") return;
    const demande = parseInt(data && data.rounds);
    const pool = poolOf(room);
    if (!pool.length) return; // aucune catégorie choisie
    const n = Math.max(1, Math.min(demande || ROUNDS, pool.length));
    room.qs = shuffle(pool).slice(0, n);
    nextQuestion(room);
  });

  // L'hôte choisit les catégories dans le salon (sel = liste de noms, ou null pour toutes).
  socket.on("cats", ({ sel } = {}) => {
    if (!room || room.hostId !== pid || room.state !== "lobby") return;
    const connues = GROUPS.map((g) => g.name);
    let s = Array.isArray(sel) ? [...new Set(sel.filter((x) => connues.includes(x)))] : null;
    if (s && s.length === connues.length) s = null;
    room.sel = s;
    push(room);
  });

  socket.on("answer", ({ value } = {}) => {
    if (!room || room.state !== "question") return;
    const p = room.players[pid];
    if (!p || p.answered) return;
    const limit = (room.qs[room.i].t || 20) * 1000;
    p.answered = true;
    p.value = Array.isArray(value) ? value.slice(0, 12).map((x) => parseInt(x, 10)) : String(value ?? "").slice(0, 100);
    p.at = Math.min(limit, limit - (room.endsAt - Date.now()));
    if (everyoneAnswered(room)) reveal(room);
    else push(room);
  });

  // L'hôte arrête la partie en cours : on passe directement au classement final.
  socket.on("stop", () => {
    if (!room || room.hostId !== pid || (room.state !== "question" && room.state !== "reveal")) return;
    clearTimeout(room.timer);
    room.state = "end";
    push(room);
  });

  socket.on("next", () => {
    if (!room || room.hostId !== pid || room.state !== "reveal") return;
    nextQuestion(room);
  });

  socket.on("again", () => {
    if (!room || room.hostId !== pid || room.state !== "end") return;
    // Les joueurs absents sont retirés, les autres repartent à zéro.
    Object.entries(room.players).forEach(([id, p]) => {
      if (!p.connected) { clearTimeout(p.hostTimer); clearTimeout(p.dropTimer); delete room.players[id]; return; }
      p.score = 0; p.gain = 0; p.bonus = 0; p.streak = 0; p.best = 0; p.answered = false;
    });
    room.state = "lobby"; room.i = -1; room.qs = [];
    push(room);
  });

  socket.on("disconnect", () => {
    if (!room) return;
    const p = room.players[pid];
    // Si le joueur s'est reconnecté ailleurs entre-temps, cette vieille connexion est ignorée.
    if (!p || p.sid !== socket.id) return;
    goOffline(room, pid);
  });
});

const PORT = process.env.PORT || 3000;
// On charge les playlists avant d'ouvrir le jeu
blindtest.charger().then((morceaux) => {
  if (morceaux.length) {
    USABLE.push(...morceaux);
    GROUPS.push({ name: "Blind test", count: morceaux.length });
  }
  console.log("Blind test : " + morceaux.length + " morceaux chargés");
  server.listen(PORT, () => console.log("Jeu en ligne sur le port " + PORT));
});
