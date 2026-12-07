import type { MythStageController, StageEngineContext, StagePhase } from "../types";
import { clamp, drawInkOcean, drawMoon, drawStarfield, easeOutCubic, lerp, VfxSystem } from "../vfx";

type RainDrop = { x: number; y: number; len: number; speed: number };

const TOTAL_LAYERS = 3;
const CRY_PERIOD = 2.55; // 초 단위 백마 울음 박자

export function createYongduamStage(ctxEnv: StageEngineContext): MythStageController {
  const vfx = new VfxSystem();
  let width = 800;
  let height = 500;
  let time = 0;
  let phase: StagePhase = "playing";
  let brokenLayers = 0; // 0..3
  let cryCycle = 0.55; // 첫 울음이 너무 오래 걸리지 않게 시작
  let crySoundPlayedInCycle = false;
  let storminess = 1; // 1(폭풍) -> 0(맑음)
  let cameraLower = 0; // 0(일반) -> 1(수면 높이 로우앵글)
  let transitionTimer = 0;
  let cinematicTimer = 0;
  let lightningAlpha = 0;
  let ringPulseBounce = 0;
  let rain: RainDrop[] = [];
  let lastHudKey = "";

  function seedRain() {
    rain = Array.from({ length: 84 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      len: 14 + Math.random() * 20,
      speed: 520 + Math.random() * 280,
    }));
  }

  function emitHud(toast?: string) {
    const cinematicStep = cinematicTimer < 2.2 ? 0 : 1;
    const hint =
      phase === "playing"
        ? brokenLayers === 0
          ? "백마의 첫 번째 울음 링이 겹칠 때 화면을 탭(또는 Space)하세요"
          : brokenLayers === 1
            ? "두 번째 울음 박자에 맞춰 가운데 메아리막을 터뜨리세요"
            : "마지막 세 번째 울음에 맞춰 메아리막을 걷어 내세요"
        : phase === "transition"
          ? "비바람이 걷히며 수면이 가라앉고 있습니다…"
          : "채록 결말 감상 중";
    const key = `${phase}|${brokenLayers}|${cinematicStep}|${toast ?? ""}`;
    if (!toast && key === lastHudKey) return;
    lastHudKey = key;
    ctxEnv.onHudChange({
      phase,
      progress: brokenLayers / TOTAL_LAYERS,
      hint,
      toast,
      cinematicStep,
      completed: phase === "cinematic",
    });
  }

  function getRingCenter() {
    return {
      cx: width * 0.52,
      cy: height * (0.44 + cameraLower * 0.08),
    };
  }

  function getActiveTargetRadius() {
    const base = Math.min(width, height) * 0.14;
    const remaining = TOTAL_LAYERS - brokenLayers; // 3, 2, 1
    return base * (0.68 + remaining * 0.34);
  }

  function getCryWaveProgress() {
    // 0 -> 1 수축 (0.72 ~ 0.96 구간이 공명 타격 창)
    return clamp(cryCycle / CRY_PERIOD, 0, 1);
  }

  function isInStrikeWindow() {
    const p = getCryWaveProgress();
    return p >= 0.68 && p <= 0.96;
  }

  function attemptStrike() {
    ctxEnv.audio?.unlock();
    if (phase !== "playing") return;

    const { cx, cy } = getRingCenter();
    if (isInStrikeWindow()) {
      brokenLayers += 1;
      ringPulseBounce = 1;
      vfx.triggerHitstop(0.058);
      vfx.triggerShake(8 + brokenLayers * 3.5);
      vfx.triggerFlash(0.32 + brokenLayers * 0.08, "#e7eeff");
      vfx.spawnShockwave(cx, cy, Math.min(width, height) * (0.34 + brokenLayers * 0.12), "#95dbd7", 4, 0.72);
      vfx.spawnShockwave(cx, cy, Math.min(width, height) * 0.24, "#e7eeff", 2.5, 0.5);
      vfx.spawnBurst(cx, cy, 26 + brokenLayers * 10, {
        colors: ["#e7eeff", "#95dbd7", "#c5b59b", "#416d86"],
        speedMin: 70,
        speedMax: 320,
        sizeMin: 2,
        sizeMax: 6.5,
        gravity: 95,
      });

      ctxEnv.audio?.playShatter(brokenLayers);
      if (brokenLayers < TOTAL_LAYERS) {
        ctxEnv.audio?.playThunder();
        lightningAlpha = 0.72;
        const labels = ["첫 번째 메아리막 파쇄!", "두 번째 메아리막 파쇄!", "세 겹 메아리막 소멸!"];
        vfx.spawnCaption(labels[brokenLayers - 1], cx, cy - 34, "#95dbd7");
        cryCycle = 0.2;
        crySoundPlayedInCycle = false;
        emitHud(labels[brokenLayers - 1]);
      } else {
        vfx.spawnCaption("비바람이 걷힙니다", cx, cy - 36, "#e7eeff");
        phase = "transition";
        transitionTimer = 0;
        ctxEnv.audio?.setCalmness(1);
        emitHud("세 겹 메아리막이 모두 걷혔습니다");
      }
    } else {
      ringPulseBounce = -0.5;
      vfx.triggerShake(3.5);
      vfx.spawnCaption("울음 링이 겹칠 때 맞춰 보세요", cx, cy - 36, "#c5b59b");
      ctxEnv.audio?.playMiss();
      emitHud("울음 파동이 링에 닿을 때 다시 눌러 보세요");
    }
  }

  /** 수면 위 측면 용두암(거친 아아 용암벽 · 턱 아래 빈 공간 · 하늘 향한 용머리) */
  function drawYongduamSilhouette(
    ctx: CanvasRenderingContext2D,
    horizonY: number,
    revealAlpha: number,
    moonlight: number,
  ) {
    if (revealAlpha <= 0.01) return;
    ctx.save();
    const scale = Math.min(width / 820, height / 480) * (0.95 + cameraLower * 0.28);
    const ox = width * 0.5;
    const baseY = horizonY + 18 * scale;

    ctx.translate(ox, baseY);
    ctx.scale(scale, scale);

    // 배후 먼 탑동 해안의 아주 은은한 불빛 점 (원경 참고 구도)
    if (moonlight > 0.25) {
      ctx.save();
      ctx.globalAlpha = moonlight * 0.35;
      for (let i = 0; i < 11; i += 1) {
        const lx = 150 + i * 24;
        const ly = -16 - (i % 3) * 4;
        ctx.fillStyle = i % 2 === 0 ? "#c5b59b" : "#e7eeff";
        ctx.fillRect(lx, ly, 2.5, 2.5);
      }
      ctx.restore();
    }

    // 수면 반사 그림자
    ctx.save();
    ctx.globalAlpha = revealAlpha * (0.28 + moonlight * 0.22);
    ctx.scale(1, -0.42);
    ctx.fillStyle = "#040a1a";
    traceYongduamPath(ctx);
    ctx.fill();
    ctx.restore();

    // 본체 용두암 실루엣 (현무암 먹빛 + 달빛 림라이트)
    ctx.globalAlpha = revealAlpha;
    const rockGrad = ctx.createLinearGradient(-150, -180, 120, 30);
    rockGrad.addColorStop(0, "#1d2c42");
    rockGrad.addColorStop(0.55, "#0d172b");
    rockGrad.addColorStop(1, "#050b1c");
    ctx.fillStyle = rockGrad;
    traceYongduamPath(ctx);
    ctx.fill();

    // 윗능선 은빛 달빛 윤곽선 (수묵담채 하이라이트)
    ctx.strokeStyle = `rgba(231, 238, 255, ${0.15 + moonlight * 0.65})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-168, 4);
    ctx.lineTo(-142, -52);
    ctx.lineTo(-110, -82);
    ctx.lineTo(-76, -124);
    ctx.lineTo(-42, -162);
    ctx.lineTo(-6, -182);
    ctx.lineTo(30, -172);
    ctx.lineTo(68, -190);
    ctx.lineTo(106, -176);
    ctx.lineTo(122, -152);
    ctx.stroke();

    // 거친 아아 용암벽 결 (짧은 수묵 붓터치)
    ctx.strokeStyle = `rgba(149, 219, 215, ${0.08 + moonlight * 0.16})`;
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-95 + i * 24, -22 - i * 16);
      ctx.lineTo(-72 + i * 24, -55 - i * 15);
      ctx.stroke();
    }

    ctx.restore();
  }

  function traceYongduamPath(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    // 왼쪽 물에 잠긴 몸체 기슭
    ctx.moveTo(-185, 16);
    ctx.lineTo(-168, 2);
    ctx.lineTo(-142, -52);
    ctx.lineTo(-110, -82);
    ctx.lineTo(-76, -124);
    // 하늘을 향해 치솟은 용 목덜미와 뿔·주둥이 윤곽
    ctx.lineTo(-42, -162);
    ctx.lineTo(-6, -182);
    ctx.lineTo(14, -196);
    ctx.lineTo(30, -172);
    ctx.lineTo(68, -190);
    ctx.lineTo(106, -176);
    ctx.lineTo(126, -148);
    ctx.lineTo(116, -124);
    // 용의 벌린 입과 턱 아래 빈 공간(조사 문서 근경 포인트)
    ctx.lineTo(74, -128);
    ctx.lineTo(94, -104);
    ctx.lineTo(62, -96);
    ctx.lineTo(28, -94);
    // 턱 아래로 깊게 파인 아치형 빈 공간
    ctx.quadraticCurveTo(8, -74, 20, -34);
    ctx.lineTo(38, -8);
    ctx.lineTo(54, 16);
    ctx.closePath();
  }

  /** [창작] 백마의 세 울음 파동 + 세 겹 메아리막 */
  function drawEchoMembranes(ctx: CanvasRenderingContext2D) {
    if (phase !== "playing") return;
    const { cx, cy } = getRingCenter();
    const base = Math.min(width, height) * 0.14;
    const cryP = getCryWaveProgress();
    const inWin = isInStrikeWindow();
    const targetR = getActiveTargetRadius();

    ctx.save();
    // 백마의 영혼빛 실루엣(추상적 수묵 빛형상 — 중앙에 은은히 일렁임)
    const aura = ctx.createRadialGradient(cx, cy, 4, cx, cy, targetR * 1.45);
    aura.addColorStop(0, inWin ? "rgba(231, 238, 255, 0.34)" : "rgba(149, 219, 215, 0.18)");
    aura.addColorStop(0.55, "rgba(65, 109, 134, 0.1)");
    aura.addColorStop(1, "rgba(5, 12, 34, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, targetR * 1.45, 0, Math.PI * 2);
    ctx.fill();

    // 남은 메아리막 겹 그리기
    const remaining = TOTAL_LAYERS - brokenLayers;
    for (let layer = 1; layer <= remaining; layer += 1) {
      const r = base * (0.68 + layer * 0.34) + Math.sin(time * 2.5 + layer) * 3 + ringPulseBounce * 8;
      const isOuter = layer === remaining;
      ctx.strokeStyle = isOuter
        ? inWin
          ? "#e7eeff"
          : "rgba(149, 219, 215, 0.85)"
        : "rgba(149, 219, 215, 0.32)";
      ctx.lineWidth = isOuter ? (inWin ? 4.2 : 2.6) : 1.5;
      ctx.setLineDash(isOuter ? [] : [8, 8]);
      ctx.beginPath();
      for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.14) {
        const wobble = Math.sin(a * 5 + time * 3.1 + layer) * (isOuter ? 3.2 : 1.8);
        const px = cx + Math.cos(a) * (r + wobble);
        const py = cy + Math.sin(a) * (r + wobble);
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 백마 울음 수축 파동 링 (바깥 -> 타격 목표 반경으로 수축)
    const startR = targetR * 2.15;
    const cryR = lerp(startR, targetR * 0.82, easeOutCubic(cryP));
    const cryAlpha = cryP < 0.1 ? cryP / 0.1 : cryP > 0.96 ? (1 - cryP) / 0.04 : 0.92;
    ctx.globalAlpha = clamp(cryAlpha, 0, 1);
    ctx.strokeStyle = inWin ? "#f6e7c1" : "#c5b59b";
    ctx.lineWidth = inWin ? 4.5 : 2.4;
    ctx.shadowColor = inWin ? "#f6e7c1" : "#95dbd7";
    ctx.shadowBlur = inWin ? 18 : 8;
    ctx.beginPath();
    ctx.arc(cx, cy, cryR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // 캔버스 내부 중앙 시그널 (타이밍 창 열릴 때 직관적 안내)
    ctx.globalAlpha = 1;
    ctx.textAlign = "center";
    ctx.font = '700 13px "Pretendard", sans-serif';
    ctx.fillStyle = inWin ? "#f6e7c1" : "rgba(231, 238, 255, 0.72)";
    ctx.fillText(
      inWin ? "지금 터뜨리세요!" : `남은 메아리막 ${remaining}겹`,
      cx,
      cy + targetR + 30,
    );
    ctx.restore();
  }

  return {
    id: "yongduam",
    init(w, h) {
      width = w;
      height = h;
      seedRain();
      this.reset();
    },
    resize(w, h) {
      width = w;
      height = h;
      seedRain();
    },
    reset() {
      time = 0;
      phase = "playing";
      brokenLayers = 0;
      cryCycle = 0.75;
      crySoundPlayedInCycle = false;
      storminess = 1;
      cameraLower = 0;
      transitionTimer = 0;
      cinematicTimer = 0;
      lightningAlpha = 0;
      ringPulseBounce = 0;
      lastHudKey = "";
      vfx.clear();
      ctxEnv.audio?.setCalmness(0);
      emitHud();
    },
    onPointerDown() {
      attemptStrike();
    },
    onPointerMove() {},
    onPointerUp() {},
    onKeyDown(code) {
      if (code === "Space" || code === "Enter") {
        attemptStrike();
      }
    },
    onKeyUp() {},
    update(dt) {
      if (vfx.stepHitstop(dt)) return;
      time += dt;
      vfx.update(dt);
      ringPulseBounce *= Math.pow(0.04, dt);
      lightningAlpha = Math.max(0, lightningAlpha - dt * 2.8);

      const targetStorm = phase === "playing" ? 1 - brokenLayers * 0.28 : 0;
      storminess = lerp(storminess, targetStorm, Math.min(1, dt * 1.9));
      ctxEnv.audio?.setCalmness(1 - storminess);

      if (phase === "playing") {
        cryCycle += dt;
        if (cryCycle >= CRY_PERIOD * 0.52 && !crySoundPlayedInCycle) {
          crySoundPlayedInCycle = true;
          ctxEnv.audio?.playNeigh(brokenLayers);
        }
        if (cryCycle >= CRY_PERIOD) {
          cryCycle -= CRY_PERIOD;
          crySoundPlayedInCycle = false;
        }
      } else if (phase === "transition") {
        transitionTimer += dt;
        cameraLower = easeOutCubic(transitionTimer / 2.1);
        if (transitionTimer >= 2.2) {
          phase = "cinematic";
          cinematicTimer = 0;
          ctxEnv.audio?.playCinematicChord();
          emitHud();
        }
      } else {
        cameraLower = 1;
        cinematicTimer += dt;
        emitHud();
      }

      // 빗발 이동
      const rainScale = Math.max(0, storminess);
      if (rainScale > 0.04) {
        for (const drop of rain) {
          drop.x -= drop.speed * 0.24 * dt * (0.5 + rainScale);
          drop.y += drop.speed * dt * (0.55 + rainScale * 0.7);
          if (drop.y > height + 20) {
            drop.y = -20;
            drop.x = Math.random() * (width + 140);
          }
          if (drop.x < -30) {
            drop.x = width + 40;
          }
        }
      }
    },
    render(ctx, w, h) {
      width = w;
      height = h;
      const shake = vfx.getShakeOffset();
      const horizonY = h * lerp(0.62, 0.72, cameraLower);

      ctx.save();
      ctx.translate(shake.x, shake.y);

      // 밤하늘 그라데이션 (폭풍 먹색 -> 맑은 제주 밤바다 남색)
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, storminess > 0.5 ? "#060a18" : "#08122b");
      sky.addColorStop(0.6, storminess > 0.5 ? "#121f35" : "#1f3763");
      sky.addColorStop(1, storminess > 0.5 ? "#263c52" : "#3a657f");
      ctx.fillStyle = sky;
      ctx.fillRect(-20, -20, w + 40, horizonY + 30);

      // 맑아지며 드러나는 별과 달
      const clearness = 1 - storminess;
      drawStarfield(ctx, w, h, time, clamp(clearness * 1.15 - 0.1, 0, 1));
      drawMoon(ctx, w * 0.22, h * (0.22 - cameraLower * 0.03), Math.min(w, h) * 0.045, clamp(clearness * 1.2 - 0.15, 0, 1));

      // 먹구름 층 (폭풍 강도에 따라 걷힘)
      if (storminess > 0.05) {
        ctx.save();
        ctx.globalAlpha = storminess * 0.72;
        for (let i = 0; i < 5; i += 1) {
          const cx = ((w * (0.15 + i * 0.22) + time * (12 + i * 4)) % (w + 260)) - 130;
          const cy = h * (0.12 + (i % 3) * 0.09);
          const cg = ctx.createRadialGradient(cx, cy, 20, cx, cy, 170);
          cg.addColorStop(0, "rgba(10, 18, 34, 0.92)");
          cg.addColorStop(1, "rgba(10, 18, 34, 0)");
          ctx.fillStyle = cg;
          ctx.beginPath();
          ctx.arc(cx, cy, 170, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // 번개 섬광
      if (lightningAlpha > 0.01) {
        ctx.save();
        ctx.globalAlpha = lightningAlpha * 0.32;
        ctx.fillStyle = "#e7eeff";
        ctx.fillRect(0, 0, w, horizonY);
        ctx.restore();
      }

      // 바다 수면
      drawInkOcean(ctx, w, h, horizonY, time, storminess, time * 0.35);

      // 달빛 수면 윤슬
      if (clearness > 0.25) {
        ctx.save();
        ctx.globalAlpha = (clearness - 0.25) * 0.6;
        const mx = w * 0.22;
        for (let i = 0; i < 12; i += 1) {
          const ry = horizonY + 10 + i * ((h - horizonY) / 14);
          const rw = (18 + i * 6) * (0.7 + 0.3 * Math.sin(time * 2.1 + i));
          ctx.fillStyle = "#e7eeff";
          ctx.fillRect(mx - rw * 0.5 + Math.sin(time + i) * 6, ry, rw, 1.8);
        }
        ctx.restore();
      }

      // 용두암 측면 실루엣 (진행할수록 선명하게 드러남)
      const rockAlpha = phase === "playing" ? 0.22 + brokenLayers * 0.22 : 1;
      drawYongduamSilhouette(ctx, horizonY, rockAlpha, clearness);

      // 가상 메아리막 + 백마 울음 파동
      drawEchoMembranes(ctx);

      // 빗발
      if (storminess > 0.05) {
        ctx.save();
        ctx.strokeStyle = `rgba(210, 232, 245, ${storminess * 0.42})`;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        for (const drop of rain) {
          ctx.moveTo(drop.x, drop.y);
          ctx.lineTo(drop.x - drop.len * 0.24, drop.y + drop.len);
        }
        ctx.stroke();
        ctx.restore();
      }

      vfx.render(ctx, w, h);
      ctx.restore();
    },
  };
}
