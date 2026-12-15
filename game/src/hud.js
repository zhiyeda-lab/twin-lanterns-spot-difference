// Stage layout and HUD drawing for Twin Lanterns (1280x720 logical stage).
// The header keeps the remaining-difference counter huge and central, so the
// goal of the game reads at a glance — in play and in a screenshot.

const LAYOUT = {
  width: 1280,
  height: 720,
  left: { x: 36, y: 104 },
  right: { x: 656, y: 104 },
  panelW: 588,
  panelH: 500,
};

const BUTTONS = [
  { id: "hint", x: 36, y: 622, w: 140, h: 48, label: "💡 Hint", key: "H" },
  { id: "restart", x: 188, y: 622, w: 140, h: 48, label: "↺ Restart", key: "R" },
  { id: "pause", x: 340, y: 622, w: 140, h: 48, label: "❚❚ Pause", key: "P" },
  { id: "sound", x: 492, y: 622, w: 140, h: 48, label: "♪ Sound", key: "M" },
];

const LEVEL_TABS = [0, 1, 2].map((i) => ({
  id: `level-${i}`,
  level: i,
  x: 896 + i * 122,
  y: 622,
  w: 110,
  h: 48,
}));

const FONT = `"Avenir Next", "Segoe UI", system-ui, "PingFang SC", "Microsoft YaHei", sans-serif`;
const SERIF = `"Noto Serif CJK SC", "PingFang SC", "Microsoft YaHei", serif`;

function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawBackground(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, LAYOUT.height);
  g.addColorStop(0, "#141a33");
  g.addColorStop(0.55, "#1d1b3d");
  g.addColorStop(1, "#2a1a3a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, LAYOUT.width, LAYOUT.height);

  // Faint stars and two hanging lanterns framing the stage.
  for (let i = 0; i < 90; i++) {
    const x = ((i * 173) % 1280) + Math.sin(i * 7.3) * 8;
    const y = ((i * 97) % 720) * 0.9;
    const tw = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.7 + i * 1.31));
    ctx.globalAlpha = tw * 0.7;
    ctx.fillStyle = "#ffe9c4";
    ctx.beginPath();
    ctx.arc(x, y, i % 5 === 0 ? 2 : 1.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawStageLantern(ctx, 18, 58, "#e64533", t, 0);
  drawStageLantern(ctx, 1262, 58, "#1fa8a0", t, 2.1);
}

function drawStageLantern(ctx, x, y, body, t, phase) {
  const sway = Math.sin(t * 1.3 + phase) * 3;
  ctx.save();
  ctx.strokeStyle = "rgba(255,227,170,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, 0);
  ctx.lineTo(x + sway, y - 24);
  ctx.stroke();
  const glow = ctx.createRadialGradient(x + sway, y, 4, x + sway, y, 58);
  glow.addColorStop(0, "rgba(255,184,77,0.4)");
  glow.addColorStop(1, "rgba(255,184,77,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x + sway, y, 58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x + sway, y, 21, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,243,214,0.65)";
  ctx.lineWidth = 1.6;
  for (const k of [-0.62, -0.3, 0, 0.3, 0.62]) {
    ctx.beginPath();
    ctx.ellipse(x + sway, y, Math.max(3, 21 * Math.abs(k)), 25, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffd166";
  ctx.fillRect(x + sway - 9, y - 29, 18, 6);
  ctx.fillRect(x + sway - 9, y + 23, 18, 6);
  ctx.strokeStyle = "#ffd166";
  ctx.beginPath();
  ctx.moveTo(x + sway, y + 29);
  ctx.lineTo(x + sway, y + 44);
  ctx.stroke();
  ctx.restore();
}

function pill(ctx, x, y, w, h, fill, stroke) {
  rounded(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawHeader(ctx, s) {
  ctx.save();
  ctx.textBaseline = "middle";

  // Title block, top-left.
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff3d6";
  ctx.font = `800 34px ${FONT}`;
  ctx.fillText("Twin Lanterns", 36, 34);
  ctx.font = `700 21px ${SERIF}`;
  ctx.fillStyle = "#ffb84d";
  ctx.fillText("双灯夜市 · spot the difference", 37, 68);

  // Level pill under the centre counter's left.
  pill(ctx, 400, 18, 190, 40, "rgba(255,243,214,0.1)", "rgba(255,184,77,0.55)");
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffe9c4";
  ctx.font = `700 19px ${FONT}`;
  ctx.fillText(`Level ${s.levelIndex + 1} · ${s.level.title}`, 495, 39);
  ctx.font = `600 16px ${SERIF}`;
  ctx.fillStyle = "rgba(255,233,196,0.75)";
  ctx.fillText(`${s.level.subtitle} — ${s.level.place}`, 495, 76);

  // The remaining counter: the biggest number on stage.
  const urgent = s.remaining > 0 && s.remaining <= 2;
  pill(ctx, 606, 12, 196, 72, urgent ? "rgba(230,69,51,0.28)" : "rgba(46,196,182,0.2)",
    urgent ? "#ff8a75" : "#2ec4b6");
  ctx.fillStyle = "#ffffff";
  ctx.font = `900 46px ${FONT}`;
  ctx.fillText(String(s.remaining), 660, 49);
  ctx.textAlign = "left";
  ctx.font = `800 17px ${FONT}`;
  ctx.fillStyle = "#d9fff8";
  ctx.fillText(s.remaining === 1 ? "left" : "left", 692, 38);
  ctx.font = `600 14px ${FONT}`;
  ctx.fillStyle = "rgba(217,255,248,0.8)";
  ctx.fillText(`found ${s.found}/${s.total}`, 692, 62);

  // Score / combo / time / hints, top-right.
  ctx.textAlign = "right";
  ctx.fillStyle = "#fff3d6";
  ctx.font = `800 30px ${FONT}`;
  ctx.fillText(String(s.score), 1244, 32);
  ctx.font = `700 15px ${FONT}`;
  ctx.fillStyle = "rgba(255,233,196,0.75)";
  ctx.fillText("SCORE", 1244, 58);
  if (s.combo >= 2) {
    ctx.fillStyle = "#ffd166";
    ctx.font = `900 24px ${FONT}`;
    ctx.fillText(`🔥 x${s.combo} combo`, 1078, 34);
  }
  const lowTime = s.timeLeft <= 20 && s.screen === "play";
  ctx.fillStyle = lowTime ? "#ff8a75" : "#ffe9c4";
  ctx.font = `800 27px ${FONT}`;
  ctx.fillText(`⏱ ${formatTime(s.timeLeft)}`, 1078, 70);
  ctx.fillStyle = "rgba(255,233,196,0.85)";
  ctx.font = `700 17px ${FONT}`;
  ctx.fillText(`hints ${"💡".repeat(s.hintsLeft)}${s.hintsLeft === 0 ? "—" : ""}`, 1244, 80);
  ctx.restore();
}

function drawPanelFrame(ctx, x, y, label, accent) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.55)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  rounded(ctx, x - 5, y - 5, LAYOUT.panelW + 10, LAYOUT.panelH + 10, 20);
  ctx.fillStyle = "#0e1226";
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Label pill inside the top-left corner of the picture.
  pill(ctx, x + 12, y + 12, label === "ORIGINAL" ? 118 : 112, 30,
    "rgba(14,18,38,0.78)", accent);
  ctx.fillStyle = "#fff3d6";
  ctx.font = `800 15px ${FONT}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, x + 12 + (label === "ORIGINAL" ? 59 : 56), y + 28);
  ctx.restore();
}

function clipPanel(ctx, x, y) {
  rounded(ctx, x, y, LAYOUT.panelW, LAYOUT.panelH, 16);
  ctx.clip();
}

function drawMarker(ctx, x, y, r, pop = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(20,14,34,0.75)";
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r - 5, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  ctx.stroke();
  // Check badge on the ring's top-right.
  const bx = r * 0.72;
  const by = -r * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 15, 0, Math.PI * 2);
  ctx.fillStyle = "#2ec4b6";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 7, by);
  ctx.lineTo(bx - 2, by + 6);
  ctx.lineTo(bx + 8, by - 6);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  ctx.restore();
}

function drawHintRing(ctx, x, y, r, t) {
  const pulse = r + Math.sin(t * 6) * 6;
  ctx.save();
  ctx.setLineDash([12, 9]);
  ctx.lineDashOffset = -t * 46;
  ctx.beginPath();
  ctx.arc(x, y, pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#2ec4b6";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(x, y, pulse + 9, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(46,196,182,0.35)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

function drawWrongX(ctx, x, y, age) {
  const alpha = Math.max(0, 1 - age / 0.85);
  const s = 17 + Math.min(1, age / 0.14) * 7;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = "#ff5040";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 6;
  ctx.beginPath();
  ctx.moveTo(x - s, y - s);
  ctx.lineTo(x + s, y + s);
  ctx.moveTo(x + s, y - s);
  ctx.lineTo(x - s, y + s);
  ctx.stroke();
  ctx.restore();
}

function drawFooter(ctx, s) {
  ctx.save();
  ctx.textBaseline = "middle";

  for (const b of BUTTONS) {
    const disabled =
      (b.id === "hint" && (s.hintsLeft <= 0 || s.screen !== "play")) ||
      (b.id === "pause" && s.screen !== "play" && s.screen !== "pause");
    rounded(ctx, b.x, b.y, b.w, b.h, 16);
    ctx.fillStyle = disabled ? "rgba(255,243,214,0.06)" : "rgba(255,243,214,0.13)";
    ctx.fill();
    ctx.strokeStyle = disabled ? "rgba(255,243,214,0.18)" : "rgba(255,184,77,0.6)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = disabled ? "rgba(255,243,214,0.35)" : "#fff3d6";
    ctx.font = `800 20px ${FONT}`;
    const label = b.id === "sound" ? (s.muted ? "♪ Muted" : "♪ Sound") : b.label;
    ctx.fillText(label, b.x + b.w / 2 - 14, b.y + b.h / 2 + 1);
    ctx.font = `700 14px ${FONT}`;
    ctx.fillStyle = "rgba(255,233,196,0.55)";
    ctx.fillText(b.key, b.x + b.w - 20, b.y + b.h / 2 + 1);
  }

  // Found pips + status message in the middle.
  const total = s.total;
  const pipR = 11;
  const pipGap = 30;
  const startX = 764 - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i++) {
    const x = startX + i * pipGap;
    ctx.beginPath();
    ctx.arc(x, 646, pipR, 0, Math.PI * 2);
    if (i < s.found) {
      ctx.fillStyle = "#ffd166";
      ctx.fill();
      ctx.fillStyle = "#5a3410";
      ctx.font = `900 13px ${FONT}`;
      ctx.textAlign = "center";
      ctx.fillText("✓", x, 647);
    } else {
      ctx.fillStyle = "rgba(255,243,214,0.12)";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,243,214,0.4)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,243,214,0.88)";
  ctx.font = `600 17px ${FONT}`;
  ctx.fillText(s.message, 640, 696);

  // Level tabs, bottom-right.
  for (const tab of LEVEL_TABS) {
    const active = tab.level === s.levelIndex;
    rounded(ctx, tab.x, tab.y, tab.w, tab.h, 16);
    ctx.fillStyle = active ? "#e64533" : "rgba(255,243,214,0.1)";
    ctx.fill();
    ctx.strokeStyle = active ? "#ffb84d" : "rgba(255,243,214,0.3)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "#fff3d6";
    ctx.font = `800 18px ${FONT}`;
    ctx.fillText(`Lv ${tab.level + 1}`, tab.x + tab.w / 2, tab.y + 19);
    ctx.font = `600 13px ${FONT}`;
    ctx.fillStyle = "rgba(255,243,214,0.8)";
    ctx.fillText(["Night Mkt", "Harbor", "Temple"][tab.level], tab.x + tab.w / 2, tab.y + 39);
  }
  ctx.restore();
}

// Keyboard cursor: a dashed ring with crosshair ticks, mirrored into the
// other picture with Tab and confirmed with Enter.
function drawReticle(ctx, x, y, t) {
  ctx.save();
  ctx.setLineDash([8, 7]);
  ctx.lineDashOffset = -t * 30;
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 3;
  ctx.shadowColor = "rgba(0,0,0,0.7)";
  ctx.shadowBlur = 5;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = "#ffd166";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * 36, y + dy * 36);
    ctx.lineTo(x + dx * 46, y + dy * 46);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x, y, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = "#ffd166";
  ctx.fill();
  ctx.restore();
}

function drawCard(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.6)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 12;
  rounded(ctx, x, y, w, h, 26);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, "rgba(34,30,64,0.97)");
  g.addColorStop(1, "rgba(24,20,48,0.97)");
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = "rgba(255,184,77,0.75)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

