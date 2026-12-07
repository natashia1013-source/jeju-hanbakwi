import type { MythStageController, StageEngineContext, StagePhase } from "../types";
import { clamp, drawInkOcean, drawMoon, drawStarfield, easeOutCubic, lerp, VfxSystem } from "../vfx";

type BrotherPillar = {
  xRatio: number;
  baseYOffset: number;
  heightRatio: number;
  widthPx: number;
  swayPhase: number;
  solid: number; // 0(움직이는 그림자) -> 1(굳은 기암)
  petrifiedAudio: boolean;
};

export function createYeongsilStage(ctxEnv: StageEngineContext): MythStageController {
  const vfx = new VfxSystem();
  let width = 800;
  let height = 500;
  let time = 0;
  let phase: StagePhase = "playing";
  let dragging = false;
  let holdingLeftKey = false;
  let separation = 0; // 0(겹침) -> 1(서쪽 분리 완료)
  let youngestX = 0;
  let youngestY = 0;
  let petrifyTimer = 0;
  let splitReveal = 0; // 0 -> 1 (영실 기암 열 / 서쪽 차귀도 분할 화면)
  let cinematicTimer = 0;
  let pillars: BrotherPillar[] = [];
  let lastHudKey = "";

  function initPillars() {
    pillars = [
      { xRatio: 0.44, baseYOffset: 10, heightRatio: 0.22, widthPx: 18, swayPhase: 0.2, solid: 0, petrifiedAudio: false },
      { xRatio: 0.50, baseYOffset: 2, heightRatio: 0.29, widthPx: 22, swayPhase: 1.1, solid: 0, petrifiedAudio: false },
      { xRatio: 0.56, baseYOffset: -6, heightRatio: 0.34, widthPx: 24, swayPhase: 2.0, solid: 0, petrifiedAudio: false },
      { xRatio: 0.62, baseYOffset: -12, heightRatio: 0.38, widthPx: 26, swayPhase: 2.8, solid: 0, petrifiedAudio: false },
      { xRatio: 0.68, baseYOffset: -8, heightRatio: 0.33, widthPx: 22, swayPhase: 3.6, solid: 0, petrifiedAudio: false },
      { xRatio: 0.74, baseYOffset: 0, heightRatio: 0.36, widthPx: 25, swayPhase: 4.3, solid: 0, petrifiedAudio: false },
      { xRatio: 0.80, baseYOffset: 8, heightRatio: 0.28, widthPx: 20, swayPhase: 5.1, solid: 0, petrifiedAudio: false },
      { xRatio: 0.86, baseYOffset: 14, heightRatio: 0.24, widthPx: 19, swayPhase: 5.9, solid: 0, petrifiedAudio: false },
    ];
  }

  function getClusterOrigin() {
    return { x: width * 0.64, y: height * 0.66 };
  }

  function getWestTarget() {
    return { x: width * 0.16, y: height * 0.60 };
  }

  function emitHud(toast?: string) {
    const cinematicStep = cinematicTimer < 2.5 ? 0 : 1;
    const hint =
      phase === "playing"
        ? dragging
          ? "서쪽 차귀도 빛 표식까지 끝까지 끌어 떼어 내세요"
          : "빛나는 막내 발자국을 잡아 서쪽(왼쪽)으로 밀어 보내세요"
        : phase === "transition"
          ? "영실에 남은 형들이 차례로 기암 열로 굳어집니다…"
          : "채록 결말 감상 중";
    const key = `${phase}|${Math.round(separation * 20)}|${cinematicStep}|${toast ?? ""}`;
    if (!toast && key === lastHudKey) return;
    lastHudKey = key;
    ctxEnv.onHudChange({
      phase,
      progress: phase === "playing" ? separation * 0.85 : 1,
      hint,
      toast,
      cinematicStep,
      completed: phase === "cinematic",
    });
  }

  function triggerSeparationComplete() {
    if (phase !== "playing") return;
    phase = "transition";
    dragging = false;
    holdingLeftKey = false;
    separation = 1;
    petrifyTimer = 0;

    const target = getWestTarget();
    const origin = getClusterOrigin();
    vfx.triggerHitstop(0.06);
    vfx.triggerShake(10);
    vfx.triggerFlash(0.28, "#c5b59b");
    vfx.spawnShockwave(target.x, target.y, Math.min(width, height) * 0.34, "#95dbd7", 4, 0.8);
    vfx.spawnBurst(target.x, target.y, 32, {
      colors: ["#95dbd7", "#e7eeff", "#c5b59b"],
      speedMin: 50,
      speedMax: 250,
      gravity: 40,
    });
    vfx.spawnBurst(origin.x, origin.y, 20, {
      colors: ["#c5b59b", "#6aa4a0"],
      speedMin: 30,
      speedMax: 160,
      gravity: 110,
    });
    vfx.spawnCaption("막내의 자취가 서쪽으로 떨어져 나갔습니다", width * 0.45, height * 0.36, "#e7eeff");
    ctxEnv.audio?.playShatter(2);
    ctxEnv.audio?.setCalmness(0.75);
    emitHud("막내 발자국이 서쪽으로 분리되었습니다");
  }

  function drawFootprintGlyph(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    scale: number,
    color: string,
    alpha: number,
    glow = false,
  ) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.globalAlpha = alpha;
    if (glow) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 16;
    }
    ctx.fillStyle = color;
    // 추상적 빛 발자국(전족·뒤꿈치 두 타원)
    ctx.beginPath();
    ctx.ellipse(-4, -5, 8, 5.5, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(7, 3, 5.5, 4.2, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawYeongsilForest(ctx: CanvasRenderingContext2D, startX: number, endX: number, ridgeY: number) {
    ctx.save();
    // 숲 위로 늘어선 기암 열의 배경 숲 실루엣
    ctx.fillStyle = "#091529";
    ctx.beginPath();
    ctx.moveTo(startX, height);
    ctx.lineTo(startX, ridgeY + 26);
    for (let x = startX; x <= endX + 20; x += 22) {
      const canopy = Math.sin(x * 0.065) * 9 + Math.cos(x * 0.14) * 5;
      ctx.lineTo(x, ridgeY + 18 + canopy);
    }
    ctx.lineTo(endX, height);
    ctx.closePath();
    ctx.fill();

    // 짙은 소나무 숲 능선 앞층
    ctx.fillStyle = "#050d1e";
    ctx.beginPath();
    ctx.moveTo(startX, height);
    ctx.lineTo(startX, ridgeY + 52);
    for (let x = startX; x <= endX + 20; x += 18) {
      const canopy = Math.cos(x * 0.09 + 1.2) * 8 + Math.sin(x * 0.21) * 4;
      ctx.lineTo(x, ridgeY + 46 + canopy);
    }
    ctx.lineTo(endX, height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  /** 수직 모서리가 뚜렷한 영실 기암 열 */
  function drawBrotherPillars(ctx: CanvasRenderingContext2D, ridgeY: number, offsetX = 0) {
    for (const p of pillars) {
      const px = width * p.xRatio + offsetX;
      const baseY = ridgeY + 26 + p.baseYOffset;
      const h = height * p.heightRatio;
      const w = p.widthPx * Math.min(1.2, width / 760);
      const sway = (1 - p.solid) * Math.sin(time * 2.4 + p.swayPhase) * 9;

      ctx.save();
      if (p.solid < 0.99) {
        // 아직 굳지 않은 흔들리는 그림자 형상
        ctx.globalAlpha = (1 - p.solid) * 0.7;
        const g = ctx.createLinearGradient(px, baseY - h, px, baseY);
        g.addColorStop(0, "rgba(149, 219, 215, 0.48)");
        g.addColorStop(1, "rgba(22, 35, 61, 0.1)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.moveTo(px - w * 0.55, baseY);
        ctx.quadraticCurveTo(px + sway - w * 0.3, baseY - h * 0.55, px + sway * 1.2, baseY - h);
        ctx.quadraticCurveTo(px + sway + w * 0.35, baseY - h * 0.55, px + w * 0.55, baseY);
        ctx.closePath();
        ctx.fill();
      }

      if (p.solid > 0.01) {
        // 돌기둥(수직 모서리와 틈)으로 굳는 표현
        const curH = h * (0.45 + 0.55 * easeOutCubic(p.solid));
        ctx.globalAlpha = easeOutCubic(p.solid);
        const stoneGrad = ctx.createLinearGradient(px - w * 0.6, baseY - curH, px + w * 0.6, baseY);
        stoneGrad.addColorStop(0, "#2d4363");
        stoneGrad.addColorStop(0.5, "#15233d");
        stoneGrad.addColorStop(1, "#081024");
        ctx.fillStyle = stoneGrad;

        ctx.beginPath();
        ctx.moveTo(px - w * 0.62, baseY);
        ctx.lineTo(px - w * 0.48, baseY - curH * 0.72);
        ctx.lineTo(px - w * 0.18, baseY - curH);
        ctx.lineTo(px + w * 0.22, baseY - curH * 0.94);
        ctx.lineTo(px + w * 0.52, baseY - curH * 0.58);
        ctx.lineTo(px + w * 0.58, baseY);
        ctx.closePath();
        ctx.fill();

        // 수직 절리 빛선
        ctx.strokeStyle = "rgba(231, 238, 255, 0.36)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(px - w * 0.18, baseY - curH);
        ctx.lineTo(px - w * 0.3, baseY - curH * 0.15);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  /** 채록 결말 좌측 분할 화면: 서쪽 차귀도 바다의 홀로 선 막내 바위 */
  function drawChagwidoSplitPanel(ctx: CanvasRenderingContext2D, splitX: number) {
    if (splitX <= 4) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, splitX, height);
    ctx.clip();

    const horizonY = height * 0.66;
    const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
    sky.addColorStop(0, "#071028");
    sky.addColorStop(0.65, "#1b335a");
    sky.addColorStop(1, "#3d6881");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, splitX, horizonY);

    drawStarfield(ctx, splitX, height, time, 0.85);
    drawMoon(ctx, splitX * 0.35, height * 0.22, Math.min(splitX, height) * 0.08, 0.85);
    drawInkOcean(ctx, splitX, height, horizonY, time, 0.18, time * 0.25);

    // 차귀도 홀로 선 막내 장군바위 실루엣
    const bx = splitX * 0.52;
    const by = horizonY + 12;
    const bh = height * 0.28;
    const bw = Math.min(34, splitX * 0.16);
    const rockGrad = ctx.createLinearGradient(bx - bw, by - bh, bx + bw, by);
    rockGrad.addColorStop(0, "#324c6e");
    rockGrad.addColorStop(1, "#091326");
    ctx.fillStyle = rockGrad;
    ctx.beginPath();
    ctx.moveTo(bx - bw * 1.4, by + 16);
    ctx.lineTo(bx - bw * 0.6, by - bh * 0.65);
    ctx.lineTo(bx - bw * 0.18, by - bh);
    ctx.lineTo(bx + bw * 0.32, by - bh * 0.88);
    ctx.lineTo(bx + bw * 0.72, by - bh * 0.32);
    ctx.lineTo(bx + bw * 1.5, by + 16);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "rgba(231, 238, 255, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(bx - bw * 0.6, by - bh * 0.65);
    ctx.lineTo(bx - bw * 0.18, by - bh);
    ctx.lineTo(bx + bw * 0.32, by - bh * 0.88);
    ctx.stroke();

    // 패널 지명 라벨
    ctx.font = '700 12px "Gowun Batang", serif';
    ctx.fillStyle = "rgba(231, 238, 255, 0.85)";
    ctx.textAlign = "left";
    ctx.fillText("서쪽 바다 · 차귀도 막내 자리", 16, height - 22);
    ctx.restore();

    // 분할 경계 수묵 빛선
    ctx.save();
    ctx.strokeStyle = "rgba(197, 181, 155, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, height);
    ctx.stroke();
    ctx.restore();
  }

  return {
    id: "yeongsil",
    init(w, h) {
      width = w;
      height = h;
      this.reset();
    },
    resize(w, h) {
      width = w;
      height = h;
      if (phase === "playing") {
        const origin = getClusterOrigin();
        const west = getWestTarget();
        youngestX = lerp(origin.x, west.x, separation);
        youngestY = lerp(origin.y, west.y, separation);
      }
    },
    reset() {
      time = 0;
      phase = "playing";
      dragging = false;
      holdingLeftKey = false;
      separation = 0;
      petrifyTimer = 0;
      splitReveal = 0;
      cinematicTimer = 0;
      lastHudKey = "";
      initPillars();
      const origin = getClusterOrigin();
      youngestX = origin.x;
      youngestY = origin.y;
      vfx.clear();
      ctxEnv.audio?.setCalmness(0.2);
      emitHud();
    },
    onPointerDown(x, y) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      const dist = Math.hypot(x - youngestX, y - youngestY);
      const origin = getClusterOrigin();
      const nearOrigin = Math.hypot(x - origin.x, y - origin.y) < 92;
      if (dist < 64 || nearOrigin) {
        dragging = true;
        emitHud();
      } else {
        vfx.spawnCaption("빛나는 막내 발자국을 잡아 왼쪽으로 끌어 보세요", youngestX, youngestY - 40, "#c5b59b");
      }
    },
    onPointerMove(x, y) {
      if (phase !== "playing" || !dragging) return;
      const origin = getClusterOrigin();
      const west = getWestTarget();
      const span = Math.max(80, origin.x - west.x);
      const nextSep = clamp((origin.x - x) / span, 0, 1);
      if (nextSep > separation + 0.015) {
        ctxEnv.audio?.playDragTick(nextSep);
        if (Math.random() < 0.45) {
          vfx.spawnBurst(x, y, 2, {
            colors: ["#95dbd7", "#e7eeff"],
            speedMin: 12,
            speedMax: 48,
            sizeMin: 1.5,
            sizeMax: 3.2,
            gravity: -15,
            lifeMin: 0.25,
            lifeMax: 0.55,
          });
        }
      }
      separation = nextSep;
      youngestX = lerp(origin.x, west.x, separation);
      youngestY = lerp(origin.y, west.y, separation) + clamp((y - origin.y) * 0.22, -32, 32);
      emitHud();
      if (separation >= 0.96) {
        triggerSeparationComplete();
      }
    },
    onPointerUp() {
      if (phase !== "playing") return;
      dragging = false;
      emitHud();
    },
    onKeyDown(code) {
      ctxEnv.audio?.unlock();
      if (code === "ArrowLeft" || code === "KeyA") {
        holdingLeftKey = true;
      }
    },
    onKeyUp(code) {
      if (code === "ArrowLeft" || code === "KeyA") {
        holdingLeftKey = false;
      }
    },
    update(dt) {
      if (vfx.stepHitstop(dt)) return;
      time += dt;
      vfx.update(dt);

      if (phase === "playing") {
        const origin = getClusterOrigin();
        const west = getWestTarget();
        if (holdingLeftKey) {
          separation = clamp(separation + dt * 0.58, 0, 1);
          ctxEnv.audio?.playDragTick(separation);
          youngestX = lerp(origin.x, west.x, separation);
          youngestY = lerp(origin.y, west.y, separation);
          emitHud();
          if (separation >= 0.96) {
            triggerSeparationComplete();
          }
        } else if (!dragging && separation > 0) {
          // 손을 놓으면 부드럽게 약간 되돌아와 장력을 체감시킴
          separation = Math.max(0, separation - dt * 0.45);
          youngestX = lerp(origin.x, west.x, separation);
          youngestY = lerp(origin.y, west.y, separation);
          emitHud();
        }
      } else if (phase === "transition") {
        petrifyTimer += dt;
        const ridgeY = height * 0.64;
        pillars.forEach((p, idx) => {
          const delay = idx * 0.22;
          const local = clamp((petrifyTimer - delay) / 0.45, 0, 1);
          p.solid = local;
          if (local > 0.35 && !p.petrifiedAudio) {
            p.petrifiedAudio = true;
            ctxEnv.audio?.playPetrify(idx);
            vfx.triggerShake(2.4);
            vfx.spawnBurst(width * p.xRatio, ridgeY + 12, 8, {
              colors: ["#c5b59b", "#6aa4a0", "#e7eeff"],
              speedMin: 20,
              speedMax: 85,
              gravity: 80,
              lifeMin: 0.35,
              lifeMax: 0.7,
            });
          }
        });

        if (petrifyTimer > 2.0) {
          splitReveal = easeOutCubic((petrifyTimer - 2.0) / 1.35);
        }
        if (petrifyTimer >= 3.45) {
          phase = "cinematic";
          splitReveal = 1;
          cinematicTimer = 0;
          ctxEnv.audio?.setCalmness(1);
          ctxEnv.audio?.playCinematicChord();
          emitHud();
        }
      } else {
        splitReveal = 1;
        cinematicTimer += dt;
        emitHud();
      }
    },
    render(ctx, w, h) {
      width = w;
      height = h;
      const shake = vfx.getShakeOffset();
      const ridgeY = h * 0.64;

      ctx.save();
      ctx.translate(shake.x, shake.y);

      // 한라산 밤하늘
      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, "#050b1f");
      sky.addColorStop(0.55, "#192d52");
      sky.addColorStop(1, "#0b1a30");
      ctx.fillStyle = sky;
      ctx.fillRect(-20, -20, w + 40, h + 40);

      drawStarfield(ctx, w, h, time, 0.72 + splitReveal * 0.25);
      drawMoon(ctx, w * 0.78, h * 0.2, Math.min(w, h) * 0.045, 0.55 + splitReveal * 0.4);

      // 멀리 보이는 산방산 방향 운해 능선
      ctx.save();
      ctx.fillStyle = "rgba(49, 72, 124, 0.42)";
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, ridgeY - 12);
      ctx.quadraticCurveTo(w * 0.25, ridgeY - 65, w * 0.52, ridgeY - 18);
      ctx.quadraticCurveTo(w * 0.78, ridgeY - 82, w, ridgeY - 24);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 영실 기암 열 (분할 시 오른쪽으로 약간 여유 이동)
      const pillarShift = splitReveal * (w * 0.05);
      drawBrotherPillars(ctx, ridgeY, pillarShift);
      drawYeongsilForest(ctx, 0, w, ridgeY);

      // 흐르는 운해 안개층
      ctx.save();
      for (let i = 0; i < 4; i += 1) {
        const mx = ((w * (0.2 + i * 0.3) - time * (10 + i * 3)) % (w + 280)) - 140;
        const my = ridgeY + 28 + (i % 2) * 18;
        const mg = ctx.createRadialGradient(mx, my, 12, mx, my, 150);
        mg.addColorStop(0, `rgba(199, 229, 244, ${0.14 * (1 - splitReveal * 0.4)})`);
        mg.addColorStop(1, "rgba(199, 229, 244, 0)");
        ctx.fillStyle = mg;
        ctx.beginPath();
        ctx.arc(mx, my, 150, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // [창작] 겹친 발자국의 빛 & 서쪽 분리 인터랙션
      if (phase === "playing") {
        const origin = getClusterOrigin();
        const west = getWestTarget();

        // 서쪽 목적지(차귀도 방향) 관문 링
        ctx.save();
        const pulse = 0.7 + 0.3 * Math.sin(time * 3);
        ctx.strokeStyle = `rgba(149, 219, 215, ${0.35 + separation * 0.55})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.arc(west.x, west.y, 34 + pulse * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '700 12px "Gowun Batang", serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "#95dbd7";
        ctx.fillText("← 서쪽 · 차귀도 방향", west.x, west.y - 46);

        // 안내 점선 경로
        ctx.strokeStyle = "rgba(231, 238, 255, 0.22)";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 8]);
        ctx.beginPath();
        ctx.moveTo(origin.x - 24, origin.y);
        ctx.lineTo(west.x + 36, west.y);
        ctx.stroke();
        ctx.setLineDash([]);

        // 형들의 겹친 발자국 빛무리
        for (let i = 0; i < 6; i += 1) {
          const ang = (i / 6) * Math.PI * 2 + time * 0.3;
          const ox = origin.x + Math.cos(ang) * 20;
          const oy = origin.y + Math.sin(ang) * 11;
          drawFootprintGlyph(ctx, ox, oy, 0.9, "#c5b59b", 0.45);
        }

        // 장력 빛줄 (떼어낼수록 팽팽해짐)
        if (separation > 0.02) {
          ctx.strokeStyle = `rgba(149, 219, 215, ${0.8 - separation * 0.45})`;
          ctx.lineWidth = Math.max(1, 3.2 - separation * 2);
          ctx.beginPath();
          ctx.moveTo(origin.x, origin.y);
          const midX = (origin.x + youngestX) * 0.5;
          const midY = (origin.y + youngestY) * 0.5 + Math.sin(time * 24) * separation * 4;
          ctx.quadraticCurveTo(midX, midY, youngestX, youngestY);
          ctx.stroke();
        }

        // 잡아서 옮기는 막내 발자국 오브젝트
        const aura = ctx.createRadialGradient(youngestX, youngestY, 4, youngestX, youngestY, 42);
        aura.addColorStop(0, "rgba(149, 219, 215, 0.52)");
        aura.addColorStop(1, "rgba(149, 219, 215, 0)");
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(youngestX, youngestY, 42, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = dragging ? "#f6e7c1" : "#95dbd7";
        ctx.lineWidth = dragging ? 3 : 2;
        ctx.beginPath();
        ctx.arc(youngestX, youngestY, 24 + (dragging ? 4 : Math.sin(time * 4) * 2.5), 0, Math.PI * 2);
        ctx.stroke();

        drawFootprintGlyph(ctx, youngestX, youngestY, 1.35, "#e7eeff", 0.98, true);

        ctx.font = '700 12px "Pretendard", sans-serif';
        ctx.fillStyle = "#e7eeff";
        ctx.fillText("막내 발자취 (드래그)", youngestX, youngestY + 42);
        ctx.restore();
      }

      // [채록 장면] 분할 화면 (왼쪽 차귀도 · 오른쪽 영실 기암 열)
      const splitX = w * 0.39 * splitReveal;
      if (splitReveal > 0.01) {
        drawChagwidoSplitPanel(ctx, splitX);
        ctx.save();
        ctx.globalAlpha = splitReveal;
        ctx.font = '700 12px "Gowun Batang", serif';
        ctx.fillStyle = "rgba(231, 238, 255, 0.85)";
        ctx.textAlign = "right";
        ctx.fillText("한라산 영실 · 499 기암 열", w - 16, h - 22);
        ctx.restore();
      }

      vfx.render(ctx, w, h);
      ctx.restore();
    },
  };
}
