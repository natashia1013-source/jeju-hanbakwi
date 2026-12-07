import { drawMythKeywordProp } from "../../myth-props";
import { drawJejuBackdrop } from "../../scenery";
import { getStageVisual, type StrikeVisual } from "../../stage-visuals";
import type { MythStageController, MythStageMeta, StageEngineContext, StagePhase } from "../../types";
import { clamp, easeOutCubic, lerp, VfxSystem } from "../../vfx";

type StrikeTarget = {
  xNorm: number;
  yNorm: number;
  radius: number;
  broken: boolean;
  breakAnim: number; // 0 -> 1 쓰러짐/소멸 애니메이션
  pulsePhase: number;
  label?: string;
};

/**
 * [울림 타격 · 연쇄 파쇄] 설화 맞춤 엔진.
 * 장소별 StrikeVisual(사다리, 등경돌 덩굴, 해식동굴, 문살 7개, 물때 단면, 동심원 구름 등)에 따라
 * 형태·배치·반응 연출이 설화에 맞게 달라집니다.
 */
export function createStrikeArchetypeStage(
  meta: MythStageMeta,
  ctxEnv: StageEngineContext,
): MythStageController {
  const visual = getStageVisual(meta.placeId) as StrikeVisual;
  const vfx = new VfxSystem();
  let width = 800;
  let height = 500;
  let time = 0;
  let phase: StagePhase = "playing";
  let targets: StrikeTarget[] = [];
  let brokenCount = 0;
  let transitionTimer = 0;
  let cinematicTimer = 0;
  let pointerDown = false;
  let lastHudKey = "";

  function seedTargets(): StrikeTarget[] {
    switch (visual) {
      case "sea-caves": // 범섬: 2개의 해식동굴 위치
        return [
          { xNorm: 0.36, yNorm: 0.54, radius: 40, broken: false, breakAnim: 0, pulsePhase: 0, label: "첫째 굴" },
          { xNorm: 0.64, yNorm: 0.54, radius: 40, broken: false, breakAnim: 0, pulsePhase: 1.5, label: "둘째 굴" },
        ];
      case "ladders": // 수산진성: 성벽에 기대선 그림자 사다리 4개
        return [0.22, 0.41, 0.6, 0.78].map((xNorm, i) => ({
          xNorm,
          yNorm: 0.52,
          radius: 34,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 0.9,
        }));
      case "lantern-climb": // 성산일출봉: 아래→위 등경돌 받침을 가린 덩굴 4단
        return [0.68, 0.58, 0.48, 0.38].map((yNorm, i) => ({
          xNorm: 0.5 + (i % 2 === 0 ? -0.05 : 0.05),
          yNorm,
          radius: 32,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 1.1,
          label: `${i + 1}단`,
        }));
      case "quiet-wait": // 말머리: 수면 위 울림의 원 3회
        return [0.5, 0.5, 0.5].map((xNorm, i) => ({
          xNorm,
          yNorm: 0.54,
          radius: 38 + i * 16,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 1.2,
          label: `${i + 1}박`,
        }));
      case "door-guard": // 군산: 이레(5회) 문살
        return [0.26, 0.38, 0.5, 0.62, 0.74].map((xNorm, i) => ({
          xNorm,
          yNorm: 0.48,
          radius: 30,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 0.7,
          label: `${i + 1}일`,
        }));
      case "tide-layers": // 월정리: 수면 위 3년(위) + 물속 3년(아래)
        return [
          { xNorm: 0.28, yNorm: 0.34, radius: 28, broken: false, breakAnim: 0, pulsePhase: 0, label: "물 위 1년" },
          { xNorm: 0.5, yNorm: 0.34, radius: 28, broken: false, breakAnim: 0, pulsePhase: 0.8, label: "물 위 2년" },
          { xNorm: 0.72, yNorm: 0.34, radius: 28, broken: false, breakAnim: 0, pulsePhase: 1.6, label: "물 위 3년" },
          { xNorm: 0.35, yNorm: 0.67, radius: 28, broken: false, breakAnim: 0, pulsePhase: 2.4, label: "물속 3년" },
          { xNorm: 0.65, yNorm: 0.67, radius: 28, broken: false, breakAnim: 0, pulsePhase: 3.1, label: "복덕개" },
        ];
      case "lake-rings": // 물장오리: 바깥→안쪽 동심원 구름 바닥 4겹
        return [0, 1, 2, 3].map((i) => ({
          xNorm: 0.5,
          yNorm: 0.54,
          radius: 30 + (3 - i) * 24,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 0.9,
        }));
      case "snow-markers": // 산천단: 위(한라산) → 아래(곰솔 제단) 대각선 경로
        return [0, 1, 2, 3, 4].map((i) => ({
          xNorm: 0.24 + i * 0.13,
          yNorm: 0.28 + i * 0.095,
          radius: 28,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 0.8,
        }));
      case "canyon-rift": // 아흔아홉골: 중앙 세로로 벌어지는 100번째 골 틈 4지점
        return [0.3, 0.42, 0.54, 0.66].map((yNorm, i) => ({
          xNorm: 0.5 + (i % 2 === 0 ? -0.02 : 0.02),
          yNorm,
          radius: 30,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 1.1,
        }));
      case "chain-cave": // 산방굴사: 동굴 입구를 가로막는 사슬 고리 4개
        return [0.26, 0.42, 0.58, 0.74].map((xNorm, i) => ({
          xNorm,
          yNorm: 0.46 + (i % 2 === 0 ? -0.05 : 0.05),
          radius: 30,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 0.8,
        }));
      case "smoke-blocks": // 항파두리: 토성 위에서 아래로 쌓인 연막 블록 4개
        return [0.32, 0.43, 0.54, 0.65].map((yNorm, i) => ({
          xNorm: 0.48 + (i % 2 === 0 ? -0.06 : 0.06),
          yNorm,
          radius: 30,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 0.7,
        }));
      case "fox-lanterns": // 여우물: 밤길 따라 늘어선 홀림 등불 5개
        return [0.18, 0.34, 0.5, 0.66, 0.82].map((xNorm, i) => ({
          xNorm,
          yNorm: 0.58 - i * 0.045,
          radius: 28,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 1.1,
        }));
      default: // furrow-stones, fog-towers, storm-walls, prison-bricks
        return [0.22, 0.36, 0.5, 0.64, 0.78].map((xNorm, i) => ({
          xNorm,
          yNorm: 0.52 + (i % 2 === 0 ? -0.04 : 0.05),
          radius: 30,
          broken: false,
          breakAnim: 0,
          pulsePhase: i * 0.9,
        }));
    }
  }

  function emitHud(toast?: string) {
    const cinematicStep = cinematicTimer < 2.2 ? 0 : 1;
    const total = targets.length || 1;
    const remaining = total - brokenCount;
    const hint =
      phase === "playing"
        ? brokenCount === 0
          ? meta.creativePrompt
          : `남은 ${meta.creativeObject} ${remaining}곳을 계속 터치(또는 Space)하세요`
        : phase === "transition"
          ? "무대가 고요히 바뀌며 채록 장면이 열립니다…"
          : "채록 결말 감상 중";
    const key = `${phase}|${brokenCount}|${cinematicStep}|${toast ?? ""}`;
    if (!toast && key === lastHudKey) return;
    lastHudKey = key;
    ctxEnv.onHudChange({
      phase,
      progress: brokenCount / total,
      hint,
      toast,
      cinematicStep,
      completed: phase === "cinematic",
    });
  }

  function breakTarget(target: StrikeTarget) {
    if (target.broken || phase !== "playing") return;
    target.broken = true;
    brokenCount += 1;

    const nx = target.xNorm * width;
    const ny = target.yNorm * height;
    const total = targets.length;
    vfx.triggerHitstop(0.045);
    vfx.triggerShake(visual === "quiet-wait" ? 3 : 7.5 + brokenCount);
    vfx.triggerFlash(visual === "lantern-climb" ? 0.25 : 0.18, visual === "lantern-climb" ? "#f6e7c1" : "#e7eeff");
    vfx.spawnShockwave(nx, ny, Math.min(width, height) * 0.28, visual === "fox-lanterns" ? "#f6e7c1" : "#95dbd7", 3.4, 0.65);
    vfx.spawnBurst(nx, ny, 22, {
      colors:
        visual === "lantern-climb" || visual === "fox-lanterns"
          ? ["#f6e7c1", "#f5c16c", "#e7eeff"]
          : visual === "snow-markers"
            ? ["#e7eeff", "#c7e5f4", "#95dbd7"]
            : ["#95dbd7", "#e7eeff", "#c5b59b"],
      speedMin: 55,
      speedMax: 240,
      gravity: 90,
    });
    ctxEnv.audio?.playShatter(brokenCount);
    ctxEnv.audio?.setCalmness(brokenCount / total);

    const stepLabel =
      meta.stepLabels?.[Math.min(brokenCount - 1, (meta.stepLabels?.length ?? 1) - 1)] ??
      target.label ??
      `${meta.creativeObject} (${brokenCount}/${total})`;
    vfx.spawnCaption(stepLabel, nx, ny - 34, "#f6e7c1");

    if (brokenCount >= total) {
      phase = "transition";
      transitionTimer = 0;
      emitHud(`${meta.creativeObject} 완료`);
    } else {
      emitHud(stepLabel);
    }
  }

  function hitTest(x: number, y: number) {
    // 동심원(물장오리, 말머리)이나 순서형(등경돌)은 가장 바깥/다음 타겟 우선
    if (visual === "lake-rings" || visual === "quiet-wait" || visual === "lantern-climb") {
      const next = targets.find((t) => !t.broken);
      if (!next) return false;
      const dist = Math.hypot(x - next.xNorm * width, y - next.yNorm * height);
      if (dist <= Math.max(60, next.radius + 24)) {
        breakTarget(next);
        return true;
      }
      return false;
    }

    for (const target of targets) {
      if (target.broken) continue;
      const nx = target.xNorm * width;
      const ny = target.yNorm * height;
      if (Math.hypot(x - nx, y - ny) <= Math.max(46, target.radius + 18)) {
        breakTarget(target);
        return true;
      }
    }
    return false;
  }

  function renderMythForeground(ctx: CanvasRenderingContext2D, w: number, h: number, progress: number) {
    ctx.save();

    if (visual === "ladders") {
      // 수산진성: 굳건한 제주 현무암 성담 + 성벽에 기대선 왜구 그림자 사다리
      const wallY = h * 0.64;
      ctx.fillStyle = "#121d33";
      ctx.fillRect(0, wallY, w, h - wallY);
      ctx.strokeStyle = "rgba(197, 181, 155, 0.35)";
      ctx.lineWidth = 2;
      for (let rx = 0; rx < w; rx += 46) {
        ctx.strokeRect(rx + 2, wallY + 4, 42, 22);
        ctx.strokeRect(rx + 20, wallY + 28, 42, 22);
      }

      for (const t of targets) {
        const lx = t.xNorm * w;
        const fall = easeOutCubic(t.breakAnim);
        if (fall >= 0.99) continue;
        ctx.save();
        ctx.translate(lx, wallY + 34);
        ctx.rotate((t.xNorm < 0.5 ? -1 : 1) * fall * 1.45);
        ctx.globalAlpha = 1 - fall;
        ctx.strokeStyle = t.broken ? "#c5b59b" : "#95dbd7";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-10, -135);
        ctx.moveTo(12, 0);
        ctx.lineTo(10, -135);
        for (let r = -22; r >= -122; r -= 24) {
          ctx.moveTo(-11, r);
          ctx.lineTo(11, r);
        }
        ctx.stroke();
        ctx.restore();
      }
    } else if (visual === "lantern-climb") {
      // 성산일출봉: 등경돌 받침 & 진행할수록 높이 올라 봉우리를 밝히는 등잔 불빛
      const lampY = lerp(h * 0.68, h * 0.3, progress);
      const glowR = 65 + progress * 210;
      const glow = ctx.createRadialGradient(w * 0.5, lampY, 6, w * 0.5, lampY, glowR);
      glow.addColorStop(0, "rgba(255, 228, 165, 0.82)");
      glow.addColorStop(0.45, "rgba(242, 168, 80, 0.28)");
      glow.addColorStop(1, "rgba(5, 12, 34, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(w * 0.5, lampY, glowR, 0, Math.PI * 2);
      ctx.fill();

      // 등경돌 기둥
      ctx.fillStyle = "#0e192f";
      ctx.fillRect(w * 0.5 - 18, lampY + 14, 36, h * 0.72 - lampY);
      // 등잔 불꽃
      ctx.fillStyle = "#fff1c2";
      ctx.beginPath();
      ctx.ellipse(w * 0.5, lampY, 8, 14, 0, 0, Math.PI * 2);
      ctx.fill();

      // 남은 그림자 덩굴 고리
      targets.forEach((t, idx) => {
        if (t.broken) return;
        const nx = t.xNorm * w;
        const ny = t.yNorm * h;
        ctx.strokeStyle = "#95dbd7";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(nx - 42, ny + 8);
        ctx.bezierCurveTo(nx - 14, ny - 22, nx + 18, ny + 22, nx + 44, ny - 6);
        ctx.stroke();
        ctx.fillStyle = "#f6e7c1";
        ctx.font = '700 11px "Pretendard", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(`덩굴 ${idx + 1}단`, nx, ny - 16);
      });
    } else if (visual === "tide-layers") {
      // 월정리: 수면선(중앙) 기준 물 위 3년 · 물속 3년 단면 + 이동하는 쇠상자
      const midY = h * 0.5;
      ctx.fillStyle = "rgba(8, 28, 52, 0.55)";
      ctx.fillRect(0, midY, w, h - midY);
      ctx.strokeStyle = "rgba(149, 219, 215, 0.7)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(w, midY);
      ctx.stroke();

      ctx.font = '700 11px "Gowun Batang", serif';
      ctx.fillStyle = "rgba(231, 238, 255, 0.7)";
      ctx.fillText("물 위 3년", 18, midY - 12);
      ctx.fillText("물속 3년", 18, midY + 22);

      // 떠도는 무쇠상자
      const boxX = lerp(w * 0.16, w * 0.82, progress);
      const boxY = brokenCount < 3 ? midY - 16 : midY + 26;
      ctx.fillStyle = "#243754";
      ctx.strokeStyle = "#f6e7c1";
      ctx.lineWidth = 2;
      ctx.fillRect(boxX - 18, boxY - 12, 36, 24);
      ctx.strokeRect(boxX - 18, boxY - 12, 36, 24);

      renderWaveBadges(ctx, w, h);
    } else if (visual === "sea-caves") {
      // 범섬: 거대한 해안 절벽과 파도 박자에 맞춰 열리는 해식동굴 2개
      ctx.fillStyle = "#0e1a30";
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.68);
      ctx.lineTo(w * 0.2, h * 0.32);
      ctx.lineTo(w * 0.5, h * 0.24);
      ctx.lineTo(w * 0.8, h * 0.34);
      ctx.lineTo(w * 0.86, h * 0.68);
      ctx.closePath();
      ctx.fill();

      for (const t of targets) {
        const cx = t.xNorm * w;
        const cy = t.yNorm * h;
        const open = easeOutCubic(t.breakAnim);
        ctx.fillStyle = open > 0.1 ? "#040814" : "rgba(149, 219, 215, 0.22)";
        ctx.strokeStyle = open > 0.1 ? "#f6e7c1" : "#95dbd7";
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(cx, cy + 16, 30 + open * 10, Math.PI, 0);
        ctx.lineTo(cx + 30 + open * 10, h * 0.68);
        ctx.lineTo(cx - 30 - open * 10, h * 0.68);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    } else if (visual === "door-guard") {
      // 군산: 한옥 서당 문살 격자 (7일 폭우 방어 -> 새벽 빛과 군산 출현)
      const doorW = Math.min(w * 0.62, 420);
      const doorH = h * 0.44;
      const dx = (w - doorW) * 0.5;
      const dy = h * 0.24;

      ctx.strokeStyle = `rgba(197, 181, 155, ${0.4 + progress * 0.5})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(dx, dy, doorW, doorH);
      for (const t of targets) {
        const bx = t.xNorm * w;
        const rattle = t.broken ? 0 : Math.sin(time * 22 + t.pulsePhase) * 4;
        ctx.strokeStyle = t.broken ? "#f6e7c1" : "#95dbd7";
        ctx.lineWidth = t.broken ? 3.5 : 2.2;
        ctx.beginPath();
        ctx.moveTo(bx + rattle, dy);
        ctx.lineTo(bx + rattle, dy + doorH);
        ctx.stroke();
        if (!t.broken) {
          ctx.beginPath();
          ctx.arc(bx + rattle, t.yNorm * h, 18, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
    } else if (visual === "lake-rings") {
      // 물장오리: 동심원 구름 바닥이 바깥에서 안쪽으로 열리며 깊은 호수 드러남
      const cx = w * 0.5;
      const cy = h * 0.54;
      const depthGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 130);
      depthGrad.addColorStop(0, `rgba(4, 12, 32, ${0.5 + progress * 0.48})`);
      depthGrad.addColorStop(1, "rgba(25, 58, 92, 0.2)");
      ctx.fillStyle = depthGrad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 145, 76, 0, 0, Math.PI * 2);
      ctx.fill();

      for (const t of targets) {
        if (t.broken) continue;
        ctx.strokeStyle = "rgba(231, 238, 255, 0.78)";
        ctx.lineWidth = 2.6;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, t.radius * 1.45, t.radius * 0.72, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (visual === "chain-cave") {
      // 산방굴사: 동굴 아치 + 탐욕의 사슬 링크 -> 끊으면 맑은 약수 물방울 낙하
      ctx.strokeStyle = "rgba(197, 181, 155, 0.3)";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.68, Math.min(w, h) * 0.34, Math.PI, 0);
      ctx.stroke();

      for (const t of targets) {
        if (t.broken) continue;
        const cx = t.xNorm * w;
        const cy = t.yNorm * h;
        ctx.strokeStyle = "#d99b66";
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 24, 12, 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
      if (progress > 0.5) {
        const dropY = lerp(h * 0.34, h * 0.68, (time * 0.7) % 1);
        ctx.fillStyle = "#c7e5f4";
        ctx.beginPath();
        ctx.arc(w * 0.5, dropY, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (visual === "fox-lanterns") {
      // 여우물: 흔들리는 도깨비/여우불 등롱
      for (const t of targets) {
        if (t.broken) continue;
        const cx = t.xNorm * w + Math.sin(time * 3 + t.pulsePhase) * 8;
        const cy = t.yNorm * h;
        const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, 38);
        g.addColorStop(0, "rgba(246, 224, 150, 0.85)");
        g.addColorStop(1, "rgba(246, 224, 150, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, 38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff4cf";
        ctx.beginPath();
        ctx.ellipse(cx, cy, 10, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (visual === "canyon-rift") {
      // 아흔아홉골: 중앙에 지그재그로 벌어지는 100번째 골 틈
      ctx.strokeStyle = `rgba(246, 200, 140, ${1 - progress * 0.85})`;
      ctx.lineWidth = 4 * (1 - progress * 0.7);
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.24);
      targets.forEach((t, i) => {
        ctx.lineTo(t.xNorm * w + (i % 2 === 0 ? -12 : 12) * (1 - progress), t.yNorm * h);
      });
      ctx.lineTo(w * 0.5, h * 0.74);
      ctx.stroke();
      renderWaveBadges(ctx, w, h);
    } else if (visual === "snow-markers") {
      // 산천단: 내리는 눈발 + 위→아래 얼음 길 표지
      ctx.fillStyle = `rgba(231, 238, 255, ${0.55 * (1 - progress * 0.7)})`;
      for (let i = 0; i < 32; i += 1) {
        const sx = (((i * 67 + time * 40) % w) + w) % w;
        const sy = (((i * 49 + time * 95) % h) + h) % h;
        ctx.beginPath();
        ctx.arc(sx, sy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const t of targets) {
        if (t.broken) continue;
        const cx = t.xNorm * w;
        const cy = t.yNorm * h;
        ctx.strokeStyle = "#c7e5f4";
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(cx, cy - 18);
        ctx.lineTo(cx + 15, cy);
        ctx.lineTo(cx, cy + 18);
        ctx.lineTo(cx - 15, cy);
        ctx.closePath();
        ctx.stroke();
      }
    } else if (visual === "quiet-wait") {
      // 말머리: 수면에서 일렁이는 백마 울림 원
      const cx = w * 0.5;
      const cy = h * 0.54;
      for (const t of targets) {
        if (t.broken) continue;
        const r = t.radius + Math.sin(time * 2.6 + t.pulsePhase) * 6;
        ctx.strokeStyle = "rgba(231, 238, 255, 0.75)";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 1.4, r * 0.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    } else {
      // smoke-blocks, furrow-stones, fog-towers, storm-walls, prison-bricks
      renderWaveBadges(ctx, w, h);
    }

    ctx.restore();
  }

  function renderWaveBadges(ctx: CanvasRenderingContext2D, w: number, h: number) {
    for (const t of targets) {
      if (t.broken) continue;
      const cx = t.xNorm * w;
      const cy = t.yNorm * h + Math.sin(time * 2.5 + t.pulsePhase) * 5;
      ctx.save();
      if (visual === "smoke-blocks" || visual === "prison-bricks") {
        // 사각 블록/벽돌 형태
        ctx.fillStyle = "rgba(32, 54, 86, 0.85)";
        ctx.strokeStyle = "#95dbd7";
        ctx.lineWidth = 2.2;
        ctx.fillRect(cx - 26, cy - 18, 52, 36);
        ctx.strokeRect(cx - 26, cy - 18, 52, 36);
      } else if (visual === "fog-towers" || visual === "storm-walls") {
        // 세로 기둥/풍랑 벽 형태
        const grad = ctx.createLinearGradient(cx, cy - 48, cx, cy + 48);
        grad.addColorStop(0, "rgba(149, 219, 215, 0.65)");
        grad.addColorStop(1, "rgba(12, 35, 58, 0.2)");
        ctx.fillStyle = grad;
        ctx.fillRect(cx - 18, cy - 48, 36, 96);
        ctx.strokeStyle = "#e7eeff";
        ctx.lineWidth = 1.8;
        ctx.strokeRect(cx - 18, cy - 48, 36, 96);
      } else {
        // 돌무더기/표지 다각형 형태
        ctx.fillStyle = "rgba(28, 48, 78, 0.82)";
        ctx.strokeStyle = "#c5b59b";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx - 24, cy + 14);
        ctx.lineTo(cx - 14, cy - 16);
        ctx.lineTo(cx + 12, cy - 20);
        ctx.lineTo(cx + 26, cy + 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      if (t.label) {
        ctx.font = '700 11px "Pretendard", sans-serif';
        ctx.textAlign = "center";
        ctx.fillStyle = "#f6e7c1";
        ctx.fillText(t.label, cx, cy + 4);
      }
      ctx.restore();
    }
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
      brokenCount = 0;
      transitionTimer = 0;
      cinematicTimer = 0;
      pointerDown = false;
      lastHudKey = "";
      targets = seedTargets();
      vfx.clear();
      ctxEnv.audio?.setCalmness(0);
      emitHud();
    },
    onPointerDown(x, y) {
      ctxEnv.audio?.unlock();
      pointerDown = true;
      if (phase !== "playing") return;
      if (!hitTest(x, y)) {
        vfx.spawnShockwave(x, y, 42, "rgba(197, 181, 155, 0.5)", 1.6, 0.3);
      }
    },
    onPointerMove(x, y) {
      if (pointerDown && phase === "playing") {
        hitTest(x, y);
      }
    },
    onPointerUp() {
      pointerDown = false;
    },
    onKeyDown(code) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      if (code === "Space" || code === "Enter") {
        const next = targets.find((n) => !n.broken);
        if (next) breakTarget(next);
      }
    },
    onKeyUp() {},
    update(dt) {
      if (vfx.stepHitstop(dt)) return;
      time += dt;
      vfx.update(dt);

      for (const t of targets) {
        if (t.broken && t.breakAnim < 1) {
          t.breakAnim = Math.min(1, t.breakAnim + dt * 2.4);
        }
      }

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
      const total = targets.length || 1;
      const progress = phase === "playing" ? brokenCount / total : lerp(0.85, 1, clamp(transitionTimer / 1.5, 0, 1));

      ctx.save();
      ctx.translate(shake.x, shake.y);
      drawJejuBackdrop(ctx, w, h, time, meta.backdrop, meta.atmosphere, progress);
      drawMythKeywordProp(ctx, meta.placeId, w, h, time, progress);
      renderMythForeground(ctx, w, h, progress);
      vfx.render(ctx, w, h);
      ctx.restore();
    },
  };
}
