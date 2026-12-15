// Twin Lanterns / 双灯夜市 — a spot-the-difference game in three hand-drawn
// night scenes. Click a difference in either picture; both sides get marked.
// Find them all before the lanterns burn down.
//
// Screens: title -> play <-> pause -> clear -> next level ... -> complete,
// with a time-up retry. ?shot=cover|harbor|temple|clear stages a real
// mid-game frame for screenshots; ?level=1|2|3 starts on that level.

// Classic scripts, loaded in order by index.html (levels, scenes, audio,
// effects, hud, then this file), so the game opens from file:// as well as
// from any static HTTP server — no build step, no module CORS surprises.

const canvas = document.getElementById("game");
const status = document.getElementById("status");
const ctx = canvas.getContext("2d");
canvas.width = LAYOUT.width;
canvas.height = LAYOUT.height;

const audio = createAudio();
const effects = new Effects();
const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");

const state = {
  screen: "title", // title | play | pause | clear | complete | timeup
  levelIndex: 0,
  level: LEVELS[0],
  foundIds: new Set(),
  foundAt: new Map(), // diff id -> time found, for the marker pop
  score: 0,
  combo: 0,
  lastFindAt: -99,
  timeLeft: LEVELS[0].time,
  hintsLeft: LEVELS[0].hints,
  hintId: null,
  hintUntil: 0,
  mistakes: 0,
  hintsUsed: 0,
  wrongMarks: [], // {x, y, at} in stage coordinates
  reticle: { x: 330, y: 354, visible: false }, // keyboard cursor, stage coords
  shake: 0,
  message: "Click a difference in either picture.",
  clearAt: 0,
  stars: 0,
  totalScore: 0,
  best: readBest(),
  now: 0,
};

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem("twin-lanterns-best") ?? "0", 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest() {
  if (state.totalScore <= state.best) return;
  state.best = state.totalScore;
  try {
    window.localStorage.setItem("twin-lanterns-best", String(state.best));
  } catch {
    // Storage can be off; the best score then lasts this visit only.
  }
}

function announce(text) {
  status.textContent = text;
}

function startLevel(index, keepScore = false) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.level = levelByIndex(state.levelIndex);
  state.foundIds = new Set();
  state.foundAt = new Map();
  state.combo = 0;
  state.lastFindAt = -99;
  state.timeLeft = state.level.time;
  state.hintsLeft = state.level.hints;
  state.hintId = null;
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.wrongMarks = [];
  state.shake = 0;
  if (!keepScore) {
    state.score = 0;
    state.totalScore = 0;
  }
  state.screen = "play";
  state.message = `${state.level.title}: find ${state.level.diffs.length} differences.`;
  effects.clear();
  announce(`${state.level.title}. Find ${state.level.diffs.length} differences.`);
}

function remaining() {
  return state.level.diffs.length - state.foundIds.size;
}

function panelOrigin(side) {
  return side === 0 ? LAYOUT.left : LAYOUT.right;
}

// --- core play ------------------------------------------------------------

function tryFind(stageX, stageY) {
  for (const side of [0, 1]) {
    const o = panelOrigin(side);
    const px = stageX - o.x;
    const py = stageY - o.y;
    if (px < 0 || py < 0 || px > PANEL.width || py > PANEL.height) continue;

    const hit = state.level.diffs.find(
      (d) => !state.foundIds.has(d.id) && Math.hypot(px - d.x, py - d.y) <= d.r,
    );
    if (hit) {
      onFound(hit);
    } else {
      onWrong(stageX, stageY);
    }
    return;
  }
}

function onFound(diff) {
  state.foundIds.add(diff.id);
  state.foundAt.set(diff.id, state.now);
  if (state.hintId === diff.id) state.hintId = null;

  const chained = state.now - state.lastFindAt <= 8;
  state.combo = chained ? state.combo + 1 : 1;
  state.lastFindAt = state.now;
  const gained = 100 + 25 * (state.combo - 1);
  state.score += gained;
  state.totalScore += gained;

  for (const side of [0, 1]) {
    const o = panelOrigin(side);
    effects.burst(o.x + diff.x, o.y + diff.y, side === 0 ? 26 : 18);
  }
  const o = panelOrigin(0);
  effects.floater(o.x + diff.x, o.y + diff.y - 52, `+${gained}`, "#ffd166", 32);
  if (state.combo >= 2) {
    effects.floater(640, 150, `COMBO x${state.combo}`, "#ff8a75", 40);
  }
  audio.found(state.combo);

  const left = remaining();
  state.message =
    left === 0
      ? "That was the last one!"
      : `Found: ${diff.label}. ${left} still hiding.`;
  announce(`${diff.label} found. ${left} remaining.`);

  if (left === 0) {
    const timeBonus = Math.round(state.timeLeft) * 5;
    state.score += timeBonus;
    state.totalScore += timeBonus;
    state.stars = computeStars();
    state.clearAt = state.now + 0.95;
    effects.rainConfetti(LAYOUT.width);
    audio.clear();
    saveBest();
  }
}

function computeStars() {
  let stars = 3;
  if (state.mistakes >= 3 || state.hintsUsed >= 2) stars = 2;
  if (state.mistakes >= 6 || state.timeLeft < 15) stars = 1;
  return stars;
}

function onWrong(stageX, stageY) {
  state.mistakes += 1;
  state.combo = 0;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.score = Math.max(0, state.score - 25);
  state.wrongMarks.push({ x: stageX, y: stageY, at: state.now });
  state.shake = Math.min(1, state.shake + 0.55);
  state.message = "Not there — minus 5 seconds. Keep looking…";
  audio.wrong();
  announce(`Wrong spot. ${formatTime(state.timeLeft)} left.`);
}

function useHint() {
  if (state.screen !== "play" || state.hintsLeft <= 0) return;
  const hidden = state.level.diffs.filter((d) => !state.foundIds.has(d.id));
  if (hidden.length === 0) return;
  const pick = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.hintId = pick.id;
  state.hintUntil = state.now + 2.4;
  state.score = Math.max(0, state.score - 150);
  state.message = `Hint: look for the ${pick.label.toLowerCase()}… (−150)`;
  audio.hint();
  announce(`Hint used. ${state.hintsLeft} hints left.`);
}

function nextLevel() {
  if (state.levelIndex >= LEVELS.length - 1) {
    state.screen = "complete";
    saveBest();
    announce(`Game complete. Score ${state.totalScore}.`);
  } else {
    startLevel(state.levelIndex + 1, true);
  }
}

// --- input ----------------------------------------------------------------

function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * LAYOUT.width,
    y: ((event.clientY - rect.top) / rect.height) * LAYOUT.height,
  };
}

function inside(x, y, box) {
  return x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h;
}

canvas.addEventListener("pointerdown", (event) => {
  audio.unlock();
  const { x, y } = stagePoint(event);

  for (const tab of LEVEL_TABS) {
    if (inside(x, y, tab)) {
      audio.click();
      startLevel(tab.level, false);
      return;
    }
  }
  for (const button of BUTTONS) {
    if (!inside(x, y, button)) continue;
    handleButton(button.id);
    return;
  }

  if (state.screen === "title") {
    audio.click();
    startLevel(state.levelIndex, false);
    return;
  }
  if (state.screen === "clear" || state.screen === "complete") {
    audio.click();
    if (state.screen === "clear") nextLevel();
    else startLevel(0, false);
    return;
  }
  if (state.screen === "timeup") {
    audio.click();
    startLevel(state.levelIndex, true);
    return;
  }
  if (state.screen === "pause") {
    state.screen = "play";
    audio.click();
    return;
  }
  if (state.screen === "play" && remaining() > 0) tryFind(x, y);
});

function handleButton(id) {
  if (id === "hint") useHint();
  else if (id === "restart") {
    audio.click();
    startLevel(state.levelIndex, true);
  } else if (id === "pause") {
    if (state.screen === "play") state.screen = "pause";
    else if (state.screen === "pause") state.screen = "play";
    audio.click();
  } else if (id === "sound") {
    audio.toggleMute();
    audio.click();
  }
}

canvas.addEventListener("pointermove", () => {
  state.reticle.visible = false;
});

const RETICLE_KEYS = {
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0],
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
};

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const move = RETICLE_KEYS[key];
  if (move && state.screen === "play") {
    event.preventDefault();
    audio.unlock();
    const step = event.shiftKey ? 4 : 18;
    state.reticle.visible = true;
    state.reticle.x = Math.max(36, Math.min(1244, state.reticle.x + move[0] * step));
    state.reticle.y = Math.max(104, Math.min(604, state.reticle.y + move[1] * step));
    return;
  }
  if (key === "tab" && state.screen === "play") {
    event.preventDefault();
    // Mirror the reticle into the other picture at the same spot.
    state.reticle.visible = true;
    state.reticle.x = state.reticle.x < 640
      ? state.reticle.x + 620
      : state.reticle.x - 620;
    return;
  }
  if (key === "h") useHint();
  else if (key === "r" && state.screen !== "title") startLevel(state.levelIndex, true);
  else if (key === "p" || key === "escape") handleButton("pause");
  else if (key === "m") handleButton("sound");
  else if (key >= "1" && key <= "3") startLevel(Number(key) - 1, false);
  else if (key === "enter" || key === " ") {
    event.preventDefault();
    audio.unlock();
    if (state.screen === "title") startLevel(state.levelIndex, false);
    else if (state.screen === "clear") nextLevel();
    else if (state.screen === "complete") startLevel(0, false);
    else if (state.screen === "timeup") startLevel(state.levelIndex, true);
    else if (state.screen === "pause") state.screen = "play";
    else if (state.screen === "play" && state.reticle.visible && remaining() > 0) {
      tryFind(state.reticle.x, state.reticle.y);
    }
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state.screen === "play") state.screen = "pause";
});

// --- update ---------------------------------------------------------------

let lastTickSecond = -1;

function update(dt) {
  state.now += dt;
  effects.update(dt);
  state.shake = Math.max(0, state.shake - dt * 2.6);
  state.wrongMarks = state.wrongMarks.filter((m) => state.now - m.at < 0.9);
  if (state.hintId && state.now > state.hintUntil) state.hintId = null;

  if (state.screen !== "play") return;

  if (remaining() === 0) {
    if (state.now >= state.clearAt) state.screen = "clear";
    return;
  }

  state.timeLeft -= dt;
  const second = Math.ceil(state.timeLeft);
  if (second !== lastTickSecond) {
    lastTickSecond = second;
    if (second <= 10 && second > 0) audio.tick();
  }
  if (state.timeLeft <= 0) {
    state.timeLeft = 0;
    state.screen = "timeup";
    state.message = "The lanterns burned down…";
    audio.timeUp();
    announce(`Time up. ${remaining()} differences were still hiding.`);
  }
}

// --- drawing --------------------------------------------------------------

function drawPanel(side, t) {
  const o = panelOrigin(side);
  drawPanelFrame(ctx, o.x, o.y, side === 0 ? "ORIGINAL" : "ALTERED",
    side === 0 ? "#ffb84d" : "#2ec4b6");
  ctx.save();
  clipPanel(ctx, o.x, o.y);
  ctx.translate(o.x, o.y);
  drawScene(ctx, state.levelIndex, side, t);
  ctx.restore();

  // Found markers ring the same spot in both pictures.
  for (const diff of state.level.diffs) {
    if (!state.foundIds.has(diff.id)) continue;
    const age = state.now - (state.foundAt.get(diff.id) ?? state.now);
    const pop = age < 0.32 ? 0.55 + (age / 0.32) * 0.6 : 1.15 - Math.min(0.15, (age - 0.32) * 0.4);
    drawMarker(ctx, o.x + diff.x, o.y + diff.y, diff.r * 0.92, Math.max(0.55, pop));
  }
  if (state.hintId) {
    const diff = state.level.diffs.find((d) => d.id === state.hintId);
    if (diff) drawHintRing(ctx, o.x + diff.x, o.y + diff.y, diff.r + 8, t);
  }
}

function drawOverlays(t) {
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (state.screen === "title") {
    ctx.fillStyle = "rgba(10,10,28,0.45)";
    ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
    drawCard(ctx, 340, 150, 600, 420);
    ctx.fillStyle = "#ffb84d";
    ctx.font = `700 30px ${SERIF}`;
    ctx.fillText("🏮 双灯夜市 🏮", 640, 205);
    ctx.fillStyle = "#fff3d6";
    ctx.font = `900 58px ${FONT}`;
    ctx.fillText("Twin Lanterns", 640, 262);
    ctx.font = `600 21px ${FONT}`;
    ctx.fillStyle = "rgba(255,243,214,0.92)";
    ctx.fillText("Two pictures, almost the same. Spot every difference!", 640, 312);
    ctx.font = `500 19px ${FONT}`;
    ctx.fillStyle = "rgba(255,243,214,0.78)";
    ctx.fillText("🖱 Click a difference in either picture — both sides get ringed.", 640, 356);
    ctx.fillText("🔥 Chain finds for combo points · 💡 H = hint (−150)", 640, 390);
    ctx.fillText("✖ Wrong clicks cost 5 seconds · ⌨ arrows + Enter also work", 640, 424);
    ctx.fillText("3 scenes: Night Market → Harbor Dusk → Temple Fair", 640, 458);
    const pulse = 1 + Math.sin(t * 4) * 0.03;
    ctx.save();
    ctx.translate(640, 516);
    ctx.scale(pulse, pulse);
    rounded(ctx, -150, -30, 300, 60, 30);
    ctx.fillStyle = "#e64533";
    ctx.fill();
    ctx.strokeStyle = "#ffb84d";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 27px ${FONT}`;
    ctx.fillText("▶  Start spotting", 0, 2);
    ctx.restore();
    if (state.best > 0) {
      ctx.fillStyle = "rgba(255,233,196,0.75)";
      ctx.font = `700 17px ${FONT}`;
      ctx.fillText(`Best score ${state.best}`, 640, 552);
    }
  }

  if (state.screen === "pause") {
    ctx.fillStyle = "rgba(10,10,28,0.55)";
    ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
    drawCard(ctx, 440, 250, 400, 220);
    ctx.fillStyle = "#fff3d6";
    ctx.font = `900 46px ${FONT}`;
    ctx.fillText("❚❚ Paused", 640, 322);
    ctx.font = `600 20px ${FONT}`;
    ctx.fillStyle = "rgba(255,243,214,0.85)";
    ctx.fillText("Click or press P to keep spotting.", 640, 382);
    ctx.fillText(`${remaining()} differences still hiding.`, 640, 416);
  }

  if (state.screen === "clear" || state.screen === "complete") {
    ctx.fillStyle = "rgba(10,10,28,0.42)";
    ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
    drawCard(ctx, 365, 175, 550, 370);
    const complete = state.screen === "complete";
    ctx.fillStyle = "#ffb84d";
    ctx.font = `700 28px ${SERIF}`;
    ctx.fillText(complete ? "🎆 庙会圆满 🎆" : "🏮 全部找到 🏮", 640, 228);
    ctx.fillStyle = "#fff3d6";
    ctx.font = `900 52px ${FONT}`;
    ctx.fillText(complete ? "Festival Complete!" : "Level Clear!", 640, 282);
    ctx.font = `900 54px ${FONT}`;
    ctx.fillStyle = "#ffd166";
    ctx.fillText("★★★".slice(0, state.stars) + "☆☆☆".slice(0, 3 - state.stars), 640, 344);
    ctx.font = `600 21px ${FONT}`;
    ctx.fillStyle = "rgba(255,243,214,0.9)";
    const summary = complete
      ? `All 3 scenes cleared · final score ${state.totalScore}`
      : `${state.level.title} · ${state.level.diffs.length}/${state.level.diffs.length} found · ${formatTime(state.timeLeft)} to spare`;
    ctx.fillText(summary, 640, 398);
    ctx.fillText(
      `Score ${state.score} · mistakes ${state.mistakes} · hints used ${state.hintsUsed}`,
      640, 432,
    );
    rounded(ctx, 490, 462, 300, 58, 29);
    ctx.fillStyle = "#e64533";
    ctx.fill();
    ctx.strokeStyle = "#ffb84d";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 25px ${FONT}`;
    const label = complete
      ? "↺ Play again"
      : state.levelIndex >= LEVELS.length - 1
        ? "🎆 Finish"
        : `▶ Next: ${LEVELS[state.levelIndex + 1].title}`;
    ctx.fillText(label, 640, 492);
  }

  if (state.screen === "timeup") {
    ctx.fillStyle = "rgba(10,10,28,0.55)";
    ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);
    drawCard(ctx, 390, 205, 500, 310);
    ctx.fillStyle = "#ffb84d";
    ctx.font = `700 28px ${SERIF}`;
    ctx.fillText("🕯 灯灭了", 640, 262);
    ctx.fillStyle = "#fff3d6";
    ctx.font = `900 50px ${FONT}`;
    ctx.fillText("Time Up!", 640, 318);
    ctx.font = `600 21px ${FONT}`;
    ctx.fillStyle = "rgba(255,243,214,0.9)";
    ctx.fillText(
      `${remaining()} of ${state.level.diffs.length} differences were still hiding.`,
      640, 372,
    );
    rounded(ctx, 490, 402, 300, 58, 29);
    ctx.fillStyle = "#e64533";
    ctx.fill();
    ctx.strokeStyle = "#ffb84d";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 25px ${FONT}`;
    ctx.fillText("↺ Try again", 640, 432);
  }

  ctx.restore();
}

function draw(t) {
  ctx.save();
  if (state.shake > 0) {
    const s = state.shake * state.shake * 9;
    ctx.translate(Math.sin(state.now * 71) * s, Math.cos(state.now * 83) * s * 0.7);
  }
  drawBackground(ctx, t);
  drawHeader(ctx, {
    level: state.level,
    levelIndex: state.levelIndex,
    found: state.foundIds.size,
    total: state.level.diffs.length,
    remaining: remaining(),
    score: state.score,
    combo: state.combo,
    timeLeft: state.timeLeft,
    hintsLeft: state.hintsLeft,
    screen: state.screen,
  });
  drawPanel(0, t);
  drawPanel(1, t);

  // Centre divider medallion: the twin-lantern motif between the pictures.
  ctx.save();
  ctx.beginPath();
  ctx.arc(640, 354, 27, 0, Math.PI * 2);
  ctx.fillStyle = "#1d1b3d";
  ctx.fill();
  ctx.strokeStyle = "#ffb84d";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = `700 24px ${SERIF}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffb84d";
  ctx.fillText("双", 640, 356);
  ctx.restore();

  for (const mark of state.wrongMarks) {
    drawWrongX(ctx, mark.x, mark.y, state.now - mark.at);
  }
  if (state.reticle.visible && state.screen === "play") {
    drawReticle(ctx, state.reticle.x, state.reticle.y, t);
  }
  effects.draw(ctx);
  drawFooter(ctx, {
    found: state.foundIds.size,
    total: state.level.diffs.length,
    hintsLeft: state.hintsLeft,
    screen: state.screen,
    muted: audio.muted,
    message: state.message,
    levelIndex: state.levelIndex,
  });
  drawOverlays(t);
  ctx.restore();
}

// --- screenshot staging ---------------------------------------------------
// Each shot plays the real state forward: differences are marked found through
// the same onFound path a click uses, so markers, pips and the counter in a
// screenshot are exactly what a player sees.

function stageShot(name) {
  const plans = {
    cover: { level: 0, found: ["lantern", "cat", "price"], timeLeft: 84, score: 375 },
    harbor: { level: 1, found: ["sail", "gull", "window", "buoy"], timeLeft: 96, score: 525 },
    temple: { level: 2, found: ["kite", "banner", "drum", "mask", "offering"], timeLeft: 71, score: 700 },
    clear: { level: 0, found: null, timeLeft: 63, score: 925 },
  };
  const plan = plans[name] ?? plans.cover;
  startLevel(plan.level, false);
  state.now = 12;
  const ids = plan.found ?? state.level.diffs.map((d) => d.id);
  ids.forEach((id, i) => {
    const diff = state.level.diffs.find((d) => d.id === id);
    state.now = 12 + i * 0.9;
    state.lastFindAt = state.now - 0.9;
    onFound(diff);
  });
  state.score = plan.score;
  state.totalScore = plan.score;
  state.timeLeft = plan.timeLeft;
  state.hintsLeft = 2;
  state.combo = Math.min(3, ids.length);
  state.now += 0.55;
  effects.update(1.02); // let score floaters fade; markers carry the shot
  if (name === "clear") {
    state.screen = "clear";
    state.stars = 3;
    state.mistakes = 1;
    state.hintsUsed = 1;
  } else {
    state.screen = "play";
    const left = remaining();
    state.message = `Found ${ids.length} — ${left} still hiding. Click either picture!`;
  }
  draw(4.2);
  draw(4.2);
  window.__shotReady = true;
}

// --- boot -----------------------------------------------------------------

if (shot) {
  stageShot(shot);
} else {
  const levelParam = Number.parseInt(params.get("level") ?? "", 10);
  if (levelParam >= 1 && levelParam <= LEVELS.length) {
    state.levelIndex = levelParam - 1;
    state.level = levelByIndex(state.levelIndex);
    state.timeLeft = state.level.time;
    state.hintsLeft = state.level.hints;
  }
  announce("Twin Lanterns. Press Enter or click to start spotting differences.");
  let last = performance.now();
  const frame = (nowMs) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (nowMs - last) / 1000);
    last = nowMs;
    update(dt);
    draw(state.now);
  };
  requestAnimationFrame(frame);
}
