import { drawMythKeywordProp } from "../../myth-props";
import { drawJejuBackdrop } from "../../scenery";
import { getStageVisual, type SeparateVisual } from "../../stage-visuals";
import type { MythStageController, MythStageMeta, StageEngineContext, StagePhase } from "../../types";
import { clamp, easeOutCubic, lerp, VfxSystem } from "../../vfx";

/**
 * [분리 · 걷어내기 · 절단] 설화 맞춤 엔진.
 * 장소별 SeparateVisual(여의주 반사, 그리움의 실 베기, 능선 접기, 두 등불 만나기,
 * 흰 사슴 보호, 3단 폭포 개방, 두 시점 분할 등)에 맞춰 고유 장면이 전개됩니다.
 */
export function createSeparateArchetypeStage(
  meta: MythStageMeta,
  ctxEnv: StageEngineContext,
): MythStageController {
  const visual = getStageVisual(meta.placeId) as SeparateVisual;
  const vfx = new VfxSystem();
  let width = 800;
  let height = 500;
  let time = 0;
  let phase: StagePhase = "playing";
  let cleared = 0; // 0 -> 1
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let trail: Array<{ x: number; y: number; life: number }> = [];
  let transitionTimer = 0;
  let cinematicTimer = 0;
  let lastHudKey = "";

  function emitHud(toast?: string) {
    const cinematicStep = cinematicTimer < 2.2 ? 0 : 1;
    const pct = Math.round(cleared * 100);
    const hint =
      phase === "playing"
        ? pct < 15
          ? meta.creativePrompt
          : `${meta.creativeObject} 조작 진행 중 (${pct}%)`
        : phase === "transition"
          ? "설화의 장면이 또렷하게 드러납니다…"
          : "채록 결말 감상 중";
    const key = `${phase}|${Math.floor(pct / 10)}|${cinematicStep}|${toast ?? ""}`;
    if (!toast && key === lastHudKey) return;
    lastHudKey = key;
    ctxEnv.onHudChange({
      phase,
      progress: cleared,
      hint,
      toast,
      cinematicStep,
      completed: phase === "cinematic",
    });
  }

  function advanceClear(amount: number, fxX: number, fxY: number) {
    if (phase !== "playing") return;
    const prev = cleared;
    cleared = clamp(cleared + amount, 0, 1);
    ctxEnv.audio?.playDragTick(cleared);
    ctxEnv.audio?.setCalmness(cleared);

    if (Math.floor(cleared * 3) > Math.floor(prev * 3) && cleared < 1) {
      vfx.spawnShockwave(fxX, fxY, 92, "#95dbd7", 2.6, 0.55);
      const label = meta.stepLabels?.[Math.floor(cleared * 3) - 1] ?? `${meta.creativeObject} 변화 중`;
      vfx.spawnCaption(label, fxX, fxY - 26, "#e7eeff");
    }

    if (cleared >= 1) {
      phase = "transition";
      transitionTimer = 0;
      vfx.triggerHitstop(0.055);
      vfx.triggerShake(7.5);
      vfx.triggerFlash(visual === "cliff-knots" ? 0.55 : 0.25, visual === "cliff-knots" ? "#050c22" : "#e7eeff");
      vfx.spawnShockwave(width * 0.5, height * 0.48, Math.min(width, height) * 0.42, "#f6e7c1", 4, 0.8);
      vfx.spawnBurst(width * 0.5, height * 0.48, 30, {
        colors: ["#e7eeff", "#95dbd7", "#f6e7c1"],
        speedMin: 55,
        speedMax: 240,
        gravity: 40,
      });
      ctxEnv.audio?.playShatter(3);
      emitHud(`${meta.creativeObject} 완료`);
    } else {
      emitHud();
    }
  }

  function renderMythScene(ctx: CanvasRenderingContext2D, w: number, h: number, p: number) {
    ctx.save();
    const ep = easeOutCubic(p);

    if (visual === "pearl-reflect") {
      // 천지연폭포: 위로 솟아 사라지는 교룡 실루엣 + 발밑에서 환하게 빛나는 여의주
      const dragonY = lerp(h * 0.62, h * 0.12, ep);
      ctx.globalAlpha = Math.max(0.08, 1 - ep * 0.85);
      ctx.strokeStyle = "#95dbd7";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(w * 0.42, dragonY + 55);
      ctx.quadraticCurveTo(w * 0.56, dragonY + 12, w * 0.48, dragonY - 38);
      ctx.stroke();

      ctx.globalAlpha = 0.25 + ep * 0.75;
      const py = h * 0.72;
      const g = ctx.createRadialGradient(w * 0.5, py, 3, w * 0.5, py, 24 + ep * 42);
      g.addColorStop(0, "#fff4cf");
      g.addColorStop(0.45, "rgba(149, 219, 215, 0.55)");
      g.addColorStop(1, "rgba(149, 219, 215, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w * 0.5, py, 24 + ep * 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff9e6";
      ctx.beginPath();
      ctx.arc(w * 0.5, py, 7 + ep * 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (visual === "slice-thread") {
      // 성읍리: 영주산(좌) & 무선돌(우) 실루엣 + 사이를 잇는 엉킨 그리움의 실
      ctx.fillStyle = "#10203a";
      // 영주산
      ctx.beginPath();
      ctx.moveTo(w * 0.08, h * 0.74);
      ctx.quadraticCurveTo(w * 0.24, h * 0.36, w * 0.4, h * 0.74);
      ctx.closePath();
      ctx.fill();
      // 무선돌
      ctx.beginPath();
      ctx.moveTo(w * 0.72, h * 0.74);
      ctx.lineTo(w * 0.75, h * 0.42);
      ctx.lineTo(w * 0.81, h * 0.44);
      ctx.lineTo(w * 0.84, h * 0.74);
      ctx.closePath();
      ctx.fill();

      // 끊어져 가는 엉킨 실
      if (ep < 0.98) {
        ctx.strokeStyle = `rgba(246, 224, 172, ${1 - ep})`;
        ctx.lineWidth = 2.4;
        for (let i = 0; i < 4; i += 1) {
          const offset = (i - 1.5) * 14;
          const gap = ep * 90;
          ctx.beginPath();
          ctx.moveTo(w * 0.34, h * 0.56 + offset);
          ctx.lineTo(w * 0.52 - gap, h * 0.54 + offset + Math.sin(time * 4 + i) * 6);
          ctx.moveTo(w * 0.52 + gap, h * 0.54 + offset - Math.sin(time * 4 + i) * 6);
          ctx.lineTo(w * 0.74, h * 0.52 + offset);
          ctx.stroke();
        }
      }
    } else if (visual === "dual-lanterns") {
      // 절부암: 물안개가 걷히며 절벽 위 등불과 바다 쪽 등불이 같은 해안에 모임
      const l1x = lerp(w * 0.2, w * 0.46, ep);
      const l2x = lerp(w * 0.82, w * 0.54, ep);
      const ly = h * 0.54;
      for (const lx of [l1x, l2x]) {
        const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, 42);
        g.addColorStop(0, "rgba(255, 232, 175, 0.9)");
        g.addColorStop(1, "rgba(255, 232, 175, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(lx, ly, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff4cf";
        ctx.beginPath();
        ctx.arc(lx, ly, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (visual === "split-realm") {
      // 송당·덕천·와흘: 겹친 두 색/표찰/밭고랑이 좌우로 갈라지며 경계선 출현
      const spread = ep * w * 0.24;
      ctx.strokeStyle = "#95dbd7";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w * 0.5 - spread, h * 0.48, 38, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#f6e7c1";
      ctx.beginPath();
      ctx.arc(w * 0.5 + spread, h * 0.48, 38, 0, Math.PI * 2);
      ctx.stroke();

      if (ep > 0.25) {
        ctx.strokeStyle = `rgba(231, 238, 255, ${(ep - 0.25) * 0.7})`;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(w * 0.5, h * 0.22);
        ctx.lineTo(w * 0.5, h * 0.76);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    } else if (visual === "fold-ridge") {
      // 와산리: 접히는 두 능선 -> 마을 불빛이 가까이 다가옴
      const ridgeH = lerp(110, 18, ep);
      ctx.fillStyle = "#162a47";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.quadraticCurveTo(w * 0.35, h * 0.72 - ridgeH, w * 0.65, h * 0.72);
      ctx.closePath();
      ctx.fill();
      const villageScale = lerp(0.5, 1.35, ep);
      const vx = lerp(w * 0.84, w * 0.56, ep);
      ctx.fillStyle = "#f6e7c1";
      ctx.beginPath();
      ctx.arc(vx, h * 0.66, 8 * villageScale, 0, Math.PI * 2);
      ctx.fill();
    } else if (visual === "pillar-letters") {
      // 연북정: 좌우 정자 기둥 사이 북쪽 바다 + 접혀 치워지는 편지 조각
      ctx.fillStyle = "#0a1224";
      ctx.fillRect(w * 0.14, 0, 22, h);
      ctx.fillRect(w * 0.86 - 22, 0, 22, h);
      if (ep < 0.96) {
        const foldW = (w * 0.44) * (1 - ep);
        ctx.fillStyle = "rgba(236, 227, 210, 0.28)";
        ctx.strokeStyle = "rgba(236, 227, 210, 0.7)";
        ctx.lineWidth = 2;
        ctx.fillRect(w * 0.5 - foldW * 0.5, h * 0.3, foldW, h * 0.34);
        ctx.strokeRect(w * 0.5 - foldW * 0.5, h * 0.3, foldW, h * 0.34);
      }
    } else if (visual === "white-deer") {
      // 백록담: 흰 사슴 실루엣 + 좌우로 흩어지는 사냥 그림자 화살
      ctx.fillStyle = `rgba(240, 246, 255, ${0.45 + ep * 0.55})`;
      const dx = w * 0.5;
      const dy = h * 0.56;
      ctx.beginPath();
      ctx.ellipse(dx, dy, 26, 13, 0, 0, Math.PI * 2);
      ctx.ellipse(dx + 22, dy - 18, 9, 7, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#e7eeff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(dx + 22, dy - 24);
      ctx.lineTo(dx + 28, dy - 38);
      ctx.moveTo(dx + 24, dy - 31);
      ctx.lineTo(dx + 34, dy - 34);
      ctx.stroke();

      if (ep < 0.95) {
        const push = ep * 180;
        ctx.strokeStyle = `rgba(217, 130, 110, ${1 - ep})`;
        ctx.lineWidth = 2.6;
        for (let i = 0; i < 3; i += 1) {
          const ay = h * (0.34 + i * 0.11);
          ctx.beginPath();
          ctx.moveTo(w * 0.14 - push, ay);
          ctx.lineTo(w * 0.34 - push, ay + 12);
          ctx.stroke();
        }
      }
    } else if (visual === "three-tiers") {
      // 천제연: 위→아래 3단 폭포 물줄기 순차 점등
      for (let tier = 0; tier < 3; tier += 1) {
        const active = clamp(ep * 3 - tier, 0, 1);
        const tx = w * (0.38 + tier * 0.11);
        const ty = h * (0.24 + tier * 0.15);
        ctx.fillStyle = `rgba(175, 232, 238, ${0.12 + active * 0.75})`;
        ctx.fillRect(tx, ty, 24, h * 0.16);
      }
    } else if (visual === "waterfall-east") {
      // 정방폭포: 물안개 걷히고 동쪽(오른쪽)으로 항해하는 배 실루엣
      const bx = lerp(w * 0.56, w * 0.86, ep);
      const by = h * 0.72;
      ctx.fillStyle = "#e7eeff";
      ctx.beginPath();
      ctx.moveTo(bx - 16, by);
      ctx.lineTo(bx + 18, by);
      ctx.lineTo(bx + 10, by + 9);
      ctx.lineTo(bx - 10, by + 9);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "#f6e7c1";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by - 22);
      ctx.lineTo(bx + 14, by - 8);
      ctx.closePath();
      ctx.stroke();
    } else if (visual === "smoke-drift") {
      // 새당: 멀어지는 두 집 + 흩어지는 연기 실
      const dist = lerp(44, 150, ep);
      ctx.fillStyle = "#162945";
      ctx.fillRect(w * 0.5 - dist - 22, h * 0.56, 36, 26);
      ctx.fillRect(w * 0.5 + dist - 14, h * 0.56, 36, 26);
      if (ep < 0.96) {
        ctx.strokeStyle = `rgba(210, 224, 238, ${0.7 * (1 - ep)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - dist, h * 0.54);
        ctx.bezierCurveTo(w * 0.5 - 30, h * 0.36, w * 0.5 + 30, h * 0.42, w * 0.5 + dist, h * 0.54);
        ctx.stroke();
      }
    } else if (visual === "brush-clouds") {
      // 문필봉: 붓 바위에서 마을로 뻗어가는 빛길
      ctx.strokeStyle = `rgba(246, 231, 193, ${0.15 + ep * 0.8})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(w * 0.32, h * 0.36);
      ctx.quadraticCurveTo(w * 0.55, h * 0.48, w * 0.78, h * 0.68);
      ctx.stroke();
    } else {
      // spring-soil, seabed-sand, cliff-knots: 걷히는 가림층 아래 샘/틈/녹고물 빛
      const g = ctx.createRadialGradient(w * 0.5, h * 0.64, 6, w * 0.5, h * 0.64, 40 + ep * 70);
      g.addColorStop(0, `rgba(149, 219, 215, ${0.2 + ep * 0.65})`);
      g.addColorStop(1, "rgba(149, 219, 215, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.64, 40 + ep * 70, 0, Math.PI * 2);
      ctx.fill();
    }

    // 공통 걷어내기 장막 (시각 타입별로 부드러운 안개/구름 밀도만 조절)
    const veilAlpha = Math.max(0, 1 - ep);
    if (veilAlpha > 0.04 && visual !== "slice-thread" && visual !== "fold-ridge" && visual !== "pillar-letters") {
      const splitOffset = ep * w * 0.52;
      ctx.globalAlpha = veilAlpha * 0.72;
      ctx.fillStyle = "rgba(8, 18, 38, 0.85)";
      ctx.fillRect(0, 0, Math.max(0, w * 0.5 - splitOffset), h);
      ctx.fillRect(w * 0.5 + splitOffset, 0, Math.max(0, w * 0.5 - splitOffset), h);
    }

    if (phase === "playing") {
      ctx.globalAlpha = 0.92;
      ctx.font = '700 13px "Gowun Batang", serif';
      ctx.textAlign = "center";
      ctx.fillStyle = "#e7eeff";
      const verb =
        visual === "slice-thread"
          ? "베어 끊기"
          : visual === "fold-ridge"
            ? "접어 좁히기"
            : visual === "split-realm"
              ? "좌우로 갈라내기"
              : "좌우로 문질러 걷기";
      ctx.fillText(`← ${meta.creativeObject} ${verb} →`, w * 0.5, h * 0.3);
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
      cleared = 0;
      dragging = false;
      trail = [];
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
      lastX = x;
      lastY = y;
      trail.push({ x, y, life: 0.45 });
      advanceClear(0.08, x, y);
    },
    onPointerMove(x, y) {
      if (!dragging || phase !== "playing") return;
      const dist = Math.hypot(x - lastX, y - lastY);
      lastX = x;
      lastY = y;
      if (dist > 3) {
        trail.push({ x, y, life: 0.45 });
        if (Math.random() < 0.4) {
          vfx.spawnBurst(x, y, 2, {
            colors: ["#95dbd7", "#e7eeff"],
            speedMin: 20,
            speedMax: 85,
            sizeMin: 1.5,
            sizeMax: 3.5,
            gravity: -10,
            lifeMin: 0.25,
            lifeMax: 0.55,
          });
        }
        advanceClear(dist / (Math.max(width, 400) * 1.45), x, y);
      }
    },
    onPointerUp() {
      dragging = false;
    },
    onKeyDown(code) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      if (code === "Space" || code === "Enter" || code === "ArrowLeft" || code === "ArrowRight") {
        advanceClear(0.24, width * 0.5, height * 0.48);
      }
    },
    onKeyUp() {},
    update(dt) {
      if (vfx.stepHitstop(dt)) return;
      time += dt;
      vfx.update(dt);
      for (let i = trail.length - 1; i >= 0; i -= 1) {
        trail[i].life -= dt;
        if (trail[i].life <= 0) trail.splice(i, 1);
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

      ctx.save();
      ctx.translate(shake.x, shake.y);
      drawJejuBackdrop(ctx, w, h, time, meta.backdrop, meta.atmosphere, cleared);
      drawMythKeywordProp(ctx, meta.placeId, w, h, time, cleared);
      renderMythScene(ctx, w, h, cleared);

      if (trail.length > 1) {
        ctx.save();
        ctx.lineCap = "round";
        for (let i = 1; i < trail.length; i += 1) {
          const prev = trail[i - 1];
          const curr = trail[i];
          ctx.strokeStyle = `rgba(149, 219, 215, ${clamp(curr.life * 2, 0, 0.9)})`;
          ctx.lineWidth = 6 * clamp(curr.life * 2, 0.2, 1);
          ctx.beginPath();
          ctx.moveTo(prev.x, prev.y);
          ctx.lineTo(curr.x, curr.y);
          ctx.stroke();
        }
        ctx.restore();
      }

      vfx.render(ctx, w, h);
      ctx.restore();
    },
  };
}
