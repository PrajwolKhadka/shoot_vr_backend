const express = require("express");
const fs = require("fs");
const os = require("os");
const path = require("path");

const PORT = process.env.PORT || 4000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "sessions.json");
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const app = express();
app.use(express.json({ limit: "10kb" }));

// ---------------------------------------------------------------- storage
// Every finished round is kept in memory and also saved to data/sessions.json,
// so the scores are still there after the server is restarted.
let sessions = [];

function load() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      sessions = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    }
  } catch (err) {
    console.error("Could not read the saved data, starting empty:", err.message);
    sessions = [];
  }
}

function save() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(sessions, null, 2));
}

// ---------------------------------------------------------------- helpers
// Keeps only capital letters, 12 at most, like the keyboard in the game.
function cleanName(value) {
  const upper = String(value || "").toUpperCase();
  return [...upper].filter((c) => LETTERS.includes(c)).join("").slice(0, 12);
}

// Best score of each player, highest first, top 10.
function leaderboard() {
  const best = {};
  for (const s of sessions) {
    if (!best[s.playerName] || s.score > best[s.playerName].score) {
      best[s.playerName] = s;
    }
  }
  return Object.values(best)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

// ---------------------------------------------------------------- routes
// Unity sends the score here at game over.
app.post("/api/sessions", (req, res) => {
  const body = req.body || {};
  const name = cleanName(body.playerName);
  const score = Number(body.score);

  if (name.length === 0) {
    return res.status(400).json({ ok: false, error: "playerName must contain letters" });
  }
  if (!Number.isInteger(score) || score < 0 || score > 1000000) {
    return res.status(400).json({ ok: false, error: "score must be a whole number" });
  }

  const entry = {
    id: sessions.length + 1,
    playerName: name,
    score: score,
    time: new Date().toISOString(),
  };
  sessions.push(entry);
  save();

  console.log("Received:", entry.playerName, entry.score);
  res.status(201).json({ ok: true, entry: entry });
});

// Every round, newest first.
app.get("/api/sessions", (req, res) => {
  res.json([...sessions].reverse());
});

// Best score per player.
app.get("/api/leaderboard", (req, res) => {
  res.json(leaderboard());
});

// A simple leaderboard page for the class screen. It refreshes by itself.
const PAGE = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf8">
<title>VR Shooting Game Leaderboard</title>
<style>
body { font: 22px Arial; margin: 0; padding: 30px; background: #111; color: #eee; }
h1 { margin: 0 0 20px 0; }
table { width: 100%; border: 1px solid #555; }
th { background: #333; padding: 10px; }
td { padding: 10px; border: 1px solid #333; }
</style>
</head>
<body>
<h1>Leaderboard</h1>
<table>
<thead><tr><th>Rank</th><th>Player</th><th>Best score</th></tr></thead>
<tbody id="rows"></tbody>
</table>
<script>
async function refresh() {
  try {
    const res = await fetch("/api/leaderboard");
    const rows = await res.json();
    const body = document.getElementById("rows");
    body.innerHTML = "";
    rows.forEach((r, i) => {
      const tr = document.createElement("tr");
      [i + 1, r.playerName, r.score].forEach((v) => {
        const td = document.createElement("td");
        td.textContent = v;
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  } catch (e) {}
}
refresh();
setInterval(refresh, 3000);
</script>
</body>
</html>`;

app.get("/", (req, res) => {
  res.type("html").send(PAGE);
});

// ---------------------------------------------------------------- start
load();

app.listen(PORT, "0.0.0.0", () => {
  console.log("Backend running on port " + PORT);
  console.log("Saved rounds loaded: " + sessions.length);
  console.log("");
  console.log("Put one of these in Backend Url on GameManager in Unity.");
  console.log("Use the address that belongs to the Wi Fi the Quest is on:");

  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === "IPv4" && !net.internal) {
        console.log("  http://" + net.address + ":" + PORT + "/api/sessions");
      }
    }
  }

  console.log("");
  console.log("Leaderboard page: http://localhost:" + PORT);
});
