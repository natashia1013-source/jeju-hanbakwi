import { drawMythKeywordProp } from "../../myth-props";
import { drawJejuBackdrop } from "../../scenery";
import type { MythStageController, MythStageMeta, StageEngineContext, StagePhase } from "../../types";
import { clamp, VfxSystem } from "../../vfx";

/**
 * [해설 전용 아카이브 무대]
 * 채록 원문이 확인되지 않은 장소(예: #54 강정 꿩 날아간 당)를 억지로 게임화하지 않고,
 * 캔버스 위에서 꿩의 비행 자취를 따라 시선을 옮기며 기록 현황과 주변 설화 관계를 읽습니다.
 */
export function createArchiveArchetypeStage(
  meta: MythStageMeta,
  ctxEnv: StageEngineContext,
): MythStageController {
  const vfx = new VfxSystem();
  let width = 800;
  let time = 0;
  let phase: StagePhase = "playing";
  let gaze = 0; // 0 -> 1 시선 이동
  let dragging = false;
  let cinematicTimer = 0;
  let lastHudKey = "";

  function emitHud() {
    const cinematicStep = cinematicTimer < 2.2 ? 0 : 1;
    const hint =
      phase === "playing"
        ? "해설 전용 · 빛의 비행 자취를 오른쪽으로 따라가 채록 현황을 확인하세요"
        : "해설 기록 열람 완료";
    const key = `${phase}|${Math.round(gaze * 10)}|${cinematicStep}`;
    if (key === lastHudKey) return;
    lastHudKey = key;
    ctxEnv.onHudChange({
      phase,
      progress: gaze,
      hint,
      cinematicStep,
      completed: phase === "cinematic",
    });
  }

  function finishArchive() {
    if (phase !== "playing") return;
    gaze = 1;
    phase = "cinematic";
    cinematicTimer = 0;
    ctxEnv.audio?.playCinematicChord();
    emitHud();
  }

  return {
    id: meta.placeId,
    init(w) {
      width = w;
      this.reset();
    },
    resize(w) {
      width = w;
    },
    reset() {
      time = 0;
      phase = "playing";
      gaze = 0;
      dragging = false;
      cinematicTimer = 0;
      lastHudKey = "";
      vfx.clear();
      ctxEnv.audio?.setCalmness(0.9);
      emitHud();
    },
    onPointerDown(x) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      dragging = true;
      gaze = Math.max(gaze, clamp((x - width * 0.14) / (width * 0.72), 0.25, 1));
      if (gaze >= 0.92) finishArchive();
      else emitHud();
    },
    onPointerMove(x) {
      if (!dragging || phase !== "playing") return;
      gaze = Math.max(gaze, clamp((x - width * 0.14) / (width * 0.72), 0, 1));
      if (gaze >= 0.92) finishArchive();
      else emitHud();
    },
    onPointerUp() {
      dragging = false;
    },
    onKeyDown(code) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      if (code === "Space" || code === "Enter" || code === "ArrowRight") {
        gaze = clamp(gaze + 0.35, 0, 1);
        if (gaze >= 0.95) finishArchive();
        else emitHud();
      }
    },
    onKeyUp() {},
    update(dt) {
      time += dt;
      vfx.update(dt);
      if (phase === "cinematic") {
        cinematicTimer += dt;
        emitHud();
      }
    },
    render(ctx, w, h) {
      width = w;
      drawJejuBackdrop(ctx, w, h, time, meta.backdrop, meta.atmosphere, 0.4 + gaze * 0.6);
      drawMythKeywordProp(ctx, meta.placeId, w, h, time, gaze);

      // 수묵 꿩 비행 자취 곡선 (해설 전용 시각화)
      ctx.save();
      const startX = w * 0.14;
      const endX = w * 0.86;
      const midY = h * 0.36;
      const baseY = h * 0.56;

      ctx.strokeStyle = "rgba(197, 181, 155, 0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 8]);
      ctx.beginPath();
      ctx.moveTo(startX, baseY);
      ctx.quadraticCurveTo(w * 0.5, midY - 40, endX, baseY - 12);
      ctx.stroke();
      ctx.setLineDash([]);

      // 현재 시선 빛점
      const t = gaze;
      const px = (1 - t) * (1 - t) * startX + 2 * (1 - t) * t * (w * 0.5) + t * t * endX;
      const py = (1 - t) * (1 - t) * baseY + 2 * (1 - t) * t * (midY - 40) + t * t * (baseY - 12);

      const aura = ctx.createRadialGradient(px, py, 3, px, py, 38);
      aura.addColorStop(0, "rgba(246, 231, 193, 0.7)");
      aura.addColorStop(1, "rgba(246, 231, 193, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(px, py, 38, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#f6e7c1";
      ctx.beginPath();
      ctx.arc(px, py, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = '700 13px "Gowun Batang", serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#e7eeff";
      ctx.fillText("채록 원문 미확인 · 해설 전용 아카이브", w * 0.5, h * 0.28);
      ctx.font = '500 12px "Pretendard", sans-serif';
      ctx.fillStyle = "#c5b59b";
      ctx.fillText("덕수리 광정당 설화를 옮기지 않고, 확인된 기록만 분리 보존합니다.", w * 0.5, h * 0.33);
      ctx.restore();
    },
  };
}
