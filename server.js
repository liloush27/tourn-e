const path = require("path");
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const ALL_QUESTIONS = require("./questions");

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(path.join(__dirname, "public")));

const ROUNDS = 10; // nombre de questions par partie
const rooms = {};

const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
function lev(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
function isCorrect(q, v) {
  if (q.type === "qcm") return v === q.a;
  const n = norm(v || "");
  if (!n) return false;
  return q.a.some((x) => { const m = norm(x); return n === m || (m.length >= 6 && lev(n, m) <= 1); });
}
const answerText = (q) => (q.type === "qcm" ? q.choices[q.a] : q.a[0]);

function makeCode() {
  let c;
  do { c = Math.random().toString(36).slice(2, 6).toUpperCase(); } while (rooms[c]);
  return c;
}

function view(r) {
  const q = r.qs[r.i];
  return {
    code: r.code, state: r.state, hostId: r.hostId, idx: r.i + 1, total: r.qs.length,
    players: Object.entries(r.players).map(([id, p]) => ({ id, name: p.name, score: p.score, answered: p.answered, gain: p.gain })),
    q: q && r.state !== "lobby" && r.state !== "end"
      ? { cat: q.cat, type: q.type, q: q.q, choices: q.choices, yt: q.yt, start: q.start }
      : null,
    remaining: r.state === "question" ? Math.max(0, r.endsAt - Date.now()) : 0,
    limit: q ? (q.t || 20) * 1000 : 0,
    reveal: r.state === "reveal" ? { answer: answerText(q) } : null,
  };
}
const push = (r) => io.to(r.code).emit("state", view(r));

function nextQuestion(r) {
  r.i++;
  if (r.i >= r.qs.length) { r.state = "end"; return push(r); }
  const q = r.qs[r.i];
  Object.values(r.players).forEach((p) => { p.answered = false; p.value = null; p.at = 0; p.gain = 0; });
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
    p.gain = 0;
    if (p.answered && isCorrect(q, p.value)) {
      const left = Math.max(0, limit - p.at);
      p.gain = 500 + Math.round((500 * left) / limit);
      p.score += p.gain;
    }
  });
  r.state = "reveal";
  push(r);
}

io.on("connection", (socket) => {
  let room = null;

  const enter = (r, name) => {
    room = r;
    socket.join(r.code);
    r.players[socket.id] = { name: String(name).trim().slice(0, 20) || "Joueur", score: 0, answered: false, gain: 0 };
    if (!r.hostId) r.hostId = socket.id;
    push(r);
  };

  socket.on("create", ({ name }, cb) => {
    const r = { code: makeCode(), hostId: null, players: {}, state: "lobby", qs: [], i: -1 };
    rooms[r.code] = r;
    enter(r, name);
    cb && cb({ ok: true });
  });

  socket.on("join", ({ name, code }, cb) => {
    const r = rooms[String(code || "").trim().toUpperCase()];
    if (!r) return cb && cb({ ok: false, error: "Salon introuvable. Vérifie le code." });
    if (r.state !== "lobby") return cb && cb({ ok: false, error: "La partie a déjà commencé." });
    enter(r, name);
    cb && cb({ ok: true });
  });

  socket.on("start", () => {
    if (!room || room.hostId !== socket.id || room.state !== "lobby") return;
    const usable = ALL_QUESTIONS.filter((q) => q.type !== "texte" || q.cat !== "Blind test" || q.yt);
    room.qs = shuffle(usable).slice(0, ROUNDS);
    nextQuestion(room);
  });

  socket.on("answer", ({ value }) => {
    if (!room || room.state !== "question") return;
    const p = room.players[socket.id];
    if (!p || p.answered) return;
    const limit = (room.qs[room.i].t || 20) * 1000;
    p.answered = true;
    p.value = value;
    p.at = Math.min(limit, limit - (room.endsAt - Date.now()));
    if (Object.values(room.players).every((x) => x.answered)) reveal(room);
    else push(room);
  });

  socket.on("next", () => {
    if (!room || room.hostId !== socket.id || room.state !== "reveal") return;
    nextQuestion(room);
  });

  socket.on("again", () => {
    if (!room || room.hostId !== socket.id || room.state !== "end") return;
    Object.values(room.players).forEach((p) => { p.score = 0; p.gain = 0; p.answered = false; });
    room.state = "lobby"; room.i = -1; room.qs = [];
    push(room);
  });

  socket.on("disconnect", () => {
    if (!room) return;
    delete room.players[socket.id];
    const ids = Object.keys(room.players);
    if (!ids.length) { clearTimeout(room.timer); delete rooms[room.code]; return; }
    if (room.hostId === socket.id) room.hostId = ids[0];
    if (room.state === "question" && ids.every((id) => room.players[id].answered)) reveal(room);
    else push(room);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Jeu en ligne sur le port " + PORT));
