// WORDCHAIN RUSH — lightweight particles: letter pops and floating score
// text. Pure canvas, no images.
export function createParticles() {
  return {
    list: [],
    burst(x, y, color, n = 14, speed = 180) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.4 + Math.random() * 0.8);
        this.list.push({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
          life: 0.7 + Math.random() * 0.4, t: 0, color,
          size: 3 + Math.random() * 5, text: null,
        });
      }
    },
    letterPop(x, y, letter, color) {
      this.list.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: -140, life: 0.9, t: 0, color, size: 26, text: letter });
    },
    floater(x, y, text, color) {
      this.list.push({ x, y, vx: 0, vy: -46, life: 1.1, t: 0, color, size: 24, text });
    },
    update(dt) {
      for (const p of this.list) {
        p.t += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 160 * dt;
      }
      this.list = this.list.filter((p) => p.t < p.life);
    },
    clear() { this.list.length = 0; },
    draw(g) {
      for (const p of this.list) {
        const a = 1 - p.t / p.life;
        g.globalAlpha = a;
        g.fillStyle = p.color;
        if (p.text) {
          g.font = `bold ${p.size}px "Trebuchet MS", Verdana, sans-serif`;
          g.textAlign = 'center';
          g.fillText(p.text, p.x, p.y);
        } else {
          g.beginPath();
          g.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.globalAlpha = 1;
    },
  };
}
