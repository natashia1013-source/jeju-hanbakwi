import type { StageAtmosphere, StageBackdrop } from "./types";
import { clamp, drawInkOcean, drawMoon, drawStarfield, lerp } from "./vfx";

/**
 * 63곳 제주 설화 무대를 수묵담채 × 밤바다 톤으로 그리는 공용 풍경 렌더러.
 * progress(0 -> 1)에 따라 하늘·안개·비·달빛·지형이 극적으로 변화합니다.
 */
export function drawJejuBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  backdrop: StageBackdrop,
  atmosphere: StageAtmosphere,
  progress: number,
) {
  const p = clamp(progress, 0, 1);
  const horizonY = h * (backdrop === "waterfall" ? 0.68 : backdrop === "coast" ? 0.58 : 0.64);

  // 1. 하늘 그라데이션 (진행도에 따라 폭풍→맑음, 밤→새벽, 가뭄→비 전환)
  const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
  if (atmosphere === "dusk-dawn") {
    sky.addColorStop(0, p > 0.65 ? "#162d54" : "#070e24");
    sky.addColorStop(0.58, p > 0.65 ? "#3b5f85" : "#1c2f56");
    sky.addColorStop(1, p > 0.65 ? "#c99d7a" : "#385574");
  } else if (atmosphere === "drought-rain") {
    sky.addColorStop(0, "#070f23");
    sky.addColorStop(0.6, p > 0.7 ? "#1a3b59" : "#222b44");
    sky.addColorStop(1, p > 0.7 ? "#4d8ea0" : "#4b5163");
  } else {
    sky.addColorStop(0, "#050c22");
    sky.addColorStop(0.58, p > 0.5 ? "#1e3a66" : "#12213d");
    sky.addColorStop(1, p > 0.5 ? "#467a91" : "#2a445d");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(-20, -20, w + 40, horizonY + 30);

  // 2. 별빛 & 달무리
  const starVis = atmosphere === "storm-clear" ? lerp(0.18, 0.95, p) : lerp(0.45, 0.92, p);
  drawStarfield(ctx, w, h, time, starVis);
  const moonX = backdrop === "coast" ? w * 0.78 : backdrop === "oreum" ? w * 0.24 : w * 0.74;
  const moonY = h * (0.21 - p * 0.03);
  drawMoon(ctx, moonX, moonY, Math.min(w, h) * 0.042, lerp(0.32, 0.92, p));

  // 3. 지형별 수묵 레이어
  if (backdrop === "coast") {
    drawInkOcean(ctx, w, h, horizonY, time, atmosphere === "storm-clear" ? 1 - p * 0.8 : 0.32, time * 0.6);
    drawCoastBasalt(ctx, w, h, horizonY, p);
  } else if (backdrop === "waterfall") {
    drawWaterfallScene(ctx, w, h, horizonY, time, p);
  } else if (backdrop === "oreum") {
    drawOreumScene(ctx, w, h, horizonY, p);
  } else if (backdrop === "shrine") {
    drawShrineForestScene(ctx, w, h, horizonY, time, p);
  } else if (backdrop === "pond") {
    drawPondScene(ctx, w, h, horizonY, time, p);
  } else {
    drawVillageFieldScene(ctx, w, h, horizonY, time, p);
  }

  // 4. 대기 변화 효과 (안개 걷힘 / 빗줄기 / 새벽 빛살)
  if (atmosphere === "mist-reveal" || atmosphere === "split-calm") {
    const mistAlpha = Math.max(0.03, (1 - p) * 0.42);
    ctx.save();
    for (let i = 0; i < 4; i += 1) {
      const mx = ((w * (0.15 + i * 0.28) + time * (12 + i * 4)) % (w + 300)) - 150;
      const my = horizonY - 12 + (i % 2) * 32;
      const g = ctx.createRadialGradient(mx, my, 15, mx, my, 175);
      g.addColorStop(0, `rgba(199, 229, 244, ${mistAlpha})`);
      g.addColorStop(1, "rgba(199, 229, 244, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(mx, my, 175, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (atmosphere === "storm-clear" && p < 0.9) {
    drawRainStreaks(ctx, w, h, time, (1 - p) * 0.45);
  } else if (atmosphere === "drought-rain" && p > 0.35) {
    drawRainStreaks(ctx, w, h, time, clamp((p - 0.35) * 0.75, 0, 0.55));
  }

  if (atmosphere === "dusk-dawn" && p > 0.5) {
    ctx.save();
    const glow = ctx.createRadialGradient(w * 0.5, horizonY, 10, w * 0.5, horizonY, w * 0.55);
    glow.addColorStop(0, `rgba(246, 226, 185, ${(p - 0.5) * 0.48})`);
    glow.addColorStop(1, "rgba(246, 226, 185, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

function drawRainStreaks(ctx: CanvasRenderingContext2D, w: number, h: number, time: number, alpha: number) {
  ctx.save();
  ctx.strokeStyle = `rgba(205, 234, 246, ${alpha})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  for (let i = 0; i < 42; i += 1) {
    const x = (((i * 97 + time * 190) % (w + 120)) + (w + 120)) % (w + 120) - 60;
    const y = (((i * 71 + time * 520) % (h + 80)) + (h + 80)) % (h + 80) - 40;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 6, y + 22);
  }
  ctx.stroke();
  ctx.restore();
}

function drawCoastBasalt(ctx: CanvasRenderingContext2D, w: number, h: number, horizonY: number, p: number) {
  ctx.save();
  // 먼 섬 실루엣
  ctx.fillStyle = "rgba(18, 36, 62, 0.75)";
  ctx.beginPath();
  ctx.moveTo(w * 0.08, horizonY + 2);
  ctx.quadraticCurveTo(w * 0.18, horizonY - 24 - p * 12, w * 0.28, horizonY + 2);
  ctx.closePath();
  ctx.fill();

  // 근경 검은 현무암 해안
  ctx.fillStyle = "#060c1b";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.82);
  ctx.lineTo(w * 0.14, h * 0.79);
  ctx.lineTo(w * 0.3, h * 0.89);
  ctx.lineTo(w * 0.72, h * 0.92);
  ctx.lineTo(w * 0.88, h * 0.81);
  ctx.lineTo(w, h * 0.78);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWaterfallScene(ctx: CanvasRenderingContext2D, w: number, h: number, horizonY: number, time: number, p: number) {
  ctx.save();
  // 좌우 현무암 절벽
  ctx.fillStyle = "#0b162c";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.18);
  ctx.lineTo(w * 0.36, h * 0.24);
  ctx.lineTo(w * 0.42, horizonY + 12);
  ctx.lineTo(0, horizonY + 12);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(w, h);
  ctx.lineTo(w, h * 0.16);
  ctx.lineTo(w * 0.64, h * 0.23);
  ctx.lineTo(w * 0.58, horizonY + 12);
  ctx.lineTo(w, horizonY + 12);
  ctx.closePath();
  ctx.fill();

  // 폭포수 물줄기 (진행할수록 또렷하게 쏟아짐)
  const streamW = w * (0.09 + p * 0.04);
  const sx = w * 0.5 - streamW * 0.5;
  const wfGrad = ctx.createLinearGradient(0, h * 0.22, 0, horizonY + 12);
  wfGrad.addColorStop(0, `rgba(210, 240, 245, ${0.35 + p * 0.45})`);
  wfGrad.addColorStop(1, `rgba(149, 219, 215, ${0.22 + p * 0.4})`);
  ctx.fillStyle = wfGrad;
  ctx.fillRect(sx, h * 0.22, streamW, horizonY - h * 0.22 + 12);

  // 떨어지는 물결 줄무늬
  ctx.strokeStyle = `rgba(231, 238, 255, ${0.25 + p * 0.4})`;
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i += 1) {
    const lx = sx + (streamW * (i + 0.5)) / 6;
    const offset = (time * 160 + i * 37) % 60;
    ctx.beginPath();
    ctx.moveTo(lx, h * 0.23 + offset);
    ctx.lineTo(lx, Math.min(horizonY, h * 0.23 + offset + 48));
    ctx.stroke();
  }

  // 깊은 소(못) 수면
  drawInkOcean(ctx, w, h, horizonY, time, 0.2, time * 0.2);

  // 폭포 물보라 구름
  const mistR = 38 + p * 36;
  const mist = ctx.createRadialGradient(w * 0.5, horizonY + 4, 4, w * 0.5, horizonY + 4, mistR);
  mist.addColorStop(0, `rgba(220, 245, 248, ${0.42 + p * 0.28})`);
  mist.addColorStop(1, "rgba(220, 245, 248, 0)");
  ctx.fillStyle = mist;
  ctx.beginPath();
  ctx.arc(w * 0.5, horizonY + 4, mistR, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOreumScene(ctx: CanvasRenderingContext2D, w: number, h: number, horizonY: number, p: number) {
  ctx.save();
  // 원경 한라산 능선
  ctx.fillStyle = "rgba(38, 60, 102, 0.55)";
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, horizonY - 12);
  ctx.quadraticCurveTo(w * 0.3, horizonY - 78, w * 0.52, horizonY - 96 - p * 18);
  ctx.quadraticCurveTo(w * 0.76, horizonY - 72, w, horizonY - 18);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // 중경 부드러운 제주 오름 곡선
  const oreumGrad = ctx.createLinearGradient(0, horizonY - 70, 0, h);
  oreumGrad.addColorStop(0, "#1c3354");
  oreumGrad.addColorStop(1, "#060e21");
  ctx.fillStyle = oreumGrad;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, horizonY + 18);
  ctx.quadraticCurveTo(w * 0.26, horizonY - 46 - p * 16, w * 0.5, horizonY + 6);
  ctx.quadraticCurveTo(w * 0.74, horizonY - 58 - p * 18, w, horizonY + 14);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // 능선 달빛 윤곽
  ctx.strokeStyle = `rgba(231, 238, 255, ${0.18 + p * 0.4})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 18);
  ctx.quadraticCurveTo(w * 0.26, horizonY - 46 - p * 16, w * 0.5, horizonY + 6);
  ctx.quadraticCurveTo(w * 0.74, horizonY - 58 - p * 18, w, horizonY + 14);
  ctx.stroke();
  ctx.restore();
}

function drawShrineForestScene(ctx: CanvasRenderingContext2D, w: number, h: number, horizonY: number, time: number, p: number) {
  ctx.save();
  // 고목 숲(팽나무/곰솔) 수묵 실루엣
  ctx.fillStyle = "#081427";
  ctx.fillRect(0, horizonY, w, h - horizonY);

  // 좌우 큰 팽나무 가지 실루엣
  ctx.fillStyle = "#060e1f";
  for (const side of [-1, 1]) {
    const tx = side < 0 ? w * 0.14 : w * 0.86;
    ctx.beginPath();
    ctx.moveTo(tx - 16, h);
    ctx.lineTo(tx - 8, horizonY - 55);
    ctx.lineTo(tx + 8, horizonY - 55);
    ctx.lineTo(tx + 18, h);
    ctx.closePath();
    ctx.fill();

    // 수관
    ctx.beginPath();
    ctx.arc(tx, horizonY - 78, 74, 0, Math.PI * 2);
    ctx.arc(tx - side * 48, horizonY - 62, 54, 0, Math.PI * 2);
    ctx.fill();
  }

  // 제주 돌담(당 바깥 경계 — 배경 전용)
  ctx.strokeStyle = `rgba(197, 181, 155, ${0.22 + p * 0.35})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 34);
  ctx.quadraticCurveTo(w * 0.5, horizonY + 22, w, horizonY + 34);
  ctx.stroke();

  // 숲 사이 은은한 반딧불/별빛
  for (let i = 0; i < 9; i += 1) {
    const fx = w * (0.2 + i * 0.075) + Math.sin(time * 1.1 + i) * 14;
    const fy = horizonY - 20 + Math.cos(time * 1.4 + i * 2) * 28;
    ctx.fillStyle = `rgba(246, 231, 193, ${(0.2 + p * 0.55) * (0.5 + 0.5 * Math.sin(time * 3 + i))})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawPondScene(ctx: CanvasRenderingContext2D, w: number, h: number, horizonY: number, time: number, p: number) {
  ctx.save();
  // 연못 주변 수초와 숲 언덕
  ctx.fillStyle = "#0b1a30";
  ctx.beginPath();
  ctx.moveTo(0, horizonY + 8);
  ctx.quadraticCurveTo(w * 0.25, horizonY - 36, w * 0.5, horizonY - 10);
  ctx.quadraticCurveTo(w * 0.78, horizonY - 40, w, horizonY + 6);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // 잔잔한 연못 수면
  const waterGrad = ctx.createRadialGradient(w * 0.5, horizonY + (h - horizonY) * 0.45, 16, w * 0.5, horizonY + (h - horizonY) * 0.45, w * 0.52);
  waterGrad.addColorStop(0, `rgba(65, 134, 148, ${0.38 + p * 0.3})`);
  waterGrad.addColorStop(1, "rgba(5, 12, 34, 0.96)");
  ctx.fillStyle = waterGrad;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  // 둥근 연못 파문
  const cx = w * 0.5;
  const cy = horizonY + (h - horizonY) * 0.42;
  for (let i = 0; i < 4; i += 1) {
    const phase = ((time * 0.45 + i * 0.25) % 1);
    const rx = 28 + phase * (w * 0.28);
    const ry = 8 + phase * 42;
    ctx.strokeStyle = `rgba(149, 219, 215, ${(1 - phase) * (0.24 + p * 0.34)})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawVillageFieldScene(ctx: CanvasRenderingContext2D, w: number, h: number, horizonY: number, time: number, p: number) {
  ctx.save();
  // 중산간 들판 & 돌담 밭고랑
  const fieldGrad = ctx.createLinearGradient(0, horizonY, 0, h);
  fieldGrad.addColorStop(0, "#152844");
  fieldGrad.addColorStop(1, "#060e20");
  ctx.fillStyle = fieldGrad;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  // 원근감 있는 돌담/밭고랑 선
  ctx.strokeStyle = `rgba(197, 181, 155, ${0.15 + p * 0.26})`;
  ctx.lineWidth = 1.3;
  for (let i = -4; i <= 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + i * 32, horizonY);
    ctx.lineTo(w * 0.5 + i * 145, h);
    ctx.stroke();
  }

  // 멀리 따뜻한 마을 불빛 (진행할수록 밝아짐)
  for (let i = 0; i < 6; i += 1) {
    const vx = w * (0.2 + i * 0.12);
    const vy = horizonY - 4 + (i % 2) * 5;
    const pulse = 0.7 + 0.3 * Math.sin(time * 2.2 + i);
    ctx.fillStyle = `rgba(246, 224, 172, ${(0.25 + p * 0.65) * pulse})`;
    ctx.beginPath();
    ctx.arc(vx, vy, 2.6 + p * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
