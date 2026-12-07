import { drawMythKeywordProp } from "../../myth-props";
import { drawJejuBackdrop } from "../../scenery";
import { getStageVisual, type ConnectVisual } from "../../stage-visuals";
import type { MythStageController, MythStageMeta, StageEngineContext, StagePhase } from "../../types";
import { lerp, VfxSystem } from "../../vfx";

type Waypoint = { xNorm: number; yNorm: number; label?: string };

/**
 * [물길 · 부표 · 빛길 잇기] 설화 맞춤 엔진.
 * 평대→김녕 수량 반비례 이동(가릿뱅디), 이레 물빛→빗줄기(용연),
 * 바다→연못 3쌍(혼인지), 포구 진입 바람(복덕개), 빈자리 귀환(광평당),
 * 마라도 등불 부표(토산·마라도) 등 설화별 고유 경로와 실시간 환경 변화를 그립니다.
 */
export function createConnectArchetypeStage(
  meta: MythStageMeta,
  ctxEnv: StageEngineContext,
): MythStageController {
  const visual = getStageVisual(meta.placeId) as ConnectVisual;
  const vfx = new VfxSystem();
  let width = 800;
  let height = 500;
  let time = 0;
  let phase: StagePhase = "playing";
  let connectedCount = 1;
  let dragging = false;
  let pointerX = 0;
  let pointerY = 0;
  let transitionTimer = 0;
  let cinematicTimer = 0;
  let lastHudKey = "";

  const waypoints: Waypoint[] = (() => {
    switch (visual) {
      case "seven-rain": // 용연: 이레(5 기점) 마른 수면 가로 반사선
        return [
          { xNorm: 0.16, yNorm: 0.62, label: "1일" },
          { xNorm: 0.33, yNorm: 0.58, label: "2일" },
          { xNorm: 0.5, yNorm: 0.62, label: "4일" },
          { xNorm: 0.67, yNorm: 0.58, label: "6일" },
          { xNorm: 0.84, yNorm: 0.54, label: "이레" },
        ];
      case "harbor-wind": // 귀덕 복덕개: 서쪽 바다 → 포구 입구 커브
        return [
          { xNorm: 0.14, yNorm: 0.42, label: "초하루" },
          { xNorm: 0.34, yNorm: 0.36 },
          { xNorm: 0.54, yNorm: 0.44 },
          { xNorm: 0.68, yNorm: 0.58 },
          { xNorm: 0.82, yNorm: 0.52, label: "복덕개" },
        ];
      case "warm-seat": // 광평당: 마을로 갔다 빈자리로 되돌아오는 왕복 곡선
        return [
          { xNorm: 0.24, yNorm: 0.6, label: "빈자리" },
          { xNorm: 0.52, yNorm: 0.42 },
          { xNorm: 0.78, yNorm: 0.48, label: "밥" },
          { xNorm: 0.52, yNorm: 0.64 },
          { xNorm: 0.28, yNorm: 0.56, label: "정성" },
        ];
      case "water-transfer": // 가릿뱅디: 평대 들 → 김녕 입산봉
        return [
          { xNorm: 0.18, yNorm: 0.56, label: "평대" },
          { xNorm: 0.35, yNorm: 0.48 },
          { xNorm: 0.52, yNorm: 0.52 },
          { xNorm: 0.68, yNorm: 0.44 },
          { xNorm: 0.82, yNorm: 0.54, label: "입산봉" },
        ];
      case "pond-pairs": // 혼인지: 온평 바다 → 연못 3쌍
        return [
          { xNorm: 0.16, yNorm: 0.58, label: "온평" },
          { xNorm: 0.36, yNorm: 0.42 },
          { xNorm: 0.54, yNorm: 0.56 },
          { xNorm: 0.72, yNorm: 0.42 },
          { xNorm: 0.82, yNorm: 0.56, label: "혼인지" },
        ];
      default: // marado-buoys: 먼바다로 뻗어가는 등불 부표
        return [
          { xNorm: 0.16, yNorm: 0.62, label: "해안" },
          { xNorm: 0.34, yNorm: 0.54 },
          { xNorm: 0.52, yNorm: 0.48 },
          { xNorm: 0.7, yNorm: 0.44 },
          { xNorm: 0.84, yNorm: 0.4, label: "마라도" },
        ];
    }
  })();

  function emitHud(toast?: string) {
    const cinematicStep = cinematicTimer < 2.2 ? 0 : 1;
    const stepsDone = connectedCount - 1;
    const totalSteps = waypoints.length - 1;
    const hint =
      phase === "playing"
        ? stepsDone === 0
          ? meta.creativePrompt
          : `빛길을 다음 표식으로 이어 주세요 (${stepsDone}/${totalSteps})`
        : phase === "transition"
          ? "빛길이 하나로 이어지며 풍경이 깨어납니다…"
          : "채록 결말 감상 중";
    const key = `${phase}|${stepsDone}|${cinematicStep}|${toast ?? ""}`;
    if (!toast && key === lastHudKey) return;
    lastHudKey = key;
    ctxEnv.onHudChange({
      phase,
      progress: stepsDone / totalSteps,
      hint,
      toast,
      cinematicStep,
      completed: phase === "cinematic",
    });
  }

  function connectNext() {
    if (phase !== "playing" || connectedCount >= waypoints.length) return;
    const wp = waypoints[connectedCount];
    const wx = wp.xNorm * width;
    const wy = wp.yNorm * height;
    connectedCount += 1;

    vfx.triggerShake(4.5);
    vfx.spawnShockwave(wx, wy, 78, "#95dbd7", 3, 0.55);
    vfx.spawnBurst(wx, wy, 18, {
      colors: ["#95dbd7", "#f6e7c1", "#e7eeff"],
      speedMin: 40,
      speedMax: 180,
      gravity: 40,
    });
    ctxEnv.audio?.playShatter(connectedCount);
    ctxEnv.audio?.setCalmness((connectedCount - 1) / (waypoints.length - 1));

    if (connectedCount >= waypoints.length) {
      phase = "transition";
      transitionTimer = 0;
      vfx.triggerHitstop(0.055);
      vfx.triggerFlash(0.26, "#95dbd7");
      vfx.spawnCaption(meta.stepLabels?.[0] ?? "길이 온전히 이어졌습니다", width * 0.5, height * 0.34, "#f6e7c1");
      emitHud("모든 빛길이 이어졌습니다");
    } else {
      emitHud(wp.label ? `${wp.label} 연결` : `빛길 연결 (${connectedCount - 1}/${waypoints.length - 1})`);
    }
  }

  function tryTouchWaypoint(x: number, y: number) {
    if (connectedCount >= waypoints.length) return;
    const next = waypoints[connectedCount];
    if (Math.hypot(x - next.xNorm * width, y - next.yNorm * height) <= 54) {
      connectNext();
    }
  }

  function renderMythExtras(ctx: CanvasRenderingContext2D, w: number, h: number, progress: number) {
    ctx.save();
    if (visual === "water-transfer") {
      // 가릿뱅디: 평대 물웅덩이(점점 마름) ↔ 김녕 입산봉 샘(점점 차오름)
      const leftR = lerp(52, 12, progress);
      const rightR = lerp(12, 56, progress);
      ctx.fillStyle = "rgba(106, 164, 160, 0.45)";
      ctx.beginPath();
      ctx.ellipse(w * 0.18, h * 0.62, leftR, leftR * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(149, 219, 215, 0.65)";
      ctx.beginPath();
      ctx.ellipse(w * 0.82, h * 0.6, rightR, rightR * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (visual === "warm-seat") {
      // 광평당: 여인이 앉았던 빈자리에 번지는 따뜻한 금빛 온기
      const glow = ctx.createRadialGradient(w * 0.24, h * 0.6, 6, w * 0.24, h * 0.6, 35 + progress * 85);
      glow.addColorStop(0, `rgba(255, 224, 150, ${0.2 + progress * 0.72})`);
      glow.addColorStop(1, "rgba(255, 224, 150, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(w * 0.24, h * 0.6, 35 + progress * 85, 0, Math.PI * 2);
      ctx.fill();
    } else if (visual === "pond-pairs") {
      // 혼인지: 오른쪽 연못에 피어나는 둥근 파문
      for (let i = 0; i < 3; i += 1) {
        const rx = 24 + i * 24 + Math.sin(time * 2 + i) * 5;
        ctx.strokeStyle = `rgba(149, 219, 215, ${0.2 + progress * 0.55})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(w * 0.82, h * 0.58, rx, rx * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  return {
    id: meta.placeId,
    init(w, h) {
      width = w;
      height = h;
      this.reset();
    },
    resize(w, h) {
      width = w;
      height = h;
    },
    reset() {
      time = 0;
      phase = "playing";
      connectedCount = 1;
      dragging = false;
      transitionTimer = 0;
      cinematicTimer = 0;
      lastHudKey = "";
      vfx.clear();
      ctxEnv.audio?.setCalmness(0);
      emitHud();
    },
    onPointerDown(x, y) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      dragging = true;
      pointerX = x;
      pointerY = y;
      tryTouchWaypoint(x, y);
    },
    onPointerMove(x, y) {
      if (!dragging || phase !== "playing") return;
      pointerX = x;
      pointerY = y;
      tryTouchWaypoint(x, y);
    },
    onPointerUp() {
      dragging = false;
    },
    onKeyDown(code) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      if (code === "Space" || code === "Enter" || code === "ArrowRight") {
        connectNext();
      }
    },
    onKeyUp() {},
    update(dt) {
      if (vfx.stepHitstop(dt)) return;
      time += dt;
      vfx.update(dt);

      if (phase === "transition") {
        transitionTimer += dt;
        if (transitionTimer >= 1.65) {
          phase = "cinematic";
          cinematicTimer = 0;
          ctxEnv.audio?.setCalmness(1);
          ctxEnv.audio?.playCinematicChord();
          emitHud();
        }
      } else if (phase === "cinematic") {
        cinematicTimer += dt;
        emitHud();
      }
    },
    render(ctx, w, h) {
      width = w;
      height = h;
      const shake = vfx.getShakeOffset();
      const progress = (connectedCount - 1) / (waypoints.length - 1);

      ctx.save();
      ctx.translate(shake.x, shake.y);
      drawJejuBackdrop(ctx, w, h, time, meta.backdrop, meta.atmosphere, progress);
      drawMythKeywordProp(ctx, meta.placeId, w, h, time, progress);
      renderMythExtras(ctx, w, h, progress);

      ctx.save();
      ctx.strokeStyle = "rgba(149, 219, 215, 0.25)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      waypoints.forEach((wp, idx) => {
        const x = wp.xNorm * w;
        const y = wp.yNorm * h;
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);

      if (connectedCount > 1) {
        ctx.strokeStyle = visual === "marado-buoys" || visual === "warm-seat" ? "#f6e7c1" : "#95dbd7";
        ctx.lineWidth = 3.4;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 12;
        ctx.beginPath();
        for (let i = 0; i < connectedCount; i += 1) {
          const x = waypoints[i].xNorm * w;
          const y = waypoints[i].yNorm * h;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      if (dragging && phase === "playing" && connectedCount < waypoints.length) {
        const prev = waypoints[connectedCount - 1];
        ctx.strokeStyle = "rgba(246, 231, 193, 0.8)";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(prev.xNorm * w, prev.yNorm * h);
        ctx.lineTo(pointerX, pointerY);
        ctx.stroke();
      }

      waypoints.forEach((wp, idx) => {
        const x = wp.xNorm * w;
        const y = wp.yNorm * h;
        const done = idx < connectedCount;
        const isNext = idx === connectedCount && phase === "playing";
        const r = isNext ? 20 + Math.sin(time * 5) * 3 : 10;

        ctx.fillStyle = done ? "#f6e7c1" : isNext ? "#95dbd7" : "rgba(231, 238, 255, 0.35)";
        ctx.beginPath();
        ctx.arc(x, y, done ? 8 : 7, 0, Math.PI * 2);
        ctx.fill();

        if (isNext) {
          ctx.strokeStyle = "#e7eeff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(x, y, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (wp.label) {
          ctx.font = '700 11px "Gowun Batang", serif';
          ctx.textAlign = "center";
          ctx.fillStyle = done ? "#f6e7c1" : "#e7eeff";
          ctx.fillText(wp.label, x, y - 24);
        }
      });
      ctx.restore();

      vfx.render(ctx, w, h);
      ctx.restore();
    },
  };
}
