import { drawMythKeywordProp } from "../../myth-props";
import { drawJejuBackdrop } from "../../scenery";
import { getStageVisual, type SteerVisual } from "../../stage-visuals";
import type { MythStageController, MythStageMeta, StageEngineContext, StagePhase } from "../../types";
import { easeOutCubic, lerp, VfxSystem } from "../../vfx";

/**
 * [조류 · 방벽 조타 · 수호] 설화 맞춤 엔진.
 * 맞파도 수호(차귀도·용머리해안), 돌풍 매듭 풀어 색천 날리기(신천리),
 * 날아가는 봉우리 안착(산방산), 산호 문빗장 전진(용궁올레),
 * 씨앗 별 뿌리기(가시리), 세 돌 틈 실 통과(당산봉 삼반석),
 * 해류 조타(김녕리 궤·우도)를 각각 고유한 시각화·연출로 구현합니다.
 */
export function createSteerArchetypeStage(
  meta: MythStageMeta,
  ctxEnv: StageEngineContext,
): MythStageController {
  const visual = getStageVisual(meta.placeId) as SteerVisual;
  const vfx = new VfxSystem();
  let width = 800;
  let height = 500;
  let time = 0;
  let phase: StagePhase = "playing";
  let vesselX = 0.2;
  let vesselY = 0.52;
  let completedWaves = 0;
  const totalWaves = 3;
  let waveProgress = 0;
  let dragging = false;
  let swipeStartX = 0;
  let swipeStartY = 0;
  let transitionTimer = 0;
  let cinematicTimer = 0;
  let lastHudKey = "";

  function emitHud(toast?: string) {
    const cinematicStep = cinematicTimer < 2.2 ? 0 : 1;
    const hint =
      phase === "playing"
        ? completedWaves === 0
          ? meta.creativePrompt
          : `흐름을 맞춰 스와이프(또는 Space)하세요 (${completedWaves}/${totalWaves})`
        : phase === "transition"
          ? "흐름이 잦아들며 설화의 자리에 닿습니다…"
          : "채록 결말 감상 중";
    const key = `${phase}|${completedWaves}|${cinematicStep}|${toast ?? ""}`;
    if (!toast && key === lastHudKey) return;
    lastHudKey = key;
    ctxEnv.onHudChange({
      phase,
      progress: completedWaves / totalWaves,
      hint,
      toast,
      cinematicStep,
      completed: phase === "cinematic",
    });
  }

  function advanceSteer(fxX: number, fxY: number) {
    if (phase !== "playing") return;
    completedWaves += 1;
    waveProgress = 0;

    vfx.triggerHitstop(0.05);
    vfx.triggerShake(7.5);
    vfx.triggerFlash(0.22, visual === "three-notches" ? "#e58c7a" : "#95dbd7");
    vfx.spawnShockwave(
      fxX,
      fxY,
      Math.min(width, height) * 0.34,
      visual === "three-notches" ? "#e58c7a" : "#95dbd7",
      3.6,
      0.7,
    );
    vfx.spawnBurst(fxX, fxY, 24, {
      colors:
        visual === "silk-knot"
          ? ["#f59e8b", "#95dbd7", "#f6e7c1", "#a99ce8"]
          : visual === "seed-scatter"
            ? ["#f6e7c1", "#a3d9a5", "#e7eeff"]
            : ["#95dbd7", "#e7eeff", "#f6e7c1"],
      speedMin: 60,
      speedMax: 240,
      gravity: 55,
    });
    ctxEnv.audio?.playShatter(completedWaves);
    ctxEnv.audio?.setCalmness(completedWaves / totalWaves);

    const label = meta.stepLabels?.[completedWaves - 1] ?? `${meta.creativeObject} (${completedWaves}/${totalWaves})`;
    vfx.spawnCaption(label, fxX, fxY - 34, "#f6e7c1");

    if (completedWaves >= totalWaves) {
      phase = "transition";
      transitionTimer = 0;
      emitHud("설화 장면이 완성되었습니다");
    } else {
      emitHud(label);
    }
  }

  function renderMythVisual(ctx: CanvasRenderingContext2D, w: number, h: number, progress: number) {
    ctx.save();
    const ep = easeOutCubic(progress);

    if (visual === "counter-wave" || visual === "three-notches") {
      // 차귀도(막내 바위 수호) / 용머리해안(3마디 붉은 층리)
      ctx.fillStyle = "#112038";
      ctx.beginPath();
      if (visual === "counter-wave") {
        ctx.moveTo(w * 0.16, h * 0.72);
        ctx.lineTo(w * 0.22, h * 0.3);
        ctx.lineTo(w * 0.28, h * 0.34);
        ctx.lineTo(w * 0.32, h * 0.72);
      } else {
        ctx.moveTo(w * 0.08, h * 0.72);
        ctx.lineTo(w * 0.16, h * 0.44);
        ctx.lineTo(w * 0.48, h * 0.52);
        ctx.lineTo(w * 0.62, h * 0.72);
      }
      ctx.closePath();
      ctx.fill();

      // 용머리해안: 끊긴 3마디 붉은 물빛 흔적
      if (visual === "three-notches") {
        for (let i = 0; i < completedWaves; i += 1) {
          const nx = w * (0.2 + i * 0.12);
          ctx.strokeStyle = "rgba(229, 120, 105, 0.85)";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(nx, h * 0.44);
          ctx.lineTo(nx - 6, h * 0.7);
          ctx.stroke();
        }
      }

      if (phase === "playing") {
        // 오른쪽에서 다가오는 충격파 / 칼빛
        const strikeX = lerp(w * 0.88, w * 0.32, waveProgress);
        ctx.strokeStyle = visual === "three-notches" ? "#f29b88" : "#f6e7c1";
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.arc(strikeX, h * 0.52, 34, Math.PI * 0.65, Math.PI * 1.35);
        ctx.stroke();
      }
    } else if (visual === "silk-knot") {
      // 신천리: 풀리는 돌풍 매듭 + 해안으로 나부끼는 오색 색천 리본
      if (completedWaves < totalWaves) {
        const knotR = 38 * (1 - ep * 0.7);
        ctx.strokeStyle = "rgba(199, 229, 244, 0.72)";
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 3; i += 1) {
          ctx.beginPath();
          ctx.ellipse(w * 0.34, h * 0.48, knotR, knotR * 0.45, time * 2 + i, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      const colors = ["#f59e8b", "#f6e7c1", "#95dbd7"];
      colors.forEach((col, i) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        const startX = w * 0.34;
        const endX = lerp(w * 0.44, w * 0.86, ep);
        const y0 = h * (0.44 + i * 0.05);
        ctx.moveTo(startX, y0);
        ctx.bezierCurveTo(
          (startX + endX) * 0.5,
          y0 + Math.sin(time * 4 + i) * 24,
          (startX + endX) * 0.75,
          y0 - Math.cos(time * 4 + i) * 20,
          endX,
          y0 + 12,
        );
        ctx.stroke();
      });
    } else if (visual === "flying-peak") {
      // 산방산: 밤구름을 가르며 날아와 사계리에 내려앉는 종 모양 봉우리
      const px = lerp(w * 0.22, w * 0.68, ep);
      const py = lerp(h * 0.28, h * 0.64, ep) - Math.sin(ep * Math.PI) * 58;
      ctx.fillStyle = "#19304f";
      ctx.strokeStyle = "#e7eeff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px - 58, py + 24);
      ctx.quadraticCurveTo(px, py - 66, px + 58, py + 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (visual === "thread-gaps") {
      // 당산봉 삼반석: 세 돌 사이 좁은 틈을 통과하는 흔들리는 실
      for (let i = 0; i < 3; i += 1) {
        const sx = w * (0.28 + i * 0.22);
        const gapY = h * 0.48 + (i - 1) * 14;
        ctx.fillStyle = "#14243e";
        ctx.strokeStyle = i < completedWaves ? "#f6e7c1" : "rgba(149, 219, 215, 0.5)";
        ctx.lineWidth = 2;
        ctx.fillRect(sx - 24, gapY - 56, 48, 42);
        ctx.strokeRect(sx - 24, gapY - 56, 48, 42);
        ctx.fillRect(sx - 24, gapY + 14, 48, 42);
        ctx.strokeRect(sx - 24, gapY + 14, 48, 42);
      }
      ctx.strokeStyle = "#f6e7c1";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * 0.48);
      ctx.lineTo(lerp(w * 0.22, w * 0.9, ep), h * 0.48 + Math.sin(time * 5) * (1 - ep) * 18);
      ctx.stroke();
    } else if (visual === "seed-scatter") {
      // 가시리 구석물당: 바람에 흩어져 밭이랑에 빛무늬를 수놓는 씨앗 별
      const count = 8 + completedWaves * 12;
      for (let i = 0; i < count; i += 1) {
        const sx = w * (0.14 + ((i * 29) % 72) / 100);
        const sy = h * (0.58 + ((i * 17) % 24) / 100);
        ctx.fillStyle = i % 2 === 0 ? "#f6e7c1" : "#95dbd7";
        ctx.beginPath();
        ctx.arc(sx, sy, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (visual === "coral-corridor") {
      // 용궁올레: 앞쪽 출구 빛이 커지며 열리는 3개의 산호 문빗장
      const exitR = 24 + ep * 88;
      const g = ctx.createRadialGradient(w * 0.5, h * 0.46, 4, w * 0.5, h * 0.46, exitR);
      g.addColorStop(0, "rgba(199, 229, 244, 0.85)");
      g.addColorStop(1, "rgba(199, 229, 244, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.46, exitR, 0, Math.PI * 2);
      ctx.fill();

      for (let i = completedWaves; i < totalWaves; i += 1) {
        const halfW = 70 + (i - completedWaves) * 44;
        ctx.strokeStyle = "#95dbd7";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - halfW, h * 0.46);
        ctx.lineTo(w * 0.5 + halfW, h * 0.46);
        ctx.stroke();
      }
    } else {
      // sea-chest(김녕리 궤) / udo-fragments(우도): 해류 위 상자/바람빛 조각 항해
      const vx = vesselX * w;
      const vy = vesselY * h;
      ctx.fillStyle = visual === "sea-chest" ? "#263c5e" : "#95dbd7";
      ctx.strokeStyle = "#f6e7c1";
      ctx.lineWidth = 2.2;
      if (visual === "sea-chest") {
        ctx.fillRect(vx - 20, vy - 13, 40, 26);
        ctx.strokeRect(vx - 20, vy - 13, 40, 26);
      } else {
        for (let i = -1; i <= 1; i += 1) {
          ctx.beginPath();
          ctx.arc(vx + i * 18, vy + Math.sin(time * 3 + i) * 8, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    if (phase === "playing") {
      ctx.font = '700 12px "Gowun Batang", serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#e7eeff";
      ctx.fillText(`스와이프 또는 탭 · ${meta.creativeObject} (${completedWaves}/${totalWaves})`, w * 0.5, h * 0.28);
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
      vesselX = 0.2;
      vesselY = 0.52;
      completedWaves = 0;
      waveProgress = 0;
      dragging = false;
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
      swipeStartX = x;
      swipeStartY = y;
    },
    onPointerMove(x, y) {
      if (!dragging || phase !== "playing") return;
      if (Math.hypot(x - swipeStartX, y - swipeStartY) >= 44) {
        dragging = false;
        advanceSteer(x, y);
      }
    },
    onPointerUp(x, y) {
      if (!dragging || phase !== "playing") return;
      dragging = false;
      advanceSteer(x, y);
    },
    onKeyDown(code) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      if (code === "Space" || code === "Enter" || code === "ArrowRight" || code === "ArrowLeft") {
        advanceSteer(width * 0.5, height * 0.5);
      }
    },
    onKeyUp() {},
    update(dt) {
      if (vfx.stepHitstop(dt)) return;
      time += dt;
      vfx.update(dt);

      const targetVx = 0.2 + (completedWaves / totalWaves) * 0.58;
      vesselX = lerp(vesselX, targetVx, Math.min(1, dt * 3.2));
      vesselY = 0.52 + Math.sin(time * 2.2) * 0.035;

      if (phase === "playing") {
        waveProgress = (waveProgress + dt * 0.58) % 1;
      } else if (phase === "transition") {
        transitionTimer += dt;
        if (transitionTimer >= 1.65) {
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
      const progress = phase === "playing" ? completedWaves / totalWaves : 1;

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
