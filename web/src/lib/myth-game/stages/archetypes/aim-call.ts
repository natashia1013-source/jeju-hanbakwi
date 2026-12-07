import { drawMythKeywordProp } from "../../myth-props";
import { drawJejuBackdrop } from "../../scenery";
import { getStageVisual, type AimVisual } from "../../stage-visuals";
import type { MythStageController, MythStageMeta, StageEngineContext, StagePhase } from "../../types";
import { clamp, easeOutCubic, lerp, VfxSystem } from "../../vfx";

/**
 * [조준 · 포착 · 조율] 설화 맞춤 엔진.
 * 달력 원판 회전(두럭산), 3지혈 막 들어올리기(삼성혈), 낚싯줄 감기(화북 포구),
 * 수위 눈금(조천석), 화살 포물선(삼사석·상귀리·서귀), 거인의 흙/방석(돌문화공원·고근산),
 * 버티기/기울기(유반석·무반석) 등 설화 고유의 조작과 화면 변화를 구현합니다.
 */
export function createAimCallArchetypeStage(
  meta: MythStageMeta,
  ctxEnv: StageEngineContext,
): MythStageController {
  const visual = getStageVisual(meta.placeId) as AimVisual;
  const vfx = new VfxSystem();
  let width = 800;
  let height = 500;
  let time = 0;
  let phase: StagePhase = "playing";
  let handleX = 0.25;
  let handleY = 0.56;
  let dragging = false;
  let alignCharge = 0; // 0 -> 1
  let transitionTimer = 0;
  let cinematicTimer = 0;
  let lastHudKey = "";

  // 시각 스타일별 고유 시작/목표 좌표
  const layout = (() => {
    switch (visual) {
      case "earth-veil": // 아래 → 위로 막 들어올리기
        return { startX: 0.5, startY: 0.68, targetX: 0.5, targetY: 0.28 };
      case "depth-reel": // 물속 아래 → 수면 위로 감아올리기
        return { startX: 0.5, startY: 0.74, targetX: 0.5, targetY: 0.42 };
      case "flood-gauge": // 하천 수위 눈금 세로 맞추기
        return { startX: 0.62, startY: 0.7, targetX: 0.62, targetY: 0.44 };
      case "lunar-dial": // 보름달 원판 회전 정렬 (상단 정중앙)
        return { startX: 0.34, startY: 0.34, targetX: 0.5, targetY: 0.26 };
      case "giant-earth": // 위 → 아래 오름 능선에 내려놓기
      case "cloud-cushion":
        return { startX: 0.5, startY: 0.24, targetX: 0.5, targetY: 0.58 };
      case "immovable-rock": // 중앙 고정 버티기
        return { startX: 0.34, startY: 0.52, targetX: 0.5, targetY: 0.52 };
      case "tilting-rock": // 오른쪽으로 밀어 바위 기울이기
        return { startX: 0.44, startY: 0.5, targetX: 0.72, targetY: 0.54 };
      default: // arrow-arc: 왼쪽에서 오른쪽 낙하점으로 포물선 조준
        return { startX: 0.22, startY: 0.52, targetX: 0.74, targetY: 0.46 };
    }
  })();

  function emitHud(toast?: string) {
    const cinematicStep = cinematicTimer < 2.2 ? 0 : 1;
    const hint =
      phase === "playing"
        ? alignCharge > 0.2
          ? "빛이 공명하고 있습니다! 잠시 유지해 확정하세요"
          : meta.creativePrompt
        : phase === "transition"
          ? "자리가 정확히 맞아 설화의 풍경이 열립니다…"
          : "채록 결말 감상 중";
    const key = `${phase}|${Math.round(alignCharge * 10)}|${cinematicStep}|${toast ?? ""}`;
    if (!toast && key === lastHudKey) return;
    lastHudKey = key;
    ctxEnv.onHudChange({
      phase,
      progress: phase === "playing" ? alignCharge : 1,
      hint,
      toast,
      cinematicStep,
      completed: phase === "cinematic",
    });
  }

  function completeAlign() {
    if (phase !== "playing") return;
    phase = "transition";
    dragging = false;
    alignCharge = 1;
    transitionTimer = 0;
    const tx = layout.targetX * width;
    const ty = layout.targetY * height;
    vfx.triggerHitstop(0.06);
    vfx.triggerShake(visual === "immovable-rock" ? 4 : 9);
    vfx.triggerFlash(0.28, "#f6e7c1");
    vfx.spawnShockwave(tx, ty, Math.min(width, height) * 0.4, "#f6e7c1", 4, 0.8);
    vfx.spawnBurst(tx, ty, 30, {
      colors: ["#f6e7c1", "#95dbd7", "#e7eeff"],
      speedMin: 55,
      speedMax: 250,
      gravity: 60,
    });
    vfx.spawnCaption(meta.stepLabels?.[0] ?? "정확히 맞췄습니다!", tx, ty - 42, "#f6e7c1");
    ctxEnv.audio?.playShoutWave();
    ctxEnv.audio?.setCalmness(0.85);
    emitHud(`${meta.creativeObject} 정렬 완료`);
  }

  function renderMythVisual(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
    ctx.save();
    const ep = easeOutCubic(p);
    const tx = layout.targetX * w;
    const ty = layout.targetY * h;
    const hx = handleX * w;
    const hy = handleY * h;

    if (visual === "lunar-dial") {
      // 두럭산: 회전하는 달력 원판 + 보름달 정렬 시 수면 위로 떠오르는 바닷속 산등성이
      const dialX = w * 0.5;
      const dialY = h * 0.36;
      const dialR = Math.min(w, h) * 0.16;
      ctx.strokeStyle = "rgba(197, 181, 155, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(dialX, dialY, dialR, 0, Math.PI * 2);
      ctx.stroke();

      // 수면 위로 솟았다 가라앉는 두럭산 등성이
      const rise = phase === "playing" ? ep * 48 : phase === "transition" ? 56 : 56 * Math.max(0.25, 1 - cinematicTimer * 0.15);
      ctx.fillStyle = `rgba(22, 46, 74, ${0.35 + ep * 0.65})`;
      ctx.beginPath();
      ctx.moveTo(w * 0.24, h * 0.66);
      ctx.quadraticCurveTo(w * 0.5, h * 0.66 - rise, w * 0.76, h * 0.66);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(149, 219, 215, ${0.2 + ep * 0.6})`;
      ctx.stroke();
    } else if (visual === "earth-veil") {
      // 삼성혈: 지표 세 구멍에서 위로 뻗어 올라오는 세 빛기둥
      for (const offset of [-0.14, 0, 0.14]) {
        const bx = w * (0.5 + offset);
        const grad = ctx.createLinearGradient(bx, h * 0.8, bx, h * 0.22);
        grad.addColorStop(0, "rgba(246, 231, 193, 0.75)");
        grad.addColorStop(1, "rgba(149, 219, 215, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(bx - 10, h * 0.24, 20, h * 0.56);
      }
      // 들어 올려지는 땅빛 막
      ctx.strokeStyle = "#f6e7c1";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.24, hy);
      ctx.quadraticCurveTo(w * 0.5, hy - 14, w * 0.76, hy);
      ctx.stroke();
    } else if (visual === "depth-reel") {
      // 화북 포구: 수면선 + 수직 낚싯줄 + 끌어올려지는 바닷속 빛 부표
      ctx.strokeStyle = "rgba(231, 238, 255, 0.6)";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(hx, h * 0.16);
      ctx.lineTo(hx, hy);
      ctx.stroke();
    } else if (visual === "flood-gauge") {
      // 조천석: 좌측 수위 눈금자 + 갈라지는 물길
      const gx = w * 0.62;
      ctx.strokeStyle = "rgba(197, 181, 155, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, h * 0.26);
      ctx.lineTo(gx, h * 0.76);
      for (let i = 0; i < 6; i += 1) {
        const y = h * (0.3 + i * 0.08);
        ctx.moveTo(gx - 12, y);
        ctx.lineTo(gx + 12, y);
      }
      ctx.stroke();
    } else if (visual === "arrow-arc") {
      // 삼사석·상귀리·서귀본향당: 바람에 휘는 화살/돌팔매 포물선 빛자취
      ctx.strokeStyle = "#f6e7c1";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.62);
      ctx.quadraticCurveTo(w * 0.44, Math.min(hy, ty) - 90, hx, hy);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (visual === "giant-earth" || visual === "cloud-cushion") {
      // 돌문화공원(오름 솟음) / 고근산(둥근 굼부리 패임)
      const morph = phase === "playing" ? ep : 1;
      ctx.fillStyle = "#162d4c";
      ctx.beginPath();
      ctx.moveTo(w * 0.2, h * 0.74);
      if (visual === "giant-earth") {
        ctx.quadraticCurveTo(w * 0.5, h * 0.74 - 28 - morph * 115, w * 0.8, h * 0.74);
      } else {
        ctx.quadraticCurveTo(w * 0.36, h * 0.56, w * 0.5, h * 0.58 + morph * 34);
        ctx.quadraticCurveTo(w * 0.64, h * 0.56, w * 0.8, h * 0.74);
      }
      ctx.closePath();
      ctx.fill();
    } else if (visual === "immovable-rock" || visual === "tilting-rock") {
      // 유반석(꿈쩍 않음) / 무반석(기울어지며 청비둘기 비상)
      const tilt = visual === "tilting-rock" ? ep * 0.95 : Math.sin(time * 12) * 0.02 * (1 - ep);
      ctx.save();
      ctx.translate(w * 0.52, h * 0.68);
      ctx.rotate(tilt);
      ctx.fillStyle = "#192d4a";
      ctx.strokeStyle = "#c5b59b";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-34, 0);
      ctx.lineTo(-26, -86);
      ctx.lineTo(18, -94);
      ctx.lineTo(36, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      if (visual === "tilting-rock" && ep > 0.65) {
        // 바위 아래에서 날아오르는 청비둘기 빛
        const birdT = clamp((ep - 0.65) / 0.35 + (phase !== "playing" ? 0.4 : 0), 0, 1);
        const bx = lerp(w * 0.52, w * 0.84, birdT);
        const by = lerp(h * 0.56, h * 0.2, birdT);
        ctx.strokeStyle = "#95dbd7";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(bx - 12, by + 4);
        ctx.quadraticCurveTo(bx - 4, by - 8, bx, by);
        ctx.quadraticCurveTo(bx + 4, by - 8, bx + 12, by + 4);
        ctx.stroke();
      }
    }

    if (phase === "playing") {
      // 목표 공명 링
      ctx.strokeStyle = alignCharge > 0.1 ? "#f6e7c1" : "rgba(149, 219, 215, 0.78)";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.arc(tx, ty, 36 + Math.sin(time * 3) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      if (alignCharge > 0.01) {
        ctx.strokeStyle = "#f6e7c1";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(tx, ty, 43, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * alignCharge);
        ctx.stroke();
      }

      // 드래그 조율 핸들
      const aura = ctx.createRadialGradient(hx, hy, 4, hx, hy, 42);
      aura.addColorStop(0, "rgba(246, 231, 193, 0.55)");
      aura.addColorStop(1, "rgba(246, 231, 193, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(hx, hy, 42, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#e7eeff";
      ctx.beginPath();
      ctx.arc(hx, hy, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#95dbd7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(hx, hy, 21, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '700 12px "Gowun Batang", serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#e7eeff";
      ctx.fillText(meta.creativeObject, hx, hy + 36);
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
      handleX = layout.startX;
      handleY = layout.startY;
      dragging = false;
      alignCharge = 0;
      transitionTimer = 0;
      cinematicTimer = 0;
      lastHudKey = "";
      vfx.clear();
      ctxEnv.audio?.setCalmness(0.1);
      emitHud();
    },
    onPointerDown(x, y) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      dragging = true;
      handleX = clamp(x / Math.max(1, width), 0.1, 0.9);
      handleY = clamp(y / Math.max(1, height), 0.16, 0.78);
    },
    onPointerMove(x, y) {
      if (!dragging || phase !== "playing") return;
      handleX = clamp(x / Math.max(1, width), 0.1, 0.9);
      handleY = clamp(y / Math.max(1, height), 0.16, 0.78);
    },
    onPointerUp() {
      dragging = false;
    },
    onKeyDown(code) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      if (code === "Space" || code === "Enter") {
        handleX = layout.targetX;
        handleY = layout.targetY;
        completeAlign();
      } else if (code === "ArrowRight") {
        handleX = clamp(handleX + 0.06, 0.1, 0.9);
      } else if (code === "ArrowLeft") {
        handleX = clamp(handleX - 0.06, 0.1, 0.9);
      }
    },
    onKeyUp() {},
    update(dt) {
      if (vfx.stepHitstop(dt)) return;
      time += dt;
      vfx.update(dt);

      if (phase === "playing") {
        const dist = Math.hypot((handleX - layout.targetX) * width, (handleY - layout.targetY) * height);
        const snapRadius = Math.max(54, Math.min(width, height) * 0.11);
        if (dist <= snapRadius) {
          alignCharge = clamp(alignCharge + dt * 1.4, 0, 1);
          ctxEnv.audio?.playDragTick(alignCharge);
          if (alignCharge >= 1) {
            completeAlign();
          } else {
            emitHud();
          }
        } else {
          alignCharge = Math.max(0, alignCharge - dt * 0.65);
          emitHud();
        }
      } else if (phase === "transition") {
        transitionTimer += dt;
        if (transitionTimer >= 1.6) {
          phase = "cinematic";
          cinematicTimer = 0;
          ctxEnv.audio?.setCalmness(1);
          ctxEnv.audio?.playCinematicChord();
          emitHud();
        }
      } else {
        cinematicTimer += dt;
        emitHud();
      }
    },
    render(ctx, w, h) {
      width = w;
      height = h;
      const shake = vfx.getShakeOffset();
      const progress = phase === "playing" ? alignCharge * 0.8 : 1;

      ctx.save();
      ctx.translate(shake.x, shake.y);
      drawJejuBackdrop(ctx, w, h, time, meta.backdrop, meta.atmosphere, progress);
      drawMythKeywordProp(ctx, meta.placeId, w, h, time, progress);
      renderMythVisual(ctx, w, h, progress);
      vfx.render(ctx, w, h);
      ctx.restore();
    },
  };
}
