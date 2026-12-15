// Juice for Twin Lanterns: particle bursts on a find, expanding rings,
// floating score text and confetti on a clear. Effects never change game
// state; they only celebrate it, and every effect ends back at rest.

const DEFAULT_COLORS = ["#ffb84d", "#ff6b57", "#2ec4b6", "#fff3d6", "#ffd166"];

class Effects {
  constructor() {
    this.particles = [];
    this.floaters = [];
    this.pulses = [];
    this.confetti = [];
  }

  clear() {
    this.particles.length = 0;
    this.floaters.length = 0;
    this.pulses.length = 0;
    this.confetti.length = 0;
  }

  // A burst of sparks and paper bits from a found difference.
  burst(x, y, count = 26, colors = DEFAULT_COLORS) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
      const speed = 60 + Math.random() * 190;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 70,
        life: 0,
        ttl: 0.55 + Math.random() * 0.55,
        size: 2.5 + Math.random() * 4.5,
        color: colors[i % colors.length],
        shape: i % 3,
        spin: Math.random() * Math.PI * 2,
        spinSpeed: (Math.random() - 0.5) * 14,
      });
    }
    this.pulses.push({ x, y, r: 10, maxR: 58, life: 0, ttl: 0.45, color: "#ffd166" });
    this.pulses.push({ x, y, r: 4, maxR: 40, life: 0, ttl: 0.6, color: "#2ec4b6" });
  }

  floater(x, y, text, color = "#fff3d6", size = 30) {
    this.floaters.push({ x, y, text, color, size, life: 0, ttl: 1.15 });
  }

  // Paper confetti raining over the whole stage on a level clear.
  rainConfetti(width, count = 130) {
    for (let i = 0; i < count; i++) {
      this.confetti.push({
        x: Math.random() * width,
        y: -30 - Math.random() * 260,
        vx: (Math.random() - 0.5) * 46,
        vy: 95 + Math.random() * 130,
        w: 6 + Math.random() * 7,
        h: 9 + Math.random() * 9,
        color: DEFAULT_COLORS[i % DEFAULT_COLORS.length],
        angle: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 9,
        sway: Math.random() * Math.PI * 2,
      });
    }
  }

  update(dt) {
    for (const p of this.particles) {
      p.life += dt;
      p.vy += 340 * dt;
      p.vx *= 1 - 1.6 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.spin += p.spinSpeed * dt;
    }
    this.particles = this.particles.filter((p) => p.life < p.ttl);

    for (const f of this.floaters) {
      f.life += dt;
      f.y -= 46 * dt;
    }
    this.floaters = this.floaters.filter((f) => f.life < f.ttl);

    for (const pulse of this.pulses) {
      pulse.life += dt;
      const k = Math.min(1, pulse.life / pulse.ttl);
      pulse.r = 8 + (pulse.maxR - 8) * (1 - (1 - k) * (1 - k));
    }
    this.pulses = this.pulses.filter((p) => p.life < p.ttl);

    for (const c of this.confetti) {
      c.sway += dt * 3.2;
      c.x += (c.vx + Math.sin(c.sway) * 34) * dt;
      c.y += c.vy * dt;
      c.angle += c.spin * dt;
    }
    this.confetti = this.confetti.filter((c) => c.y < 760);
  }

  draw(ctx) {
    for (const pulse of this.pulses) {
      const alpha = Math.max(0, 1 - pulse.life / pulse.ttl);
      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = pulse.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(pulse.x, pulse.y, pulse.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.particles) {
      const alpha = Math.max(0, 1 - p.life / p.ttl);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.spin);
      ctx.fillStyle = p.color;
      if (p.shape === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 1) {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66);
      } else {
        // Four-point sparkle.
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(0, 0, s, 0);
        ctx.quadraticCurveTo(0, 0, 0, s);
        ctx.quadraticCurveTo(0, 0, -s, 0);
        ctx.quadraticCurveTo(0, 0, 0, -s);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const c of this.confetti) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angle);
      ctx.fillStyle = c.color;
      ctx.globalAlpha = 0.92;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.restore();
    }

    for (const f of this.floaters) {
      const k = f.life / f.ttl;
      const pop = k < 0.18 ? 0.7 + (k / 0.18) * 0.45 : 1.15 - (k - 0.18) * 0.18;
      ctx.save();
      ctx.globalAlpha = k > 0.7 ? Math.max(0, 1 - (k - 0.7) / 0.3) : 1;
      ctx.translate(f.x, f.y);
      ctx.scale(pop, pop);
      ctx.font = `800 ${f.size}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 6;
      ctx.strokeStyle = "rgba(24,16,38,0.85)";
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
  }
}
