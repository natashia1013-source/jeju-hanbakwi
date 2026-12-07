export type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  gravity: number;
  drag: number;
};

export type Shockwave = {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: string;
  lineWidth: number;
};

export type FloatingCaption = {
  text: string;
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
};

export class VfxSystem {
  particles: Particle[] = [];
  shockwaves: Shockwave[] = [];
  captions: FloatingCaption[] = [];
  shakeMag = 0;
  hitstopTimer = 0;
  flashAlpha = 0;
  flashColor = "#e7eeff";

  clear() {
    this.particles = [];
    this.shockwaves = [];
    this.captions = [];
    this.shakeMag = 0;
    this.hitstopTimer = 0;
    this.flashAlpha = 0;
  }

  triggerShake(magnitude: number) {
    this.shakeMag = Math.max(this.shakeMag, magnitude);
  }

  triggerHitstop(seconds: number) {
    this.hitstopTimer = Math.max(this.hitstopTimer, seconds);
  }

  triggerFlash(alpha: number, color = "#e7eeff") {
    this.flashAlpha = Math.max(this.flashAlpha, alpha);
    this.flashColor = color;
  }

  spawnBurst(
    x: number,
    y: number,
    count: number,
    options: {
      colors: readonly string[];
      speedMin?: number;
      speedMax?: number;
      sizeMin?: number;
      sizeMax?: number;
      gravity?: number;
      lifeMin?: number;
      lifeMax?: number;
    },
  ) {
    const {
      colors,
      speedMin = 40,
      speedMax = 240,
      sizeMin = 2,
      sizeMax = 6,
      gravity = 120,
      lifeMin = 0.45,
      lifeMax = 1.05,
    } = options;
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      const maxLife = lifeMin + Math.random() * (lifeMax - lifeMin);
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: sizeMin + Math.random() * (sizeMax - sizeMin),
        alpha: 1,
        life: 0,
        maxLife,
        color: colors[i % colors.length],
        gravity,
        drag: 0.965,
      });
    }
  }

  spawnShockwave(x: number, y: number, maxRadius: number, color = "#95dbd7", lineWidth = 3.5, maxLife = 0.65) {
    this.shockwaves.push({
      x,
      y,
      radius: 12,
      maxRadius,
      life: 0,
      maxLife,
      color,
      lineWidth,
    });
  }

  spawnCaption(text: string, x: number, y: number, color = "#e7eeff") {
    this.captions.push({ text, x, y, life: 0, maxLife: 1.35, color });
  }

  /** hitstop 중에는 시뮬레이션 dt를 멈추고 true를 반환합니다. */
  stepHitstop(dt: number): boolean {
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.shakeMag = Math.max(0, this.shakeMag - dt * 18);
      return true;
    }
    return false;
  }

  update(dt: number) {
    this.shakeMag = Math.max(0, this.shakeMag - dt * 28);
    this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.4);

    for (let i = this.particles.length - 1; i >= 0; i -= 1) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vx *= Math.pow(p.drag, dt * 60);
      p.vy *= Math.pow(p.drag, dt * 60);
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha = 1 - p.life / p.maxLife;
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i -= 1) {
      const s = this.shockwaves[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      const t = 1 - Math.pow(1 - s.life / s.maxLife, 3);
      s.radius = 12 + (s.maxRadius - 12) * t;
    }

    for (let i = this.captions.length - 1; i >= 0; i -= 1) {
      const c = this.captions[i];
      c.life += dt;
      c.y -= dt * 26;
      if (c.life >= c.maxLife) {
        this.captions.splice(i, 1);
      }
    }
  }

  getShakeOffset(): { x: number; y: number } {
    if (this.shakeMag <= 0.1) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * 2 * this.shakeMag,
      y: (Math.random() - 0.5) * 2 * this.shakeMag,
    };
  }

  render(ctx: CanvasRenderingContext2D, width: number, height: number) {
    ctx.save();
    for (const s of this.shockwaves) {
      const alpha = Math.max(0, 1 - s.life / s.maxLife);
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.lineWidth * (0.4 + alpha * 0.8);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.globalAlpha = alpha * 0.3;
      ctx.lineWidth = s.lineWidth * 2.6;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius * 0.96, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + p.alpha * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }

    for (const cap of this.captions) {
      const t = cap.life / cap.maxLife;
      const alpha = t < 0.15 ? t / 0.15 : Math.max(0, 1 - (t - 0.15) / 0.85);
      ctx.globalAlpha = alpha;
      ctx.font = '700 15px "Gowun Batang", "Pretendard", serif';
      ctx.textAlign = "center";
      ctx.fillStyle = cap.color;
      ctx.shadowColor = "rgba(5, 12, 34, 0.9)";
      ctx.shadowBlur = 10;
      ctx.fillText(cap.text, cap.x, cap.y);
      ctx.shadowBlur = 0;
    }

    if (this.flashAlpha > 0.01) {
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, width, height);
    }
    ctx.restore();
  }
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
}

/** 수묵담채 밤하늘 별무리 렌더링 */
export function drawStarfield(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  visibility: number,
) {
  if (visibility <= 0.02) return;
  ctx.save();
  const count = 58;
  for (let i = 0; i < count; i += 1) {
    // 결정적 해시로 깜빡임 위치 고정
    const sx = ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1;
    const sy = ((Math.sin(i * 269.5 + 183.3) * 43758.5453) % 1 + 1) % 1;
    const twinkle = 0.45 + 0.55 * Math.sin(time * (1.2 + (i % 5) * 0.45) + i * 2.1);
    const radius = i % 7 === 0 ? 1.9 : i % 3 === 0 ? 1.3 : 0.85;
    ctx.globalAlpha = visibility * twinkle * 0.88;
    ctx.fillStyle = i % 4 === 0 ? "#c5b59b" : "#e7eeff";
    ctx.beginPath();
    ctx.arc(sx * width, sy * height * 0.58, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** 은은한 수묵 달과 달무리 */
export function drawMoon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  alpha: number,
) {
  if (alpha <= 0.01) return;
  ctx.save();
  const halo = ctx.createRadialGradient(x, y, radius * 0.4, x, y, radius * 4.5);
  halo.addColorStop(0, `rgba(231, 238, 255, ${0.42 * alpha})`);
  halo.addColorStop(0.45, `rgba(149, 219, 215, ${0.14 * alpha})`);
  halo.addColorStop(1, "rgba(5, 12, 34, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, radius * 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = alpha * 0.95;
  ctx.fillStyle = "#f2f5ff";
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** 밤바다 수묵 파도 레이어 (flowOffset으로 지속적 조류 표현) */
export function drawInkOcean(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  horizonY: number,
  time: number,
  storminess: number,
  flowOffset = 0,
) {
  ctx.save();
  const seaGrad = ctx.createLinearGradient(0, horizonY, 0, height);
  seaGrad.addColorStop(0, storminess > 0.5 ? "#13293f" : "#1c435c");
  seaGrad.addColorStop(0.42, "#0c233a");
  seaGrad.addColorStop(1, "#050c22");
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, horizonY, width, height - horizonY);

  // 수평선 은빛 수면선
  ctx.strokeStyle = `rgba(149, 219, 215, ${0.22 + (1 - storminess) * 0.25})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(width, horizonY);
  ctx.stroke();

  const layers = 6;
  for (let l = 0; l < layers; l += 1) {
    const depth = (l + 1) / layers;
    const baseY = horizonY + (height - horizonY) * Math.pow(depth, 1.35);
    const amp = (2.5 + depth * 9) * (0.45 + storminess * 0.95);
    const freq = 0.011 - depth * 0.004;
    const phase = time * (1.2 + depth * 0.9) + flowOffset * (0.4 + depth * 1.1) + l * 1.7;

    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width + 24; x += 24) {
      const y =
        baseY +
        Math.sin(x * freq + phase) * amp +
        Math.cos(x * freq * 2.1 - phase * 0.7) * amp * 0.35;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();

    const alpha = 0.26 + depth * 0.28;
    ctx.fillStyle = l % 2 === 0 ? `rgba(12, 37, 58, ${alpha})` : `rgba(5, 14, 34, ${alpha + 0.12})`;
    ctx.fill();

    // 물결 마루 하얀 거품선
    ctx.strokeStyle = `rgba(195, 236, 238, ${(0.08 + depth * 0.18) * (0.65 + storminess * 0.45)})`;
    ctx.lineWidth = 1 + depth * 0.9;
    ctx.beginPath();
    for (let x = 0; x <= width + 24; x += 24) {
      const y =
        baseY +
        Math.sin(x * freq + phase) * amp +
        Math.cos(x * freq * 2.1 - phase * 0.7) * amp * 0.35;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
