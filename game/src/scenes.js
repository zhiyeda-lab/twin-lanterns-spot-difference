// Twin Lanterns / 双灯夜市 — shared Canvas 2D illustration helpers.
// Painterly flat shapes; warm amber light against indigo and teal night tones.

function hash(n) {
  const v = Math.sin((Number(n) || 0) * 127.1 + 311.7) * 43758.5453123;
  return v - Math.floor(v);
}

function rr(ctx, x, y, w, h, r, fill) {
  const q = Math.max(0, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2));
  ctx.beginPath(); ctx.moveTo(x + q, y); ctx.arcTo(x + w, y, x + w, y + h, q);
  ctx.arcTo(x + w, y + h, x, y + h, q); ctx.arcTo(x, y + h, x, y, q); ctx.arcTo(x, y, x + w, y, q);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  return ctx;
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.stroke();
}

function glow(ctx, x, y, r, inner, outer) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  circle(ctx, x, y, r, g);
}

function starField(ctx, w, h, count, seed, alpha) {
  for (let i = 0; i < count; i++) {
    const a = hash(seed + i * 3.17);
    const b = hash(seed + i * 7.31 + 19);
    const s = 0.45 + hash(seed + i * 11.9) * 1.2;
    const tw = 0.55 + hash(seed + i * 5.7) * 0.45;
    ctx.globalAlpha = alpha * tw;
    if (i % 9 === 0) {
      ctx.strokeStyle = "#f8dca0";
      ctx.lineWidth = Math.max(0.5, s * 0.55);
      ctx.beginPath(); ctx.moveTo(a * w - s * 2, b * h); ctx.lineTo(a * w + s * 2, b * h);
      ctx.moveTo(a * w, b * h - s * 2); ctx.lineTo(a * w, b * h + s * 2); ctx.stroke();
    } else {
      circle(ctx, a * w, b * h, s, "#fff1c7");
    }
  }
  ctx.globalAlpha = 1;
}

function drawLantern(ctx, x, y, r, body, trim, glyph, t, phase) {
  glow(ctx, x, y, r * 2.7, "rgba(255,190,87,0.22)", "rgba(255,190,87,0)"); line(ctx, x, y - r - 46, x, y - r + 1, "#493a39", 1.5);
  ctx.fillStyle = trim;
  rr(ctx, x - r * 0.48, y - r - 3, r * 0.96, 5, 2).fill(); ellipse(ctx, x, y - r + 2, r * 0.94, r * 0.24, trim);
  const g = ctx.createLinearGradient(x - r, y, x + r, y);
  g.addColorStop(0, trim);
  g.addColorStop(0.18, body);
  g.addColorStop(0.5, body);
  g.addColorStop(1, trim);
  ellipse(ctx, x, y, r, r * 1.22, g); ctx.save(); ctx.beginPath();
  ctx.ellipse(x, y, r * 0.96, r * 1.18, 0, 0, Math.PI * 2); ctx.clip();
  ctx.strokeStyle = "rgba(255,239,190,0.42)";
  ctx.lineWidth = 1;
  for (let i = -2; i <= 2; i++) {
    const ox = i * r * 0.32;
    ctx.beginPath(); ctx.moveTo(x + ox, y - r * 1.1); ctx.quadraticCurveTo(x + ox * 0.68, y, x + ox, y + r * 1.1);
    ctx.stroke();
  }
  ctx.restore(); ellipse(ctx, x, y - r * 1.02, r * 0.86, r * 0.17, trim); ellipse(ctx, x, y + r * 1.02, r * 0.86, r * 0.17, trim);
  if (glyph) {
    ctx.fillStyle = "rgba(88,45,35,0.78)";
    ctx.font = `${Math.max(8, r * 0.82)}px "Noto Serif CJK SC","PingFang SC","Microsoft YaHei",serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(glyph, x, y);
  }
  const sway = Math.sin(t * 1.7 + phase) * 1.5;
  line(ctx, x + sway, y + r * 1.18, x + sway, y + r * 1.48, trim, 1.5); line(ctx, x + sway, y + r * 1.45, x - 2 + sway, y + r * 1.68, trim, 1);
  line(ctx, x + sway, y + r * 1.45, x + 2 + sway, y + r * 1.68, trim, 1);
}

function stringLights(ctx, x1, y1, x2, y2, sag, count, colors, t) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2);
  ctx.strokeStyle = "rgba(40,43,61,0.9)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const u = count < 2 ? 0.5 : i / (count - 1);
    const x = x1 + (x2 - x1) * u;
    const y = y1 + (y2 - y1) * u + 2 * (1 - u) * u * sag;
    const c = colors[i % colors.length];
    const a = 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.8));
    glow(ctx, x, y + 2, 10, c.replace(")", `,${a})`).replace("rgba(", "rgba("), "rgba(255,210,120,0)"); circle(ctx, x, y + 2, 2.2, c);
  }
}

function bunting(ctx, x1, y1, x2, y2, sag, count, colors) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + sag, x2, y2);
  ctx.strokeStyle = "rgba(50,45,55,0.8)";
  ctx.lineWidth = 1;
  ctx.stroke();
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const x = x1 + (x2 - x1) * u;
    const y = y1 + (y2 - y1) * u + 2 * (1 - u) * u * sag;
    const d = Math.min(13, (x2 - x1) / Math.max(1, count) * 0.7);
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath(); ctx.moveTo(x - d / 2, y); ctx.lineTo(x + d / 2, y);
    ctx.lineTo(x, y + d * 0.8); ctx.closePath(); ctx.fill();
  }
}

function awning(ctx, x, y, w, h, c1, c2) {
  ellipse(ctx, x + w / 2, y + h + 5, w * 0.53, 5, "rgba(15,24,38,0.2)");
  const n = 8;
  const sw = w / n;
  for (let i = 0; i < n; i++) {
    const left = x + i * sw;
    ctx.fillStyle = i % 2 ? c2 : c1;
    ctx.beginPath(); ctx.moveTo(left, y + h * 0.18); ctx.lineTo(left + sw, y);
    ctx.lineTo(left + sw, y + h * 0.76); ctx.quadraticCurveTo(left + sw * 0.5, y + h, left, y + h * 0.76); ctx.closePath();
    ctx.fill();
  }
  line(ctx, x, y + h * 0.18, x + w, y, "rgba(255,239,205,0.38)", 1);
}

function signBoard(ctx, x, y, w, h, text, bg, fg, px, vertical) {
  ctx.save();
  ctx.shadowColor = "rgba(10,16,29,0.3)";
  ctx.shadowBlur = 5;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = bg;
  rr(ctx, x, y, w, h, 4).fill(); ctx.restore();
  ctx.strokeStyle = "rgba(229,180,103,0.8)";
  ctx.lineWidth = 2;
  rr(ctx, x + 3, y + 3, w - 6, h - 6, 3); ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = `${px}px "Noto Serif CJK SC","PingFang SC","Microsoft YaHei",serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (vertical) {
    const chars = Array.from(text);
    const step = Math.min(px * 1.12, (h - 10) / Math.max(1, chars.length));
    chars.forEach((ch, i) => ctx.fillText(ch, x + w / 2, y + h / 2 + (i - (chars.length - 1) / 2) * step));
  } else {
    ctx.fillText(text, x + w / 2, y + h / 2, w - 12);
  }
}

function person(ctx, x, y, s, coat, hat) {
  if (s < 3) s *= 108; // scenes pass a scale around 0.85-1.05, feet at y
  const head = s * 0.13;
  ellipse(ctx, x, y - s * 0.46, head, head * 1.18, "#342c35");
  ctx.fillStyle = coat;
  ctx.beginPath(); ctx.moveTo(x - s * 0.13, y - s * 0.23); ctx.quadraticCurveTo(x - s * 0.32, y - s * 0.13, x - s * 0.39, y);
  ctx.lineTo(x + s * 0.39, y); ctx.quadraticCurveTo(x + s * 0.32, y - s * 0.13, x + s * 0.13, y - s * 0.23); ctx.closePath();
  ctx.fill();
  if (hat) {
    ellipse(ctx, x, y - s * 0.58, s * 0.19, s * 0.055, hat); ellipse(ctx, x, y - s * 0.63, s * 0.12, s * 0.09, hat);
  }
}

function steam(ctx, x, y, t, scale) {
  ctx.save();
  ctx.strokeStyle = "rgba(255,244,224,0.42)";
  ctx.lineWidth = 2 * scale;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const ox = (i - 1) * 7 * scale;
    const lift = ((t * 12 + i * 11) % 24) * scale;
    ctx.beginPath(); ctx.moveTo(x + ox, y - lift);
    ctx.bezierCurveTo(x + ox - 7 * scale, y - lift - 7 * scale, x + ox + 8 * scale, y - lift - 12 * scale, x + ox, y - lift - 20 * scale); ctx.stroke();
  }
  ctx.restore();
}

function crate(ctx, x, y, w, h, wood) {
  ctx.fillStyle = wood;
  rr(ctx, x, y, w, h, 2).fill();
  ctx.strokeStyle = "rgba(68,43,31,0.55)";
  ctx.lineWidth = 1.5;
  rr(ctx, x, y, w, h, 2); ctx.stroke();
  for (let i = 1; i < 4; i++) line(ctx, x + 2, y + h * i / 4, x + w - 2, y + h * i / 4, "rgba(255,219,159,0.25)", 1);
  line(ctx, x + 3, y + h - 3, x + w - 3, y + 3, "rgba(76,45,32,0.55)", 2);
}

function jar(ctx, x, y, r, body, lid) {
  const g = ctx.createLinearGradient(x - r, y, x + r, y);
  g.addColorStop(0, "rgba(255,255,255,0.25)");
  g.addColorStop(0.3, body);
  g.addColorStop(1, "rgba(20,35,48,0.3)");
  ellipse(ctx, x, y, r, r * 1.12, g); ellipse(ctx, x, y - r * 0.91, r * 0.62, r * 0.2, lid);
  line(ctx, x - r * 0.48, y - r * 0.2, x - r * 0.55, y + r * 0.34, "rgba(255,255,255,0.48)", 2);
}

function bowl(ctx, x, y, r, body, food) {
  ellipse(ctx, x, y - r * 0.1, r, r * 0.28, food);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.1); ctx.quadraticCurveTo(x - r * 0.75, y + r * 0.95, x, y + r);
  ctx.quadraticCurveTo(x + r * 0.75, y + r * 0.95, x + r, y - r * 0.1); ctx.closePath(); ctx.fill();
  ellipse(ctx, x, y - r * 0.12, r * 0.88, r * 0.2, food); line(ctx, x + r * 0.2, y - r * 0.55, x + r * 1.15, y - r * 0.95, "#d8bd91", 1.5);
  line(ctx, x + r * 0.35, y - r * 0.48, x + r * 1.28, y - r * 0.83, "#d8bd91", 1.5);
}

function catSilhouette(ctx, x, y, s, color) {
  if (s < 3) s *= 64; // scenes pass a scale; 1 = a 64px-tall cat, base at y
  ellipse(ctx, x - s * 0.03, y - s * 0.31, s * 0.29, s * 0.24, color); circle(ctx, x + s * 0.17, y - s * 0.68, s * 0.2, color);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x + s * 0.04, y - s * 0.79); ctx.lineTo(x + s * 0.07, y - s);
  ctx.lineTo(x + s * 0.2, y - s * 0.82); ctx.moveTo(x + s * 0.2, y - s * 0.82); ctx.lineTo(x + s * 0.34, y - s * 0.98);
  ctx.lineTo(x + s * 0.36, y - s * 0.69); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - s * 0.24, y - s * 0.24); ctx.bezierCurveTo(x - s * 0.62, y - s * 0.12, x - s * 0.53, y - s * 0.57, x - s * 0.32, y - s * 0.43);
  ctx.strokeStyle = color;
  ctx.lineWidth = s * 0.09;
  ctx.lineCap = "round";
  ctx.stroke(); ellipse(ctx, x + s * 0.17, y - s * 0.64, s * 0.035, s * 0.025, "#efbd62"); ellipse(ctx, x + s * 0.29, y - s * 0.64, s * 0.035, s * 0.025, "#efbd62");
}

function waterSparkle(ctx, x, y, w, count, seed, t, color) {
  for (let i = 0; i < count; i++) {
    const u = hash(seed + i * 4.73);
    const yy = y + (hash(seed + i * 8.29) - 0.5) * 10;
    const len = 3 + hash(seed + i * 2.91) * 12;
    ctx.globalAlpha = 0.18 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2 + i));
    line(ctx, x + u * w, yy, x + u * w + len, yy, color, 1);
  }
  ctx.globalAlpha = 1;
}

function roofTiles(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + w * 0.08, y + h * 0.2);
  ctx.quadraticCurveTo(x + w * 0.5, y - h * 0.25, x + w * 0.92, y + h * 0.2); ctx.lineTo(x + w, y + h);
  ctx.quadraticCurveTo(x + w * 0.96, y + h * 0.82, x + w * 0.91, y + h * 0.68); ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.15, x + w * 0.09, y + h * 0.68);
  ctx.quadraticCurveTo(x + w * 0.04, y + h * 0.82, x, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(238,201,151,0.27)";
  ctx.lineWidth = 1;
  for (let i = 1; i < 8; i++) {
    const tx = x + w * i / 8;
    ctx.beginPath(); ctx.arc(tx, y + h * 0.7, w * 0.18, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
  }
  line(ctx, x - 4, y + h * 0.91, x + w * 0.04, y + h * 0.68, color, 4); line(ctx, x + w * 0.96, y + h * 0.68, x + w + 4, y + h * 0.91, color, 4);
}

function drawNightMarket(ctx, variant, t) {
  const altered = variant === 1;
  const warm = "#ffb84d";
  const cream = "#fff3d6";
  const coral = "#ff6b57";
  const teal = "#2ec4b6";

  ctx.save();

  const sky = ctx.createLinearGradient(0, 0, 0, 330);
  sky.addColorStop(0, "#1b2340");
  sky.addColorStop(0.58, "#302642");
  sky.addColorStop(1, "#583746");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 588, 500);

  starField(ctx, 588, 270, 58, 19, 0.76);
  glow(ctx, 104, 224, 114, "rgba(255,184,77,0.12)", "rgba(255,184,77,0)"); glow(ctx, 319, 226, 122, "rgba(255,107,87,0.10)", "rgba(255,107,87,0)");
  glow(ctx, 496, 231, 106, "rgba(46,196,182,0.10)", "rgba(46,196,182,0)");

  ctx.fillStyle = "#20243c";
  ctx.beginPath(); ctx.moveTo(0, 191); ctx.lineTo(25, 191);
  ctx.lineTo(25, 164); ctx.lineTo(43, 145); ctx.lineTo(61, 164);
  ctx.lineTo(61, 191); ctx.lineTo(91, 191); ctx.lineTo(91, 153);
  ctx.lineTo(120, 127); ctx.lineTo(149, 153); ctx.lineTo(149, 191);
  ctx.lineTo(185, 191); ctx.lineTo(185, 166); ctx.lineTo(204, 148);
  ctx.lineTo(223, 166); ctx.lineTo(223, 191); ctx.lineTo(257, 191);
  ctx.lineTo(257, 143); ctx.lineTo(289, 114); ctx.lineTo(321, 143);
  ctx.lineTo(321, 191); ctx.lineTo(348, 191); ctx.lineTo(348, 162);
  ctx.lineTo(372, 138); ctx.lineTo(396, 162); ctx.lineTo(396, 191);
  ctx.lineTo(432, 191); ctx.lineTo(432, 151); ctx.lineTo(460, 126);
  ctx.lineTo(488, 151); ctx.lineTo(488, 191); ctx.lineTo(521, 191);
  ctx.lineTo(521, 164); ctx.lineTo(540, 145); ctx.lineTo(559, 164);
  ctx.lineTo(559, 191); ctx.lineTo(588, 191); ctx.lineTo(588, 236);
  ctx.lineTo(0, 236); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#29263e";
  ctx.fillRect(0, 191, 588, 63);
  const windows = [
    [34, 176], [72, 206], [105, 168], [136, 207], [197, 184],
    [236, 209], [273, 156], [300, 183], [359, 183], [384, 204],
    [447, 171], [475, 201], [531, 180], [565, 205]
  ];
  windows.forEach((p, i) => {
    ctx.fillStyle = i % 3 === 0 ? "rgba(255,184,77,0.68)" : "rgba(255,225,163,0.43)";
    ctx.fillRect(p[0], p[1], 7, 11);
  });

  roofTiles(ctx, 0, 215, 588, 27, "#353047"); roofTiles(ctx, 16, 184, 134, 15, "#302c45"); roofTiles(ctx, 246, 180, 156, 16, "#302c45");
  roofTiles(ctx, 430, 181, 142, 16, "#302c45");

  ctx.strokeStyle = "rgba(255,243,214,0.18)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 249); ctx.lineTo(588, 249);
  ctx.stroke();

  bunting(ctx, 30, 38, 558, 38, 46, 13, [coral, "#f0c56c", teal, "#a887c8", cream]); stringLights(ctx, 28, 55, 560, 24, 17, [warm, coral, teal, cream], t);

  ctx.save(); ctx.translate(268, 72);
  ctx.fillStyle = altered ? teal : "#e9564c";
  ctx.beginPath(); ctx.moveTo(-27, -29); ctx.lineTo(27, -29);
  ctx.lineTo(23, 2); ctx.lineTo(0, 29); ctx.lineTo(-23, 2);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,243,214,0.75)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  if (altered) {
    circle(ctx, -12, -13, 3.1, cream); circle(ctx, 5, -16, 3.1, cream); circle(ctx, 15, -3, 3.1, cream);
    circle(ctx, -4, 1, 3.1, cream); circle(ctx, -14, 12, 3.1, cream); circle(ctx, 8, 14, 3.1, cream);
  } else {
    ctx.fillStyle = "rgba(255,243,214,0.92)";
    ctx.fillRect(-24, -7, 48, 9);
  }
  ctx.restore();

  glow(ctx, 512, 64, 55, "rgba(255,214,132,0.30)", "rgba(255,214,132,0)");
  if (altered) {
    circle(ctx, 512, 64, 25, "#fff0c9"); circle(ctx, 503, 56, 4.2, "rgba(221,197,151,0.72)"); circle(ctx, 520, 70, 5.1, "rgba(221,197,151,0.72)");
  } else {
    circle(ctx, 512, 64, 25, "#ffd989"); circle(ctx, 520, 55, 21, "#1b2340"); circle(ctx, 501, 42, 1.4, "#fff3d6");
    circle(ctx, 536, 76, 1.3, "#fff3d6");
  }

  drawLantern(ctx, 118, 96, 34, altered ? "#1fa8a0" : "#e64533", altered ? "#fff3d6" : "#f6c66b", "福", t, 0.7); line(ctx, 118, 57, 118, 64, "#e9bd77", 2);
  glow(ctx, 118, 111, 72, "rgba(255,184,77,0.24)", "rgba(255,184,77,0)");

  ctx.fillStyle = "#392c40";
  ctx.fillRect(0, 246, 588, 254);

  glow(ctx, 127, 309, 132, "rgba(255,166,75,0.28)", "rgba(255,166,75,0)"); glow(ctx, 312, 309, 132, "rgba(255,107,87,0.23)", "rgba(255,107,87,0)");
  glow(ctx, 487, 312, 116, "rgba(255,184,77,0.22)", "rgba(255,184,77,0)");

  line(ctx, 34, 256, 34, 444, "#4a3543", 8); line(ctx, 218, 256, 218, 444, "#4a3543", 8); line(ctx, 226, 256, 226, 444, "#4a3543", 8);
  line(ctx, 406, 256, 406, 444, "#4a3543", 8); line(ctx, 414, 256, 414, 444, "#4a3543", 8); line(ctx, 568, 256, 568, 444, "#4a3543", 8);

  awning(ctx, 27, 254, 197, 44, "#d9554e", "#f4bf70"); awning(ctx, 219, 254, 195, 44, "#4d8e91", "#f0c36f"); awning(ctx, 407, 254, 170, 44, "#b34f58", "#f3b963");

  ctx.fillStyle = "#683c43";
  ctx.fillRect(34, 297, 184, 10); ctx.fillRect(226, 297, 180, 10); ctx.fillRect(414, 297, 154, 10);
  ctx.fillStyle = "#875046";
  ctx.fillRect(40, 307, 172, 53); ctx.fillRect(232, 307, 168, 53); ctx.fillRect(420, 307, 142, 53);

  signBoard(ctx, 68, 213, 86, 37, "面", "#49384a", "#ffe7ad", 22, false); signBoard(ctx, 278, 213, 94, 37, "夜市", "#49384a", "#ffe7ad", 21, false);
  signBoard(ctx, 465, 109, 54, 118, altered ? "酒" : "茶", "#4b3746", "#ffe7ad", 28, true);

  line(ctx, 110, 250, 110, 258, "#d9a85e", 2); line(ctx, 325, 250, 325, 258, "#d9a85e", 2); line(ctx, 492, 227, 492, 255, "#d9a85e", 2);

  circle(ctx, 54, 276, 5, warm); circle(ctx, 198, 276, 5, "#fff0be"); circle(ctx, 244, 276, 5, "#ffcf76");
  circle(ctx, 389, 276, 5, "#ffe8b0"); circle(ctx, 432, 276, 5, warm); circle(ctx, 550, 276, 5, "#ffe8b0");
  glow(ctx, 54, 279, 21, "rgba(255,184,77,0.25)", "rgba(255,184,77,0)"); glow(ctx, 389, 279, 20, "rgba(255,243,214,0.20)", "rgba(255,243,214,0)");
  glow(ctx, 550, 279, 20, "rgba(255,184,77,0.23)", "rgba(255,184,77,0)");

  drawLantern(ctx, 46, 310, 15, "#d94c43", "#f4c86b", "", t, 1.1); drawLantern(ctx, 211, 313, 14, "#e65a46", "#ffe0a0", "", t, 1.7);
  drawLantern(ctx, 238, 311, 14, "#2e9f99", "#f4d27d", "", t, 0.4); drawLantern(ctx, 398, 312, 15, "#d9534e", "#f4c86b", "", t, 1.4);
  drawLantern(ctx, 425, 312, 14, "#df684b", "#f4d27d", "", t, 0.9); drawLantern(ctx, 558, 312, 15, "#2b9a96", "#f4c86b", "", t, 2.1);

  ctx.fillStyle = "#d6a45f";
  ctx.fillRect(42, 360, 170, 12);
  ctx.fillStyle = "#815046";
  ctx.fillRect(47, 372, 160, 37);
  ctx.fillStyle = "#d6a45f";
  ctx.fillRect(233, 360, 166, 12);
  ctx.fillStyle = "#815046";
  ctx.fillRect(238, 372, 156, 37);
  ctx.fillStyle = "#d6a45f";
  ctx.fillRect(421, 360, 140, 12);
  ctx.fillStyle = "#815046";
  ctx.fillRect(426, 372, 130, 37);

  crate(ctx, 53, 330, 37, 31, "#9a6248"); jar(ctx, 104, 342, 12, "#86a28c", "#c7a36a"); jar(ctx, 130, 343, 10, "#d18c67", "#e1bc79");
  bowl(ctx, 189, 350, 17, "#d8b879", "#e5c27f");

  jar(ctx, 248, 342, 11, "#9db69b", "#ddbc76"); jar(ctx, 278, 341, 13, "#d99068", "#e9c278"); bowl(ctx, 310, 349, 17, "#b85e50", "#efd28d");
  crate(ctx, 374, 334, 27, 27, "#986044");

  jar(ctx, 438, 340, 12, "#82a393", "#d9b66f"); bowl(ctx, 473, 350, 18, "#d4ad74", "#e9d59e"); crate(ctx, 523, 332, 33, 29, "#986044");

  ctx.fillStyle = "#b87a4e";
  ctx.beginPath(); ctx.ellipse(164, 360, 46, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e3bd7a";
  ctx.beginPath(); ctx.ellipse(164, 355, 44, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#8d593f";
  rr(ctx, 120, 331, 88, 15, 5); ctx.fill();
  ctx.fillStyle = "#d7a96c";
  ctx.fillRect(123, 334, 82, 3);
  if (!altered) {
    rr(ctx, 122, 316, 84, 17, 5);
    ctx.fillStyle = "#b97a4d";
    ctx.fill();
    ctx.fillStyle = "#e2ba79";
    ctx.fillRect(125, 318, 78, 3); rr(ctx, 125, 301, 78, 17, 5);
    ctx.fillStyle = "#b97a4d";
    ctx.fill();
    ctx.fillStyle = "#e2ba79";
    ctx.fillRect(128, 303, 72, 3); circle(ctx, 164, 297, 5, "#e0bb7a");
  } else {
    rr(ctx, 122, 316, 84, 17, 5);
    ctx.fillStyle = "#b97a4d";
    ctx.fill();
    ctx.fillStyle = "#e2ba79";
    ctx.fillRect(125, 318, 78, 3); circle(ctx, 164, 311, 5, "#e0bb7a");
  }
  line(ctx, 124, 329, 204, 329, "#f1d08b", 2); line(ctx, 124, 314, 204, 314, "#f1d08b", 2); steam(ctx, 153, 294, t, 0.85);
  steam(ctx, 174, 292, t + 0.6, 0.75);

  ctx.save(); ctx.translate(360, 404); ctx.rotate(-0.08);
  ctx.fillStyle = altered ? "#e979a0" : "#f2cb65";
  rr(ctx, -39, -23, 78, 46, 5); ctx.fill();
  ctx.strokeStyle = "rgba(94,54,52,0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#4a3541";
  ctx.font = "bold 22px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(altered ? "$18" : "$12", 0, 1); ctx.restore(); line(ctx, 360, 379, 360, 382, "#493744", 2);

  ctx.fillStyle = "#5a3944";
  ctx.beginPath(); ctx.moveTo(430, 285); ctx.quadraticCurveTo(438, 265, 446, 285);
  ctx.lineTo(453, 294); ctx.lineTo(453, 312); ctx.quadraticCurveTo(438, 322, 423, 312);
  ctx.lineTo(423, 294); ctx.closePath(); ctx.fill();
  if (!altered) {
    catSilhouette(ctx, 438, 292, 1, "#261f32");
  }

  ctx.fillStyle = "#332a3d";
  ctx.fillRect(0, 429, 588, 71);
  ctx.fillStyle = "rgba(35,29,44,0.45)";
  ctx.fillRect(0, 447, 588, 53); ellipse(ctx, 112, 454, 106, 21, "rgba(255,176,92,0.15)"); ellipse(ctx, 323, 459, 120, 18, "rgba(255,125,86,0.12)");
  ellipse(ctx, 495, 450, 91, 24, "rgba(255,190,103,0.13)"); waterSparkle(ctx, 18, 445, 165, 14, 7, t, "rgba(255,216,151,0.55)");
  waterSparkle(ctx, 209, 456, 172, 12, 31, t, "rgba(255,170,118,0.48)"); waterSparkle(ctx, 408, 442, 167, 15, 53, t, "rgba(255,220,158,0.52)");

  crate(ctx, 8, 414, 43, 38, "#704b43"); crate(ctx, 535, 412, 45, 40, "#704b43");
  ctx.fillStyle = "#674641";
  ctx.fillRect(184, 421, 35, 8); ctx.fillRect(189, 429, 5, 24); ctx.fillRect(210, 429, 5, 24);
  ctx.fillRect(398, 423, 37, 8); ctx.fillRect(403, 431, 5, 22); ctx.fillRect(425, 431, 5, 22);

  person(ctx, 30, 500, 0.93, "#333349", "#29283e"); person(ctx, 87, 500, 1.02, "#5a3947", "#372b42"); person(ctx, 232, 500, 0.88, "#34484b", "#273140");
  person(ctx, 294, 500, 0.95, "#66444a", "#392f43"); person(ctx, 448, 500, 0.91, "#354448", "#293141"); person(ctx, 512, 500, 1.04, "#513b4c", "#302b40");
  person(ctx, 574, 500, 0.87, "#39404b", "#2a2e3d");

  ctx.restore();
}

function drawHarbor(ctx, variant, t) {
  const altered = variant === 1;
  const amber = "#ffb84d";
  const coral = "#ff6b57";
  const teal = "#2ec4b6";
  const cream = "#fff3d6";

  // Dusk sky
  const sky = ctx.createLinearGradient(0, 0, 0, 310);
  sky.addColorStop(0, "#173a4d");
  sky.addColorStop(0.48, "#376575");
  sky.addColorStop(0.78, "#c47b63");
  sky.addColorStop(1, "#f2a65a");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 588, 310);

  starField(ctx, 588, 300, 42, 73, 0.24);

  // Low sun and its soft halo
  glow(ctx, 149, 222, 72, "rgba(255,201,117,0.42)", "rgba(255,184,77,0)"); circle(ctx, 149, 222, 25, "#ffd18a"); circle(ctx, 149, 222, 19, "#f6b869");

  // Distant island silhouettes
  ctx.fillStyle = "#315566";
  ctx.beginPath(); ctx.moveTo(0, 264); ctx.quadraticCurveTo(52, 235, 106, 251);
  ctx.quadraticCurveTo(157, 218, 215, 252); ctx.quadraticCurveTo(260, 231, 315, 258); ctx.lineTo(315, 302);
  ctx.lineTo(0, 302); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#294d5b";
  ctx.beginPath(); ctx.moveTo(320, 270); ctx.quadraticCurveTo(376, 231, 431, 256);
  ctx.quadraticCurveTo(486, 220, 588, 259); ctx.lineTo(588, 304); ctx.lineTo(320, 304);
  ctx.closePath(); ctx.fill();

  // Tiny boats on the far water
  ctx.fillStyle = "#263f4a";
  ctx.beginPath(); ctx.moveTo(278, 276); ctx.lineTo(308, 276);
  ctx.lineTo(302, 282); ctx.lineTo(284, 282); ctx.closePath();
  ctx.fill(); line(ctx, 294, 250, 294, 276, "#263f4a", 2); ctx.beginPath();
  ctx.moveTo(292, 253); ctx.lineTo(280, 271); ctx.lineTo(292, 271);
  ctx.closePath(); ctx.fill();

  ctx.beginPath(); ctx.moveTo(407, 283); ctx.lineTo(432, 283);
  ctx.lineTo(427, 288); ctx.lineTo(412, 288); ctx.closePath();
  ctx.fill(); line(ctx, 421, 260, 421, 283, "#263f4a", 2); ctx.beginPath();
  ctx.moveTo(419, 263); ctx.lineTo(409, 279); ctx.lineTo(419, 279);
  ctx.closePath(); ctx.fill();

  // Sea
  const sea = ctx.createLinearGradient(0, 298, 0, 500);
  sea.addColorStop(0, "#236779");
  sea.addColorStop(0.45, "#14586b");
  sea.addColorStop(1, "#103f55");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 298, 588, 202);

  // Distant reflected sunset
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = "#ffc16e";
  ctx.beginPath(); ctx.moveTo(124, 298); ctx.lineTo(178, 298);
  ctx.lineTo(220, 500); ctx.lineTo(93, 500); ctx.closePath();
  ctx.fill(); ctx.restore();

  // Soft moving water glints
  waterSparkle(ctx, 18, 315, 550, 48, 13, t, "#b7e2d7"); waterSparkle(ctx, 86, 334, 380, 25, 29, t + 0.4, "#f3c27a");
  waterSparkle(ctx, 250, 362, 310, 19, 57, t + 0.8, "#82c8c0");

  // Gentle wave arcs
  for (let i = 0; i < 13; i += 1) {
    const x = (i * 57 + 12) % 570;
    const y = 320 + ((i * 31) % 156);
    const drift = Math.sin(t * 0.7 + i) * 2;
    ctx.beginPath(); ctx.ellipse(x + drift, y, 11 + (i % 3) * 4, 2.1, 0, 0, Math.PI);
    ctx.strokeStyle = "rgba(181,224,211,0.34)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Lighthouse rocks
  ctx.fillStyle = "#46545a";
  ctx.beginPath(); ctx.moveTo(13, 337); ctx.lineTo(28, 306);
  ctx.lineTo(49, 314); ctx.lineTo(62, 296); ctx.lineTo(81, 307);
  ctx.lineTo(103, 300); ctx.lineTo(119, 325); ctx.lineTo(112, 344);
  ctx.closePath(); ctx.fill(); ellipse(ctx, 62, 326, 54, 18, "#58605d");
  line(ctx, 20, 330, 100, 330, "#74736a", 2);

  // Lighthouse tower
  ctx.fillStyle = "#f5e3bd";
  ctx.beginPath(); ctx.moveTo(59, 129); ctx.lineTo(109, 129);
  ctx.lineTo(103, 306); ctx.lineTo(66, 306); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e96d5b";
  ctx.beginPath(); ctx.moveTo(62, 176); ctx.lineTo(107, 176);
  ctx.lineTo(105, 206); ctx.lineTo(64, 206); ctx.closePath();
  ctx.fill(); ctx.beginPath(); ctx.moveTo(65, 258);
  ctx.lineTo(104, 258); ctx.lineTo(103, 284); ctx.lineTo(66, 284);
  ctx.closePath(); ctx.fill(); line(ctx, 62, 129, 109, 129, "#fff3d6", 3);
  line(ctx, 68, 295, 102, 295, "#d6c8a7", 2);

  // Lighthouse gallery and lantern room
  rr(ctx, 55, 119, 59, 12, 3, "#334d55"); line(ctx, 58, 117, 111, 117, "#263f49", 3); rr(ctx, 66, 89, 36, 31, 4, "#31505b");
  rr(ctx, 70, 93, 28, 23, 2, altered ? "#53656a" : "#ffd07c"); line(ctx, 84, 93, 84, 116, "#344c55", 2); line(ctx, 70, 104, 98, 104, "#344c55", 2);
  ctx.fillStyle = "#394d55";
  ctx.beginPath(); ctx.moveTo(62, 91); ctx.lineTo(84, 75);
  ctx.lineTo(106, 91); ctx.closePath(); ctx.fill();
  rr(ctx, 74, 72, 20, 5, 2, "#e9c995"); circle(ctx, 84, 110, 4, altered ? "#364d56" : amber);
  if (!altered) {
    ctx.save();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = "#ffe1a0";
    ctx.beginPath(); ctx.moveTo(99, 96); ctx.lineTo(318, 184);
    ctx.lineTo(318, 218); ctx.lineTo(99, 114); ctx.closePath();
    ctx.fill(); ctx.restore(); glow(ctx, 84, 110, 22, "rgba(255,221,145,0.92)", "rgba(255,184,77,0)");
  }

  // Keeper's house beside the tower
  ctx.fillStyle = "#c98761";
  ctx.beginPath(); ctx.moveTo(150, 240); ctx.lineTo(196, 203);
  ctx.lineTo(245, 240); ctx.lineTo(239, 289); ctx.lineTo(157, 289);
  ctx.closePath(); ctx.fill(); rr(ctx, 158, 238, 79, 52, 2, "#dca171");
  ctx.fillStyle = "#6c5350";
  ctx.beginPath(); ctx.moveTo(145, 241); ctx.lineTo(196, 199);
  ctx.lineTo(251, 241); ctx.lineTo(242, 246); ctx.lineTo(196, 211);
  ctx.lineTo(153, 247); ctx.closePath(); ctx.fill();
  line(ctx, 166, 250, 230, 250, "#e8b18a", 2); rr(ctx, 181, 270, 30, 39, 2, "#704d48"); circle(ctx, 205, 290, 1.8, "#f4d09a");

  // Keeper's window, the fifth difference
  rr(ctx, 183, 258, 26, 28, 2, altered ? "#435762" : "#ffc36a"); line(ctx, 196, 258, 196, 286, "#5c4c49", 2); line(ctx, 183, 272, 209, 272, "#5c4c49", 2);
  if (!altered) {
    glow(ctx, 196, 272, 18, "rgba(255,197,101,0.36)", "rgba(255,184,77,0)");
  }

  // Harbor rocks behind the dock
  ellipse(ctx, 388, 321, 48, 15, "#45585a"); ellipse(ctx, 553, 319, 37, 13, "#465858"); circle(ctx, 368, 315, 12, "#56625e");
  circle(ctx, 420, 316, 15, "#52605d");

  // Pier posts and deck
  rr(ctx, 21, 363, 15, 100, 3, "#634c3c"); rr(ctx, 217, 360, 17, 101, 3, "#634c3c"); rr(ctx, 364, 356, 17, 111, 3, "#59493d");
  rr(ctx, 575, 347, 13, 116, 3, "#59493d");
  ctx.fillStyle = "#88684d";
  ctx.beginPath(); ctx.moveTo(0, 354); ctx.lineTo(385, 354);
  ctx.lineTo(385, 391); ctx.lineTo(0, 391); ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 7; i += 1) {
    const y = 357 + i * 5;
    line(ctx, 0, y, 384, y, i % 2 ? "#6d5542" : "#a17a56", 1.2);
  }
  for (let x = 12; x < 380; x += 48) {
    line(ctx, x, 356, x - 2, 389, "rgba(63,48,39,0.42)", 1);
  }

  // Pier rail along the distant edge
  line(ctx, 0, 350, 385, 350, "#bd9368", 4);
  for (let x = 28; x < 380; x += 54) {
    line(ctx, x, 350, x, 366, "#735740", 3);
  }

  // Boat hull
  ctx.fillStyle = "#70463b";
  ctx.beginPath(); ctx.moveTo(226, 345); ctx.lineTo(379, 345);
  ctx.lineTo(359, 386); ctx.quadraticCurveTo(300, 400, 250, 382); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ba7550";
  ctx.beginPath(); ctx.moveTo(240, 356); ctx.lineTo(369, 356);
  ctx.lineTo(354, 379); ctx.quadraticCurveTo(302, 391, 255, 377); ctx.closePath();
  ctx.fill(); line(ctx, 244, 364, 363, 364, "#e2a06b", 2); line(ctx, 253, 379, 355, 379, "#513e39", 2);

  // Mast and rigging
  line(ctx, 286, 57, 286, 349, "#654d3c", 7); line(ctx, 281, 64, 281, 346, "#b78a5c", 1.5); line(ctx, 286, 79, 232, 348, "#e6d6b8", 1.5);
  line(ctx, 291, 91, 379, 347, "#e6d6b8", 1.5); line(ctx, 286, 73, 339, 344, "#80634b", 1); line(ctx, 232, 348, 286, 349, "#c6a47b", 2);

  // Sail, with one broad stripe that changes color
  ctx.fillStyle = "#fff0cf";
  ctx.beginPath(); ctx.moveTo(279, 91); ctx.lineTo(279, 270);
  ctx.lineTo(229, 322); ctx.quadraticCurveTo(245, 245, 279, 91); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = altered ? teal : coral;
  ctx.beginPath(); ctx.moveTo(252, 207); ctx.lineTo(273, 146);
  ctx.lineTo(273, 210); ctx.lineTo(244, 280); ctx.closePath();
  ctx.fill(); line(ctx, 279, 91, 229, 322, "#d8c9a8", 1.5); line(ctx, 279, 270, 229, 322, "#d8c9a8", 1.5);
  line(ctx, 286, 96, 345, 311, "#d8c9a8", 1.5);
  ctx.fillStyle = "#f6e5c2";
  ctx.beginPath(); ctx.moveTo(290, 122); ctx.lineTo(340, 285);
  ctx.lineTo(290, 255); ctx.closePath(); ctx.fill();

  // Deck details: net, crates, and rope
  crate(ctx, 264, 333, 27, 20, "#966847"); crate(ctx, 299, 337, 26, 18, "#a7774d"); line(ctx, 264, 335, 291, 351, "#d2b38a", 1.4);
  line(ctx, 291, 335, 265, 351, "#d2b38a", 1.4); line(ctx, 325, 342, 346, 342, "#e7cfaa", 2); line(ctx, 327, 347, 347, 347, "#e7cfaa", 1.5);
  circle(ctx, 348, 346, 3, "#d7b78a");

  // Boat name board, the sixth difference
  signBoard(
    ctx,
    288,
    357,
    84,
    27,
    altered ? "浪花" : "潮汐",
    "#513d36",
    cream,
    17,
    false
  );
  line(ctx, 289, 357, 371, 357, "#d19a67", 2);

  // Stern lantern
  line(ctx, 370, 337, 370, 352, "#493d38", 2); drawLantern(ctx, 370, 359, 8, "#f5a94e", "#704d3b", "花", t, 1.2);

  // Three small gulls shared by both versions
  for (let i = 0; i < 3; i += 1) {
    const gx = 224 + i * 88;
    const gy = 76 + (i % 2) * 27 + Math.sin(t * 0.9 + i) * 1.5;
    ctx.save(); ctx.translate(gx, gy);
    ctx.strokeStyle = "#f8ead0";
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-13, 2); ctx.quadraticCurveTo(-7, -7, 0, 0);
    ctx.quadraticCurveTo(7, -8, 13, 1); ctx.stroke(); ctx.restore();
  }

  // Special gull at the right, the third difference
  if (!altered) {
    const gullBob = Math.sin(t * 1.1) * 2;
    ctx.save(); ctx.translate(452, 84 + gullBob);
    ctx.strokeStyle = "#fff3d6";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-27, 9); ctx.quadraticCurveTo(-17, -14, -3, -1);
    ctx.quadraticCurveTo(0, 3, 3, -1); ctx.quadraticCurveTo(17, -16, 27, 8); ctx.stroke();
    ctx.restore();
  }

  // Stall and pier structure on the right
  rr(ctx, 423, 255, 151, 105, 3, "#72533f"); rr(ctx, 430, 266, 138, 88, 2, "#bd8b5d"); line(ctx, 438, 260, 438, 355, "#594638", 4);
  line(ctx, 561, 260, 561, 355, "#594638", 4); line(ctx, 424, 311, 574, 311, "#886346", 3);

  // Stall roof and striped awning
  ctx.fillStyle = "#51483f";
  ctx.beginPath(); ctx.moveTo(414, 223); ctx.lineTo(582, 223);
  ctx.lineTo(568, 241); ctx.lineTo(430, 241); ctx.closePath();
  ctx.fill(); awning(ctx, 423, 230, 150, 35, "#f1d7ad", "#df725d"); line(ctx, 419, 264, 577, 264, "#684d3d", 4);

  // Sign with a fish icon
  signBoard(ctx, 458, 208, 84, 54, "", "#543f39", cream, 16, false); rr(ctx, 462, 212, 76, 46, 3, "#634943");
  if (!altered) {
    // Coral fish facing left
    ellipse(ctx, 499, 234, 20, 12, coral);
    ctx.fillStyle = coral;
    ctx.beginPath(); ctx.moveTo(519, 234); ctx.lineTo(534, 223);
    ctx.lineTo(534, 245); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(497, 223); ctx.lineTo(506, 216);
    ctx.lineTo(510, 226); ctx.closePath(); ctx.fill();
    circle(ctx, 486, 231, 2.1, "#fff3d6"); circle(ctx, 486, 231, 0.9, "#34444a");
  } else {
    // Teal fish facing right
    ellipse(ctx, 501, 234, 20, 12, teal);
    ctx.fillStyle = teal;
    ctx.beginPath(); ctx.moveTo(481, 234); ctx.lineTo(466, 223);
    ctx.lineTo(466, 245); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(503, 223); ctx.lineTo(494, 216);
    ctx.lineTo(490, 226); ctx.closePath(); ctx.fill();
    circle(ctx, 514, 231, 2.1, "#fff3d6"); circle(ctx, 514, 231, 0.9, "#34444a");
  }

  // Stall counter and fish goods
  rr(ctx, 426, 302, 145, 13, 2, "#694b39"); line(ctx, 433, 306, 563, 306, "#c28d5d", 2); bowl(ctx, 470, 295, 18, "#d5a66f", "#97c1b2");
  bowl(ctx, 514, 294, 19, "#cf9764", "#e2d6b4"); jar(ctx, 546, 287, 10, "#83b9ae", "#d6c497"); line(ctx, 444, 294, 459, 294, "#e7d1a8", 2);
  line(ctx, 445, 298, 458, 298, "#e7d1a8", 1.3);

  // Hanging stall lanterns
  line(ctx, 455, 264, 455, 279, "#503f37", 2); drawLantern(ctx, 455, 286, 8, "#f5a94e", "#704d3b", "月", t, 2.1); line(ctx, 542, 264, 542, 278, "#503f37", 2);
  drawLantern(ctx, 542, 285, 8, "#f5a94e", "#704d3b", "灯", t, 2.7);

  // Stall crates below the counter
  crate(ctx, 437, 323, 35, 29, "#926847"); crate(ctx, 479, 326, 31, 26, "#a5774f"); crate(ctx, 519, 320, 42, 32, "#8f6347");
  line(ctx, 439, 324, 470, 351, "#d4b288", 1.3); line(ctx, 470, 324, 439, 351, "#d4b288", 1.3); line(ctx, 522, 321, 558, 351, "#d0ad83", 1.3);
  line(ctx, 558, 321, 522, 351, "#d0ad83", 1.3);

  // String lights connecting lighthouse, mast, and stall
  stringLights(ctx, 108, 123, 285, 81, 24, 8, ["#ffc66e", "#ffdca0", "#ff9475"], t); stringLights(ctx, 286, 81, 471, 207, 23, 9, ["#ffc66e", "#ffdca0", "#ff9475"], t);
  bunting(ctx, 386, 199, 574, 207, 11, 7, ["#f4d7ac", "#e67861", "#79b7aa"]);

  // Buoy ripples and reflection
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath(); ctx.ellipse(512, 439 + i * 8, 28 + i * 10, 3.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(190,225,211,${0.45 - i * 0.1})`;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Floating buoy, the eighth difference
  ctx.save(); ctx.translate(512, 410);
  ctx.fillStyle = "#ead8b8";
  ctx.beginPath(); ctx.moveTo(-15, -23); ctx.quadraticCurveTo(-23, -9, -19, 14);
  ctx.quadraticCurveTo(-17, 28, 0, 30); ctx.quadraticCurveTo(17, 28, 19, 14); ctx.quadraticCurveTo(23, -9, 15, -23);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = altered ? teal : "#e9564d";
  ctx.beginPath(); ctx.moveTo(-19, -9); ctx.lineTo(19, -9);
  ctx.lineTo(20, 4); ctx.lineTo(-20, 4); ctx.closePath();
  ctx.fill(); ctx.beginPath(); ctx.moveTo(-17, 16);
  ctx.lineTo(17, 16); ctx.lineTo(12, 26); ctx.quadraticCurveTo(0, 32, -12, 26);
  ctx.closePath(); ctx.fill(); rr(ctx, -8, -31, 16, 7, 2, "#d4c29f");
  circle(ctx, 0, -34, 4, "#9d886b"); ctx.restore();

  // Foreground pier extension
  ctx.fillStyle = "#795b43";
  ctx.beginPath(); ctx.moveTo(0, 391); ctx.lineTo(390, 391);
  ctx.lineTo(438, 500); ctx.lineTo(0, 500); ctx.closePath();
  ctx.fill();
  for (let i = 0; i < 11; i += 1) {
    const y = 397 + i * 10;
    const endX = 386 + i * 4;
    line(ctx, 0, y, endX, y + 4, i % 2 ? "#634b3b" : "#9b7653", 1.3);
  }
  for (let x = 24; x < 400; x += 49) {
    line(ctx, x, 393, x + 15, 499, "rgba(58,45,37,0.42)", 1);
  }

  // Pier edge trim and mooring rope
  line(ctx, 0, 391, 392, 391, "#c19a6b", 4); ctx.beginPath(); ctx.moveTo(29, 383);
  ctx.bezierCurveTo(63, 374, 76, 400, 45, 405); ctx.bezierCurveTo(15, 409, 30, 429, 59, 423);
  ctx.strokeStyle = "#d2b184";
  ctx.lineWidth = 3;
  ctx.stroke(); circle(ctx, 29, 383, 3, "#d2b184");

  // Barrel cluster, the seventh difference
  const barrelXs = altered ? [115, 159] : [93, 137, 181];
  for (let i = 0; i < barrelXs.length; i += 1) {
    const bx = barrelXs[i];
    const by = 393 + (i === 1 ? 0 : 5);
    ctx.fillStyle = "#a4774e";
    ctx.beginPath(); ctx.moveTo(bx - 18, by - 24); ctx.quadraticCurveTo(bx - 23, by - 12, bx - 21, by + 25);
    ctx.quadraticCurveTo(bx, by + 33, bx + 21, by + 25); ctx.quadraticCurveTo(bx + 23, by - 12, bx + 18, by - 24); ctx.closePath();
    ctx.fill(); ellipse(ctx, bx, by - 23, 18, 6, "#c18e5a"); ellipse(ctx, bx, by - 23, 13, 3.4, "#73533d");
    rr(ctx, bx - 22, by - 13, 44, 5, 2, "#493f39"); rr(ctx, bx - 22, by + 13, 44, 5, 2, "#493f39"); line(ctx, bx - 8, by - 18, bx - 8, by + 25, "#c18c58", 1.5);
    line(ctx, bx + 8, by - 18, bx + 8, by + 25, "#855d3f", 1.4);
  }

  // Additional pier crates and net bundle
  crate(ctx, 236, 414, 47, 38, "#956b49"); crate(ctx, 290, 422, 39, 31, "#aa7951"); line(ctx, 238, 416, 280, 450, "#d1ad81", 1.5);
  line(ctx, 280, 416, 238, 450, "#d1ad81", 1.5); line(ctx, 293, 424, 328, 451, "#d1ad81", 1.3); line(ctx, 328, 424, 293, 451, "#d1ad81", 1.3);
  ellipse(ctx, 348, 423, 26, 10, "#59665b"); line(ctx, 324, 423, 370, 423, "#b99c72", 2); line(ctx, 329, 417, 367, 429, "#b99c72", 1.2);
  line(ctx, 329, 429, 367, 417, "#b99c72", 1.2);

  // Fisher silhouettes away from the marked details
  person(ctx, 64, 486, 0.9, "#315260", "#4a4b48"); person(ctx, 210, 491, 0.88, "#694d45", "#3d494b");

  // A few dockside jars
  jar(ctx, 45, 448, 11, "#789d91", "#c5ad82"); jar(ctx, 186, 444, 9, "#9bb6a3", "#c7a574");

  // Soft foreground water sparkle along the pier edge
  waterSparkle(ctx, 382, 393, 205, 20, 91, t + 1.2, "#b9dfd1");
}

function drawTemple(ctx, variant, t) {
  const v = variant === 1;
  const sky = ctx.createLinearGradient(0, 0, 0, 500);
  sky.addColorStop(0, "#241a3d");
  sky.addColorStop(0.58, "#4a2b4d");
  sky.addColorStop(1, "#30263f");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 588, 500);

  starField(ctx, 588, 280, 58, 73, 0.75);
  glow(ctx, 294, 174, 190, "rgba(255,184,77,.20)", "rgba(255,184,77,0)"); glow(ctx, 96, 154, 88, "rgba(255,107,87,.16)", "rgba(255,107,87,0)");
  glow(ctx, 492, 166, 82, "rgba(255,184,77,.14)", "rgba(255,184,77,0)");

  ctx.fillStyle = "#342943";
  ctx.beginPath(); ctx.moveTo(0, 218); ctx.lineTo(0, 178);
  ctx.lineTo(58, 129); ctx.lineTo(112, 180); ctx.lineTo(170, 138);
  ctx.lineTo(235, 202); ctx.lineTo(309, 147); ctx.lineTo(370, 192);
  ctx.lineTo(447, 132); ctx.lineTo(518, 190); ctx.lineTo(588, 145);
  ctx.lineTo(588, 233); ctx.closePath(); ctx.fill();

  ctx.fillStyle = "#293442";
  ctx.beginPath(); ctx.moveTo(0, 233); ctx.lineTo(0, 204);
  ctx.lineTo(83, 166); ctx.lineTo(145, 218); ctx.lineTo(218, 172);
  ctx.lineTo(291, 224); ctx.lineTo(367, 177); ctx.lineTo(440, 224);
  ctx.lineTo(520, 174); ctx.lineTo(588, 218); ctx.lineTo(588, 245);
  ctx.closePath(); ctx.fill();

  for (let i = 0; i < 7; i++) {
    const x = i < 4 ? 12 + i * 26 : 474 + (i - 4) * 28;
    const y = 210 + (i % 3) * 8;
    ctx.fillStyle = "#182837";
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 16, y + 43);
    ctx.lineTo(x + 15, y + 43); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 3, y + 25, 6, 22); ctx.beginPath(); ctx.moveTo(x, y + 15);
    ctx.lineTo(x - 18, y + 47); ctx.lineTo(x + 17, y + 47); ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "#514055";
  ctx.fillRect(0, 386, 588, 114);
  ctx.fillStyle = "#69505a";
  ctx.beginPath(); ctx.moveTo(0, 399); ctx.lineTo(588, 399);
  ctx.lineTo(588, 500); ctx.lineTo(0, 500); ctx.closePath();
  ctx.fill();

  glow(ctx, 292, 410, 210, "rgba(255,184,77,.22)", "rgba(255,184,77,0)"); glow(ctx, 112, 404, 104, "rgba(255,107,87,.19)", "rgba(255,107,87,0)");
  glow(ctx, 499, 408, 110, "rgba(46,196,182,.15)", "rgba(46,196,182,0)");

  ctx.fillStyle = "#263a49";
  ctx.fillRect(164, 187, 260, 150);
  ctx.fillStyle = "#362c41";
  ctx.fillRect(176, 198, 236, 133);
  ctx.fillStyle = "#8f3c36";
  ctx.fillRect(193, 207, 18, 126); ctx.fillRect(377, 207, 18, 126); ctx.fillRect(230, 207, 14, 115);
  ctx.fillRect(344, 207, 14, 115);
  ctx.fillStyle = "#ffbd68";
  ctx.fillRect(214, 221, 162, 112);
  ctx.fillStyle = "#572f3b";
  ctx.fillRect(225, 232, 140, 101);
  ctx.fillStyle = "#ffb84d";
  ctx.fillRect(241, 245, 108, 88);
  ctx.fillStyle = "#66323a";
  ctx.fillRect(251, 253, 88, 80);
  ctx.fillStyle = "#ffc66f";
  ctx.fillRect(260, 262, 70, 71); glow(ctx, 294, 286, 72, "rgba(255,184,77,.60)", "rgba(255,184,77,0)");

  for (let i = 0; i < 4; i++) {
    const y = 333 + i * 13;
    const inset = i * 15;
    ctx.fillStyle = i % 2 ? "#77808d" : "#9298a5";
    ctx.beginPath(); ctx.moveTo(236 - inset, y); ctx.lineTo(352 + inset, y);
    ctx.lineTo(362 + inset, y + 9); ctx.lineTo(226 - inset, y + 9); ctx.closePath();
    ctx.fill(); line(ctx, 229 - inset, y + 9, 359 + inset, y + 9, "#c1a18a", 2);
  }

  ctx.fillStyle = "#344c59";
  ctx.beginPath(); ctx.moveTo(148, 190); ctx.lineTo(176, 144);
  ctx.lineTo(276, 125); ctx.lineTo(294, 120); ctx.lineTo(312, 125);
  ctx.lineTo(412, 144); ctx.lineTo(440, 190); ctx.lineTo(416, 190);
  ctx.lineTo(399, 167); ctx.lineTo(294, 146); ctx.lineTo(189, 167);
  ctx.lineTo(172, 190); ctx.closePath(); ctx.fill();
  roofTiles(ctx, 164, 142, 260, 42, "#2e4a5a"); line(ctx, 148, 190, 440, 190, "#a16a55", 5); line(ctx, 160, 177, 428, 177, "#57727a", 2);
  circle(ctx, 177, 147, 4, "#ffb84d"); circle(ctx, 411, 147, 4, "#ffb84d"); line(ctx, 176, 144, 166, 129, "#a16a55", 4);
  line(ctx, 412, 144, 422, 129, "#a16a55", 4); circle(ctx, 166, 128, 4, "#ffb84d"); circle(ctx, 422, 128, 4, "#ffb84d");

  signBoard(ctx, 253, 157, 82, 30, "庙会", "#6c302f", "#fff3d6", 19, false); line(ctx, 252, 157, 252, 145, "#e1ad68", 3); line(ctx, 336, 157, 336, 145, "#e1ad68", 3);
  circle(ctx, 294, 164, 3, "#ffb84d"); drawLantern(ctx, 211, 199, 15, "#d94137", "#ffcf78", "福", t, 0.2);
  drawLantern(ctx, 377, 199, 15, "#d94137", "#ffcf78", "福", t, 0.8);

  ctx.fillStyle = "#634149";
  ctx.fillRect(225, 43, 138, 8);
  ctx.fillStyle = "#b57856";
  ctx.fillRect(231, 39, 126, 4); line(ctx, 245, 51, 245, 68, "#d9a86d", 3); line(ctx, 343, 51, 343, 68, "#d9a86d", 3);
  ctx.fillStyle = "#c98a4b";
  ctx.beginPath(); ctx.moveTo(267, 77); ctx.lineTo(275, 66);
  ctx.lineTo(313, 66); ctx.lineTo(321, 77); ctx.lineTo(316, 105);
  ctx.lineTo(306, 114); ctx.lineTo(282, 114); ctx.lineTo(272, 105);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#88604c";
  ctx.fillRect(277, 72, 34, 4);
  ctx.fillStyle = "#c18d58";
  ctx.fillRect(273, 78, 42, 5); ellipse(ctx, 294, 104, 20, 7, "#6b483f"); line(ctx, 284, 84, 284, 99, "#c99a65", 2);
  line(ctx, 294, 82, 294, 101, "#c99a65", 2); line(ctx, 304, 84, 304, 99, "#c99a65", 2); circle(ctx, 294, 112, 4, "#ffb84d");
  line(ctx, 294, 113, 294, 126, "#d7aa69", 3);
  ctx.fillStyle = v ? "#2ec4b6" : "#d94137";
  ctx.beginPath(); ctx.moveTo(294, 122); ctx.bezierCurveTo(278, 132, 285, 143, 292, 151);
  ctx.lineTo(298, 145); ctx.bezierCurveTo(290, 138, 291, 133, 301, 126); ctx.closePath();
  ctx.fill();

  line(ctx, 452, 97, 464, 137, "#d7aa69", 1.5);
  ctx.fillStyle = v ? "#2ec4b6" : "#e84e47";
  ctx.beginPath(); ctx.moveTo(452, 42); ctx.lineTo(480, 70);
  ctx.lineTo(452, 98); ctx.lineTo(424, 70); ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#ffd179";
  ctx.lineWidth = 2;
  ctx.stroke(); circle(ctx, 452, 70, 8, v ? "#fff3d6" : "#ffb84d"); line(ctx, 452, 98, 448, 116, "#d8b37c", 2);
  line(ctx, 448, 116, 454, 132, "#d8b37c", 2); line(ctx, 454, 132, 448, 147, "#d8b37c", 2);
  for (let i = 0; i < 3; i++) {
    const yy = 111 + i * 11;
    const xx = i % 2 ? 451 : 447;
    line(ctx, xx, yy, xx + 7, yy + 5, i === 1 ? "#ff6b57" : "#ffb84d", 2); line(ctx, xx + 7, yy + 5, xx + 13, yy, i === 1 ? "#ff6b57" : "#ffb84d", 2);
  }

  line(ctx, 63, 116, 82, 116, "#765044", 5); line(ctx, 82, 116, 82, 125, "#d5a669", 2);
  drawLantern(ctx, 96, 150, 32, v ? "#7050a4" : "#d94137", v ? "#fff3d6" : "#ffcf78", "春", t, 0.5); line(ctx, 96, 183, 96, 195, "#e0b872", 2);

  signBoard(ctx, 466, 116, 52, 124, v ? "禄" : "福", "#a13b35", "#fff3d6", 37, true); line(ctx, 467, 117, 517, 117, "#e9b96f", 3);
  line(ctx, 467, 240, 517, 240, "#e9b96f", 3); line(ctx, 479, 109, 479, 116, "#e9b96f", 2); line(ctx, 505, 109, 505, 116, "#e9b96f", 2);
  circle(ctx, 479, 108, 3, "#ffb84d"); circle(ctx, 505, 108, 3, "#ffb84d");

  awning(ctx, 10, 276, 164, 48, "#a83936", "#f2ab61"); line(ctx, 18, 324, 18, 400, "#70463f", 5); line(ctx, 166, 324, 166, 400, "#70463f", 5);
  stringLights(ctx, 19, 280, 165, 280, 12, 7, ["#ffb84d", "#ff6b57", "#fff3d6"], t);
  ctx.fillStyle = "#70463f";
  ctx.fillRect(33, 327, 116, 7);
  ctx.fillStyle = "#b47a52";
  ctx.fillRect(42, 334, 98, 43);
  ctx.fillStyle = "#532f39";
  ctx.fillRect(48, 341, 86, 32);
  for (let i = 0; i < 5; i++) {
    const x = 55 + i * 18;
    ctx.fillStyle = i % 2 ? "#e49a5d" : "#c87450";
    ctx.fillRect(x, 342, 9, 29);
  }

  ctx.fillStyle = "#754b43";
  ctx.fillRect(108, 381, 83, 9); ctx.fillRect(116, 390, 7, 27); ctx.fillRect(177, 390, 7, 27);
  ctx.fillStyle = "#a95945";
  ctx.fillRect(117, 370, 66, 12); ellipse(ctx, 150, 370, 46, 46, "#8f3d3b"); ellipse(ctx, 150, 368, 39, 39, "#d94d42");
  if (v) {
    ctx.fillStyle = "#fff3d6";
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const r = i % 2 ? 11 : 24;
      const x = 150 + Math.cos(a) * r;
      const y = 368 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  } else {
    ellipse(ctx, 150, 368, 25, 25, "#fff3d6"); ellipse(ctx, 150, 368, 20, 20, "#d94d42");
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      circle(ctx, 150 + Math.cos(a) * 34, 368 + Math.sin(a) * 34, 2.4, "#ffcf78");
    }
  }
  line(ctx, 118, 372, 182, 372, "#f2c678", 2);

  awning(ctx, 438, 270, 140, 46, "#327b78", "#e4a95e"); line(ctx, 444, 316, 444, 399, "#70463f", 5); line(ctx, 572, 316, 572, 399, "#70463f", 5);
  stringLights(ctx, 445, 273, 572, 273, 11, 6, ["#ffb84d", "#fff3d6", "#ff6b57"], t);
  ctx.fillStyle = "#805448";
  ctx.fillRect(449, 321, 116, 65);
  ctx.fillStyle = "#472f3b";
  ctx.fillRect(457, 328, 100, 48);
  for (let i = 0; i < 3; i++) {
    const x = 468 + i * 31;
    circle(ctx, x, 351, 15, i === 1 ? (v ? "#2ec4b6" : "#e95749") : "#c98757"); line(ctx, x - 10, 339, x - 15, 331, "#ffcf78", 3);
    line(ctx, x + 10, 339, x + 15, 331, "#ffcf78", 3); circle(ctx, x - 5, 348, 2, "#fff3d6"); circle(ctx, x + 5, 348, 2, "#fff3d6");
    line(ctx, x - 5, 360, x + 5, 360, "#60313a", 2);
  }
  circle(ctx, 512, 320, 25, v ? "#2ec4b6" : "#e95749");
  ctx.fillStyle = "#ffd17a";
  for (let i = 0; i < 2; i++) {
    const x = i ? 530 : 494;
    ctx.beginPath(); ctx.moveTo(x, 306); ctx.lineTo(x + (i ? 8 : -8), 292);
    ctx.lineTo(x + (i ? 2 : -2), 312); ctx.closePath(); ctx.fill();
  }
  circle(ctx, 504, 318, 2.6, "#fff3d6"); circle(ctx, 520, 318, 2.6, "#fff3d6"); line(ctx, 503, 329, 521, 329, "#fff3d6", 2);
  line(ctx, 508, 315, 512, 322, "#fff3d6", 2); line(ctx, 516, 315, 512, 322, "#fff3d6", 2);
  for (let i = 0; i < 3; i++) {
    const x = 476 + i * 28;
    line(ctx, x, 372, x + 18, 372, "#d59d67", 2); line(ctx, x + 3, 368, x + 3, 375, "#d59d67", 1);
  }

  ctx.fillStyle = "#61463f";
  ctx.fillRect(30, 418, 112, 12);
  ctx.fillStyle = "#8d94a6";
  ctx.fillRect(39, 430, 94, 12);
  ctx.fillStyle = "#697484";
  ctx.fillRect(48, 442, 75, 9); ellipse(ctx, 84, 401, 23, 22, "#8d94a6"); circle(ctx, 65, 388, 11, "#8d94a6");
  circle(ctx, 103, 388, 11, "#8d94a6"); circle(ctx, 84, 381, 15, "#a3a9b6"); circle(ctx, 78, 380, 2.5, "#303746");
  circle(ctx, 90, 380, 2.5, "#303746"); ellipse(ctx, 84, 387, 7, 4, "#565f70"); line(ctx, 74, 395, 94, 395, "#6b7383", 2);
  circle(ctx, 63, 400, 5, "#798393"); circle(ctx, 105, 400, 5, "#798393");
  if (!v) {
    line(ctx, 68, 397, 82, 403, "#d94137", 5); line(ctx, 82, 403, 99, 397, "#d94137", 5); circle(ctx, 83, 403, 4, "#ffcf78");
    line(ctx, 82, 403, 76, 412, "#d94137", 3);
  }

  ctx.fillStyle = "#664640";
  ctx.fillRect(225, 460, 92, 8); ctx.fillRect(232, 468, 8, 22); ctx.fillRect(302, 468, 8, 22);
  ctx.fillStyle = "#98634c";
  ctx.fillRect(218, 452, 106, 9);
  ctx.fillStyle = "#d19a5c";
  ctx.fillRect(223, 447, 96, 7); ellipse(ctx, 271, 447, 48, 11, "#b9774e"); ellipse(ctx, 271, 444, 44, 8, "#e5b56b");
  const oranges = v ? [[260, 432], [282, 432], [271, 414]] : [[249, 432], [271, 432], [293, 432], [260, 414], [282, 414]];
  for (const [x, y] of oranges) {
    circle(ctx, x, y, 12, "#f07832"); circle(ctx, x - 3, y - 4, 3, "#ffad48"); line(ctx, x, y - 11, x + 1, y - 15, "#60754a", 2);
  }

  ellipse(ctx, 360, 367, 42, 11, "#55434a");
  ctx.fillStyle = "#9d704f";
  ctx.beginPath(); ctx.moveTo(326, 348); ctx.lineTo(333, 335);
  ctx.lineTo(344, 330); ctx.lineTo(344, 321); ctx.lineTo(376, 321);
  ctx.lineTo(376, 330); ctx.lineTo(387, 335); ctx.lineTo(394, 348);
  ctx.lineTo(387, 360); ctx.lineTo(333, 360); ctx.closePath();
  ctx.fill(); ellipse(ctx, 360, 347, 33, 10, "#bc8b5b"); ellipse(ctx, 360, 349, 27, 6, "#604449");
  line(ctx, 333, 352, 328, 364, "#c0925e", 4); line(ctx, 387, 352, 392, 364, "#c0925e", 4); line(ctx, 344, 337, 376, 337, "#d8ad72", 2);
  const incense = v ? [360] : [350, 360, 370];
  for (const x of incense) {
    line(ctx, x, 329, x + (x === 360 ? 0 : x < 360 ? -2 : 2), 301, "#553d3d", 2); glow(ctx, x, 300, 8, "rgba(255,184,77,.85)", "rgba(255,184,77,0)");
    circle(ctx, x, 300, 2, "#ffcf78");
  }
  steam(ctx, 359, 301, t, 0.8); steam(ctx, 370, 296, t + 0.8, 0.55);

  for (let i = 0; i < 3; i++) {
    const x = 190 + i * 101;
    ctx.fillStyle = "#51434b";
    ctx.fillRect(x, 391, 8, 35);
    ctx.fillStyle = "#8d94a6";
    ctx.fillRect(x - 5, 388, 18, 6); ctx.fillRect(x - 3, 381, 14, 8);
    ctx.fillStyle = "#ffb84d";
    ctx.fillRect(x - 1, 384, 10, 3); glow(ctx, x + 4, 393, 22, "rgba(255,184,77,.30)", "rgba(255,184,77,0)");
  }

  crate(ctx, 16, 371, 34, 29, "#865740"); jar(ctx, 31, 359, 10, "#8a5860", "#d2a569"); jar(ctx, 54, 359, 9, "#4f8280", "#d2a569");
  bowl(ctx, 188, 401, 13, "#a55e48", "#ef9c48"); crate(ctx, 399, 368, 33, 30, "#805443"); jar(ctx, 418, 357, 10, "#4f8280", "#d2a569");
  bowl(ctx, 438, 399, 12, "#9a5848", "#efa448");

  person(ctx, 206, 431, 0.88, "#293b4d", "#573b45"); person(ctx, 228, 442, 0.95, "#7d3b43", "#303847"); person(ctx, 332, 440, 0.92, "#314b58", "#46343f");
  person(ctx, 390, 434, 0.9, "#7a4142", "#303847"); person(ctx, 454, 441, 0.95, "#344957", "#543943"); person(ctx, 548, 430, 0.9, "#714047", "#303847");

  catSilhouette(ctx, 153, 433, 0.55, "#263540"); line(ctx, 0, 463, 588, 463, "#82666a", 2);
  for (let i = 0; i < 8; i++) {
    const x = 22 + i * 76;
    line(ctx, x, 477, x + 21, 477, "rgba(255,219,155,.22)", 2);
  }
  waterSparkle(ctx, 30, 466, 148, 9, 17, t, "#ffcf8a"); waterSparkle(ctx, 395, 465, 170, 10, 31, t, "#ffcf8a");
}

function drawScene(ctx, levelIndex, variant, t) {
  if (levelIndex === 0) return drawNightMarket(ctx, variant, t);
  if (levelIndex === 1) return drawHarbor(ctx, variant, t);
  if (levelIndex === 2) return drawTemple(ctx, variant, t);
}
