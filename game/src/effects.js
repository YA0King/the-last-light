// The Last Light — weather and feedback effects: rain, lightning, waves,
// click ripples and the golden motes that rise when the lamp burns.
// All motion is a pure function of time (seeded), so a screenshot staged
// at a fixed time always draws the same frame.

/** Deterministic hash noise in [0, 1) from an integer seed. */
export function hashNoise(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** Rain streaks across a round window: clipped by the caller. */
export function drawRain(ctx, cx, cy, r, t, count) {
  ctx.save();
  ctx.strokeStyle = 'rgba(180, 205, 235, 0.5)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < count; i += 1) {
    const seed = hashNoise(i * 7 + 3);
    const speed = 260 + hashNoise(i * 13 + 1) * 160;
    const span = r * 2 + 60;
    const x = cx - r - 20 + ((seed * span + t * 40) % span);
    const y = cy - r - 20 + ((hashNoise(i * 5 + 9) * span + t * speed) % span);
    const len = 9 + hashNoise(i * 3 + 5) * 10;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + len);
  }
  ctx.stroke();
  ctx.restore();
}

/** The sea through a window: dark swell lines that breathe with time. */
export function drawSea(ctx, cx, cy, r, t, lit) {
  ctx.save();
  const g = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  g.addColorStop(0, lit ? '#1d3247' : '#0e1c2e');
  g.addColorStop(1, lit ? '#0a1826' : '#060d18');
  ctx.fillStyle = g;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  // swell lines
  ctx.strokeStyle = lit ? 'rgba(150, 190, 220, 0.45)' : 'rgba(120, 160, 200, 0.35)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 4; row += 1) {
    const y = cy - r * 0.55 + row * r * 0.36;
    ctx.beginPath();
    for (let x = -r; x <= r; x += 8) {
      const yy = y + Math.sin(x * 0.045 + t * 1.4 + row * 2.1) * 4;
      if (x === -r) ctx.moveTo(cx + x, yy);
      else ctx.lineTo(cx + x, yy);
    }
    ctx.stroke();
  }
  // jagged rocks, bottom right of the glass
  ctx.fillStyle = '#05080f';
  ctx.beginPath();
  ctx.moveTo(cx + r * 0.28, cy + r);
  ctx.lineTo(cx + r * 0.42, cy + r * 0.42);
  ctx.lineTo(cx + r * 0.58, cy + r * 0.72);
  ctx.lineTo(cx + r * 0.78, cy + r * 0.3);
  ctx.lineTo(cx + r * 0.98, cy + r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A little steamer silhouette on the sea; x moves with the ship's progress. */
export function drawShip(ctx, x, y, scale, lit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#04060a';
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.lineTo(26, 10);
  ctx.lineTo(-26, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-14, -14, 26, 14);
  ctx.fillRect(-6, -24, 6, 10);
  ctx.fillRect(8, -18, 5, 6);
  // two lit portholes once the beam has found her
  if (lit) {
    ctx.fillStyle = '#ffd76a';
    ctx.beginPath();
    ctx.arc(-6, -7, 2.2, 0, Math.PI * 2);
    ctx.arc(6, -7, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // white wake behind her
  ctx.strokeStyle = 'rgba(220, 235, 250, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-34, 12);
  ctx.quadraticCurveTo(-52, 14, -66, 10);
  ctx.stroke();
  ctx.restore();
}

/** Click ripples and lamp motes: a small particle list with spawn helpers. */
export function createParticles() {
  return [];
}

export function spawnRipple(particles, x, y) {
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 + hashNoise(i) * 0.6;
    particles.push({
      kind: 'ripple',
      x, y,
      vx: Math.cos(a) * (40 + hashNoise(i * 3) * 60),
      vy: Math.sin(a) * (40 + hashNoise(i * 5) * 60),
      life: 0.55, max: 0.55,
    });
  }
  particles.push({ kind: 'ring', x, y, life: 0.5, max: 0.5 });
}

export function spawnMotes(particles, x, y, n) {
  for (let i = 0; i < n; i += 1) {
    particles.push({
      kind: 'mote',
      x: x + (hashNoise(i * 11) - 0.5) * 120,
      y: y + hashNoise(i * 7) * 40,
      vx: (hashNoise(i * 3) - 0.5) * 12,
      vy: -(14 + hashNoise(i * 5) * 26),
      life: 1.6 + hashNoise(i * 13), max: 2.6,
    });
  }
}

export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.life -= dt;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; }
  }
}

export function drawParticles(ctx, particles) {
  ctx.save();
  for (const p of particles) {
    const a = Math.max(0, p.life / p.max);
    if (p.kind === 'ring') {
      ctx.strokeStyle = `rgba(255, 214, 106, ${a * 0.9})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, (1 - a) * 46 + 6, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === 'ripple') {
      ctx.fillStyle = `rgba(255, 226, 150, ${a})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(255, 205, 90, ${a * 0.85})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.8 + (1 - a) * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
