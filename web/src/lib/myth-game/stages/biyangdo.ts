import type { MythStageController, StageEngineContext, StagePhase } from "../types";
import { clamp, drawInkOcean, drawMoon, drawStarfield, easeOutCubic, lerp, VfxSystem } from "../vfx";

type FoamStreak = { x: number; yNorm: number; len: number; speed: number; alpha: number };

export function createBiyangdoStage(ctxEnv: StageEngineContext): MythStageController {
  const vfx = new VfxSystem();
  let width = 800;
  let height = 500;
  let time = 0;
  let phase: StagePhase = "playing";
  let islandX = 0.76; // 정규화 X (0.18 ~ 0.84) — 수평 표류
  let islandVel = -0.095; // 오른쪽 -> 왼쪽 한림 앞바다로 수평 표류
  let islandStopped = false;
  let pointerX = 0.5;
  let pointerY = 0.45;
  let pointerActive = false;
  let lockCharge = 0; // 0 -> 1 (섬을 가리켜 조준 완료)
  let locked = false;
  let shoutWave = 0; // 0 -> 1 외침 파동 확장
  let flowTime = 0; // 파도·조류·거품은 섬이 멈춘 뒤에도 계속 흐름!
  let transitionTimer = 0;
  let cinematicTimer = 0;
  let keyDir = 0;
  let foam: FoamStreak[] = [];
  let lastHudKey = "";

  function seedFoam() {
    foam = Array.from({ length: 34 }, (_, i) => ({
      x: Math.random() * width,
      yNorm: 0.04 + ((i + Math.random() * 0.7) / 34) * 0.88,
      len: 22 + Math.random() * 58,
      speed: 55 + Math.random() * 85,
      alpha: 0.22 + Math.random() * 0.42,
    }));
  }

  function getIslandScreenPos() {
    const horizonY = height * 0.54;
    const x = width * islandX;
    const bob = islandStopped ? 0 : Math.sin(time * 2.1) * 3.5;
    return { x, y: horizonY + 8 + bob, horizonY };
  }

  function emitHud(toast?: string) {
    const cinematicStep = cinematicTimer < 2.4 ? 0 : 1;
    const hint =
      phase === "playing"
        ? locked
          ? "섬을 가리켰습니다! 한 번 더 탭(또는 Space)해 외치세요"
          : "협재 해안에서 표류하는 비양도를 직접 터치/조준해 가리키세요"
        : phase === "transition"
          ? "섬은 그 자리에 멈추고, 파도와 거품만 계속 흐릅니다…"
          : "채록 결말 감상 중";
    const key = `${phase}|${locked ? 1 : 0}|${cinematicStep}|${toast ?? ""}`;
    if (!toast && key === lastHudKey) return;
    lastHudKey = key;
    ctxEnv.onHudChange({
      phase,
      progress: phase === "playing" ? (locked ? 0.6 : lockCharge * 0.55) : 1,
      hint,
      toast,
      cinematicStep,
      completed: phase === "cinematic",
    });
  }

  function triggerShout() {
    if (phase !== "playing" || !locked) return;
    const pos = getIslandScreenPos();
    islandStopped = true;
    phase = "transition";
    transitionTimer = 0;
    shoutWave = 0.01;

    vfx.triggerHitstop(0.065);
    vfx.triggerShake(11);
    vfx.triggerFlash(0.32, "#95dbd7");
    vfx.spawnShockwave(pos.x, pos.y - 10, Math.min(width, height) * 0.48, "#e7eeff", 4.5, 0.9);
    vfx.spawnShockwave(pos.x, pos.y - 10, Math.min(width, height) * 0.3, "#95dbd7", 3, 0.7);
    vfx.spawnBurst(pos.x, pos.y + 6, 36, {
      colors: ["#e7eeff", "#95dbd7", "#c7e5f4", "#6aa4a0"],
      speedMin: 60,
      speedMax: 290,
      sizeMin: 2,
      sizeMax: 6,
      gravity: 130,
    });
    vfx.spawnCaption("“저기 섬이 떠 온다!”", pos.x, pos.y - 68, "#f6e7c1");
    ctxEnv.audio?.playShoutWave();
    ctxEnv.audio?.setCalmness(0.55);
    emitHud("“저기 섬이 떠 온다!” — 비양도가 그 자리에 멈췄습니다");
  }

  /** 협재·금능 해안 검은 용암 암반 근경 + 배경 호니토 실루엣 */
  function drawHyeopjaeForeground(ctx: CanvasRenderingContext2D) {
    ctx.save();
    // 왼쪽 근경: 구멍 난 검은 현무암 용암 해안과 호니토(배경 전용)
    ctx.fillStyle = "#060b18";
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(0, height * 0.77);
    ctx.lineTo(width * 0.08, height * 0.74);
    ctx.lineTo(width * 0.14, height * 0.79);
    ctx.lineTo(width * 0.24, height * 0.85);
    ctx.lineTo(width * 0.42, height * 0.91);
    ctx.lineTo(width * 0.62, height * 0.94);
    ctx.lineTo(width * 0.84, height * 0.88);
    ctx.lineTo(width, height * 0.82);
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // 현무암 암반 윗선 달빛 반사
    ctx.strokeStyle = "rgba(149, 219, 215, 0.22)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, height * 0.77);
    ctx.lineTo(width * 0.08, height * 0.74);
    ctx.lineTo(width * 0.24, height * 0.85);
    ctx.lineTo(width * 0.42, height * 0.91);
    ctx.stroke();

    // 호니토(애기업은돌 형태 암시, 배경 실루엣)
    const hx = width * 0.07;
    const hy = height * 0.76;
    ctx.fillStyle = "#091124";
    ctx.beginPath();
    ctx.moveTo(hx - 18, hy + 18);
    ctx.lineTo(hx - 12, hy - 22);
    ctx.lineTo(hx - 2, hy - 34);
    ctx.lineTo(hx + 9, hy - 24);
    ctx.lineTo(hx + 16, hy + 18);
    ctx.closePath();
    ctx.fill();

    // 협재 해안 시점 표기
    ctx.font = '700 11px "Gowun Batang", serif';
    ctx.fillStyle = "rgba(231, 238, 255, 0.55)";
    ctx.textAlign = "left";
    ctx.fillText("협재 · 한림 해안 시점", 16, height - 16);
    ctx.restore();
  }

  /** 비양도 실루엣 (낮은 해안 + 114m 비양봉 원뿔 — 수평 표류 후 정지) */
  function drawBiyangdoIsland(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
    const scale = Math.min(width / 760, height / 460);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // 물에 잠긴 그림자 반사
    ctx.save();
    ctx.globalAlpha = 0.34;
    ctx.scale(1, -0.35);
    ctx.fillStyle = "#050d20";
    traceBiyangdoPath(ctx);
    ctx.fill();
    ctx.restore();

    // 섬 본체
    const grad = ctx.createLinearGradient(0, -82, 0, 12);
    grad.addColorStop(0, islandStopped ? "#274761" : "#223b57");
    grad.addColorStop(0.65, "#11223b");
    grad.addColorStop(1, "#081226");
    ctx.fillStyle = grad;
    traceBiyangdoPath(ctx);
    ctx.fill();

    // 비양봉 달빛 윤곽
    ctx.strokeStyle = islandStopped ? "rgba(231, 238, 255, 0.68)" : "rgba(149, 219, 215, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-118, 4);
    ctx.quadraticCurveTo(-76, -12, -46, -24);
    ctx.quadraticCurveTo(-12, -74, 8, -80);
    ctx.quadraticCurveTo(32, -72, 62, -26);
    ctx.quadraticCurveTo(94, -14, 122, 4);
    ctx.stroke();

    // 섬이 멈춘 뒤, 계속 흐르는 바닷물이 섬 뱃머리에 부딪혀 갈라지는 물보라(핵심 대비 연출)
    const sprayAlpha = islandStopped ? 0.85 : 0.4;
    ctx.strokeStyle = `rgba(218, 245, 245, ${sprayAlpha})`;
    ctx.lineWidth = islandStopped ? 2.4 : 1.5;
    for (let i = 0; i < 3; i += 1) {
      const shift = ((flowTime * (islandStopped ? 68 : 24) + i * 28) % 96) / 96;
      ctx.globalAlpha = (1 - shift) * sprayAlpha;
      ctx.beginPath();
      ctx.moveTo(116 - shift * 220, 6 + i * 5);
      ctx.quadraticCurveTo(80 - shift * 220, 2 + i * 5, 42 - shift * 220, 8 + i * 5);
      ctx.stroke();
    }

    // 정지 후 오른쪽(조류가 부딪히는 뱃머리) 지속적 물거품 포말
    if (islandStopped) {
      ctx.globalAlpha = 0.72;
      for (let i = 0; i < 5; i += 1) {
        const p = (flowTime * 1.9 + i * 0.2) % 1;
        const fx = 114 - p * 42;
        const fy = 4 + Math.sin(p * Math.PI) * -9 + i * 1.5;
        ctx.fillStyle = "#e7eeff";
        ctx.beginPath();
        ctx.arc(fx, fy, (1 - p) * 3.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function traceBiyangdoPath(ctx: CanvasRenderingContext2D) {
    ctx.beginPath();
    ctx.moveTo(-124, 6);
    ctx.quadraticCurveTo(-84, -10, -48, -24);
    // 비양봉(114m) 원뿔 윤곽
    ctx.quadraticCurveTo(-14, -74, 8, -80);
    ctx.quadraticCurveTo(32, -72, 62, -26);
    ctx.quadraticCurveTo(96, -12, 126, 6);
    ctx.closePath();
  }

  /** 계속 흐르는 조류와 물거품 (섬 정지 여부와 무관하게 계속 흐름) */
  function drawFlowingCurrents(ctx: CanvasRenderingContext2D, horizonY: number) {
    ctx.save();
    const seaH = height - horizonY;
    for (const f of foam) {
      const y = horizonY + f.yNorm * seaH;
      const depth = f.yNorm;
      ctx.globalAlpha = f.alpha * (0.55 + depth * 0.55);
      ctx.strokeStyle = depth > 0.45 ? "#d8f5f4" : "#95dbd7";
      ctx.lineWidth = 1 + depth * 1.6;
      ctx.beginPath();
      ctx.moveTo(f.x, y);
      ctx.quadraticCurveTo(f.x + f.len * 0.5, y - 2.2, f.x + f.len, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  return {
    id: "biyangdo-hallim",
    init(w, h) {
      width = w;
      height = h;
      seedFoam();
      this.reset();
    },
    resize(w, h) {
      width = w;
      height = h;
      seedFoam();
    },
    reset() {
      time = 0;
      flowTime = 0;
      phase = "playing";
      islandX = 0.76;
      islandVel = -0.095;
      islandStopped = false;
      pointerActive = false;
      lockCharge = 0;
      locked = false;
      shoutWave = 0;
      transitionTimer = 0;
      cinematicTimer = 0;
      keyDir = 0;
      lastHudKey = "";
      vfx.clear();
      ctxEnv.audio?.setCalmness(0.15);
      emitHud();
    },
    onPointerDown(x, y) {
      ctxEnv.audio?.unlock();
      if (phase !== "playing") return;
      pointerX = x / Math.max(1, width);
      pointerY = y / Math.max(1, height);
      pointerActive = true;

      const pos = getIslandScreenPos();
      const hitRadius = Math.max(78, width * 0.14);
      const onIsland = Math.hypot(x - pos.x, y - (pos.y - 18)) <= hitRadius;

      if (locked) {
        triggerShout();
        return;
      }

      if (onIsland) {
        // 모바일/데스크톱에서 섬을 직접 터치하면 즉시 가리키기 완료!
        lockCharge = 1;
        locked = true;
        vfx.spawnShockwave(pos.x, pos.y - 16, 95, "#95dbd7", 3, 0.5);
        vfx.spawnCaption("섬을 가리켰습니다! 한 번 더 탭해 외치세요", pos.x, pos.y - 68, "#95dbd7");
        ctxEnv.audio?.playLockOn();
        emitHud("섬을 가리켰습니다! 한 번 더 탭해 외치세요");
      } else {
        vfx.spawnCaption("떠내려오는 섬을 직접 가리켜 보세요", pos.x, pos.y - 64, "#c5b59b");
      }
    },
    onPointerMove(x, y) {
      if (phase !== "playing") return;
      pointerX = x / Math.max(1, width);
      pointerY = y / Math.max(1, height);
      pointerActive = true;
    },
    onPointerUp() {
      // 호버 조준 유지
    },
    onKeyDown(code) {
      ctxEnv.audio?.unlock();
      if (code === "ArrowLeft" || code === "KeyA") keyDir = -1;
      if (code === "ArrowRight" || code === "KeyD") keyDir = 1;
      if (code === "Space" || code === "Enter") {
        if (phase !== "playing") return;
        if (!locked) {
          const pos = getIslandScreenPos();
          pointerX = islandX;
          pointerY = (pos.y - 18) / Math.max(1, height);
          pointerActive = true;
          lockCharge = 1;
          locked = true;
          ctxEnv.audio?.playLockOn();
          vfx.spawnShockwave(pos.x, pos.y - 16, 90, "#95dbd7", 3, 0.45);
          emitHud("섬을 가리켰습니다! Space를 한 번 더 눌러 외치세요");
        } else {
          triggerShout();
        }
      }
    },
    onKeyUp(code) {
      if ((code === "ArrowLeft" || code === "KeyA") && keyDir === -1) keyDir = 0;
      if ((code === "ArrowRight" || code === "KeyD") && keyDir === 1) keyDir = 0;
    },
    update(dt) {
      if (vfx.stepHitstop(dt)) return;
      time += dt;
      flowTime += dt;
      vfx.update(dt);

      // 조류와 물거품은 섬 정지 여부와 상관없이 계속 왼쪽으로 흐름
      for (const f of foam) {
        f.x -= f.speed * dt;
        if (f.x + f.len < -10) {
          f.x = width + 20 + Math.random() * 60;
        }
      }

      if (keyDir !== 0 && phase === "playing") {
        pointerActive = true;
        pointerX = clamp(pointerX + keyDir * dt * 0.55, 0.08, 0.92);
        pointerY = 0.5;
      }

      // 섬의 수평 표류 (멈추기 전까지만 이동, 화면 밖으로 사라지지 않게 왕복 순환)
      if (!islandStopped) {
        islandX += islandVel * dt;
        if (islandX < 0.24) {
          islandX = 0.24;
          islandVel = Math.abs(islandVel);
        } else if (islandX > 0.78) {
          islandX = 0.78;
          islandVel = -Math.abs(islandVel);
        }
      }

      if (phase === "playing") {
        const pos = getIslandScreenPos();
        const px = pointerX * width;
        const py = pointerY * height;
        const onIsland = pointerActive && Math.hypot(px - pos.x, py - (pos.y - 18)) <= Math.max(76, width * 0.13);
        if (!locked) {
          if (onIsland) {
            lockCharge = clamp(lockCharge + dt * 1.85, 0, 1);
            if (lockCharge >= 1) {
              locked = true;
              ctxEnv.audio?.playLockOn();
              vfx.spawnShockwave(pos.x, pos.y - 16, 95, "#95dbd7", 3, 0.5);
              emitHud("섬을 가리켰습니다! 한 번 더 탭해 외치세요");
            } else {
              emitHud();
            }
          } else {
            lockCharge = Math.max(0, lockCharge - dt * 0.8);
          }
        }
      } else if (phase === "transition") {
        transitionTimer += dt;
        shoutWave = clamp(transitionTimer / 1.1, 0, 1);
        if (transitionTimer >= 2.25) {
          phase = "cinematic";
          cinematicTimer = 0;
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
      const pos = getIslandScreenPos();
      const horizonY = pos.horizonY;

      ctx.save();
      ctx.translate(shake.x, shake.y);

      // 협재 밤바다 하늘
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, "#060e26");
      sky.addColorStop(0.6, "#1f3d68");
      sky.addColorStop(1, "#44788f");
      ctx.fillStyle = sky;
      ctx.fillRect(-20, -20, w + 40, horizonY + 30);

      drawStarfield(ctx, w, h, time, 0.88);
      drawMoon(ctx, w * 0.8, h * 0.19, Math.min(w, h) * 0.044, 0.9);

      // 계속 흐르는 밤바다 + 조류 거품
      drawInkOcean(ctx, w, h, horizonY, time, 0.28, flowTime * 1.25);
      drawFlowingCurrents(ctx, horizonY);

      // [창작] 표류 궤적의 물결 고리 (섬 주변 타원 물결)
      if (!islandStopped || shoutWave < 1) {
        ctx.save();
        const ringAlpha = islandStopped ? 1 - shoutWave : 0.72;
        ctx.globalAlpha = clamp(ringAlpha, 0, 1);
        for (let i = 0; i < 2; i += 1) {
          const rx = (98 + i * 26) * Math.min(1.1, w / 720) + Math.sin(time * 3 + i) * 5;
          const ry = 18 + i * 7;
          ctx.strokeStyle = locked ? "#f6e7c1" : "#95dbd7";
          ctx.lineWidth = locked ? 2.8 : 1.8;
          ctx.setLineDash(locked ? [] : [8, 6]);
          ctx.beginPath();
          ctx.ellipse(pos.x, pos.y + 8, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.setLineDash([]);
        ctx.restore();
      }

      // 비양도 본체
      drawBiyangdoIsland(ctx, pos.x, pos.y);

      // 외침 파동(해안에서 섬을 향해 뻗어가는 수묵 음파)
      if (shoutWave > 0 && shoutWave < 1) {
        ctx.save();
        const originX = w * 0.5;
        const originY = h * 0.9;
        const curX = lerp(originX, pos.x, easeOutCubic(shoutWave));
        const curY = lerp(originY, pos.y - 18, easeOutCubic(shoutWave));
        ctx.globalAlpha = (1 - shoutWave) * 0.9;
        ctx.strokeStyle = "#f6e7c1";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(curX, curY, 26 + shoutWave * 160, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.stroke();
        ctx.restore();
      }

      // [창작] 해안 시점 조준선 + 외침 링
      if (phase === "playing") {
        const shoreX = w * 0.5;
        const shoreY = h * 0.88;
        const aimX = locked ? pos.x : pointerActive ? pointerX * w : pos.x;
        const aimY = locked ? pos.y - 22 : pointerActive ? pointerY * h : pos.y - 22;

        ctx.save();
        // 해안에서 손가락질하는 빛의 시선 궤적
        if (pointerActive || locked) {
          const rayGrad = ctx.createLinearGradient(shoreX, shoreY, aimX, aimY);
          rayGrad.addColorStop(0, "rgba(246, 231, 193, 0.08)");
          rayGrad.addColorStop(1, locked ? "rgba(246, 231, 193, 0.85)" : "rgba(149, 219, 215, 0.55)");
          ctx.strokeStyle = rayGrad;
          ctx.lineWidth = locked ? 2.5 : 1.6;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(shoreX, shoreY);
          ctx.lineTo(aimX, aimY);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        // 섬 위 조준/외침 인터랙션 링
        const ringR = locked ? 42 + Math.sin(time * 5.2) * 5 : 36;
        ctx.strokeStyle = locked ? "#f6e7c1" : "rgba(149, 219, 215, 0.65)";
        ctx.lineWidth = locked ? 3.2 : 1.8;
        ctx.beginPath();
        ctx.arc(pos.x, pos.y - 20, ringR, 0, Math.PI * 2);
        ctx.stroke();

        // 조준 게이지 아크
        if (lockCharge > 0 && !locked) {
          ctx.strokeStyle = "#f6e7c1";
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(pos.x, pos.y - 20, ringR + 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * lockCharge);
          ctx.stroke();
        }

        ctx.textAlign = "center";
        ctx.font = '700 13px "Gowun Batang", serif';
        ctx.fillStyle = locked ? "#f6e7c1" : "#e7eeff";
        ctx.fillText(
          locked ? "탭하여 외치기 · “저기 섬이 떠 온다!”" : "표류하는 섬을 가리키세요",
          pos.x,
          pos.y - 72,
        );
        ctx.restore();
      }

      // 근경 협재 검은 용암 해안
      drawHyeopjaeForeground(ctx);

      vfx.render(ctx, w, h);
      ctx.restore();
    },
  };
}
