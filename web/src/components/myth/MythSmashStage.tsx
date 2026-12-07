"use client";

import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { smashScore, type SmashStage } from "@/lib/myth-smash";

type Impact = { mesh: T.Mesh; start: T.Vector3; end: T.Vector3; elapsed: number; delay: number; duration: number; finish: () => void };

export default function MythSmashStage({ stage, onExit }: { stage: SmashStage; onExit: () => void }) {
  const container = useRef<HTMLDivElement>(null);
  const toolRef = useRef(0);
  const strike = useRef<(index: number) => void>(() => {});
  const [attempt, setAttempt] = useState(0);
  const [tool, setTool] = useState(0);
  const [destroyed, setDestroyed] = useState<ReadonlySet<number>>(new Set());
  const [feedback, setFeedback] = useState("");
  const [readyAttempt, setReadyAttempt] = useState(-1);
  const ready = readyAttempt === attempt;
  const score = smashScore(stage.weights, destroyed);
  const finished = destroyed.size === stage.weights.length;

  useEffect(() => {
    if (!container.current) return;
    const box: HTMLDivElement = container.current;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true });
    } catch {
      return void requestAnimationFrame(() => setFeedback("이 브라우저에서 3D를 열 수 없어요. WebGL을 지원하는 브라우저에서 다시 시도해 주세요."));
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
    const canvas = renderer.domElement;
    canvas.setAttribute("aria-label", "드래그로 회전하고 무대 오브젝트를 눌러 타격");
    canvas.style.touchAction = "none";
    box.appendChild(canvas);

    const coast = stage.terrain === "coast";
    const cliff = stage.terrain === "cliff";
    const scene = new T.Scene();
    scene.background = new T.Color(cliff ? "#8fa5c1" : coast ? "#9acfd5" : "#807eb5");
    scene.fog = new T.FogExp2(scene.background, 0.022);
    const camera = new T.PerspectiveCamera(48, 1, 0.1, 110);
    camera.position.set(0, 8.2, 15);
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, cliff ? 2.6 : 1.8, 0);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.minDistance = 8;
    controls.maxDistance = 24;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.update();

    scene.add(new T.HemisphereLight("#edf8ff", "#424257", 2.4));
    const sun = new T.DirectionalLight("#fff1d3", 2.5);
    sun.position.set(-6, 11, 6);
    scene.add(sun);
    const geometry = new Set<T.BufferGeometry>();
    const materials = new Set<T.Material>();
    function mesh(g: T.BufferGeometry, color: string, x: number, y: number, z: number) {
      const material = new T.MeshStandardMaterial({ color, flatShading: true, roughness: 0.78 });
      geometry.add(g);
      materials.add(material);
      const object = new T.Mesh(g, material);
      object.position.set(x, y, z);
      scene.add(object);
      return object;
    }

    const floor = mesh(new T.CircleGeometry(46, 64), cliff ? "#465e69" : coast ? "#287d94" : "#414b95", 0, -0.18, 0);
    floor.rotation.x = -Math.PI / 2;
    const scenery = new T.Group();
    scene.add(scenery);
    const change = stage.scene?.[2] ?? "";
    const water = /물길|물결|수면|바다|포구|호수|샘|폭포/.test(change);
    const light = /빛|별|해가|달|등불|어둠/.test(change);
    const atmosphere = new T.Color(water ? "#54bfc8" : light ? "#e4b078" : cliff ? "#c8b798" : "#b3a5df");
    const originalSky = scene.background.clone();
    const accents: T.Mesh[] = [];
    if (stage.scene) {
      for (let i = 0; i < 9; i += 1) {
        const accent = mesh(
          water ? new T.TorusGeometry(1.1 + i * 0.22, 0.034, 4, 30) :
            light ? new T.OctahedronGeometry(0.16 + i % 3 * 0.07) : new T.DodecahedronGeometry(0.25 + i % 3 * 0.17),
          atmosphere.getStyle(), (i % 5 - 2) * 1.8, water ? 0.06 : 1.1 + i % 3 * 0.85, -4.5 - i % 2 * 1.8,
        );
        if (water) accent.rotation.x = -Math.PI / 2;
        scenery.add(accent);
        accents.push(accent);
        accent.visible = false;
      }
    }
    const targets: T.Mesh[] = [];
    const colors = stage.color ? [stage.color, new T.Color(stage.color).multiplyScalar(0.72).getStyle()]
      : cliff ? ["#a69887", "#6f8c83"] : coast ? ["#4adeda", "#394c65"] : ["#bdb1ed", "#f09871"];
    function targetGeometry(index: number) {
      switch (stage.form) {
        case "crystal": return new T.OctahedronGeometry(1.06);
        case "pillar": return new T.CylinderGeometry(0.62, 0.81, 2.65, 6);
        case "orb": return new T.IcosahedronGeometry(1.02, 1);
        case "ring": return new T.TorusGeometry(0.8, 0.27, 8, 24);
        case "shard": return new T.ConeGeometry(0.8, 2.25, 5);
        default:
          if (cliff) return new T.CylinderGeometry(0.53, 0.76, 2.5, 5);
          if (coast) return index % 2 ? new T.CylinderGeometry(0.62, 0.82, 2.9, 6) : new T.OctahedronGeometry(1.12);
          return new T.DodecahedronGeometry(1.03);
      }
    }
    for (let i = 0; i < 6; i += 1) {
      if (coast) {
        const x = (i % 3 - 1) * 3.1;
        const z = i < 3 ? 1.5 : -2;
        mesh(new T.CylinderGeometry(1.65, 2.1, 0.8 + (i >= 3 ? 0.7 : 0), 7), "#485c68", x, 0.22, z);
        targets.push(mesh(targetGeometry(i), colors[i % 2], x, i >= 3 ? 2.5 : 2, z));
        mesh(new T.TorusGeometry(1.84, 0.045, 4, 30), "#a6e7df", x, 0.02, z).rotation.x = -Math.PI / 2;
      } else if (cliff) {
        const x = (i - 2.5) * 1.78;
        const y = i * 0.32;
        mesh(new T.BoxGeometry(2.08, 2 + y, 3.7), i % 2 ? "#5e6b69" : "#6d796d", x, y / 2, -1.1);
        targets.push(mesh(targetGeometry(i), colors[i % 2], x, 2.23 + y, 0.35));
        mesh(new T.DodecahedronGeometry(1.6), "#546a62", x, 1.8 + y, -4.7);
      } else {
        const row = Math.floor(i / 2);
        const x = i % 2 ? 3.5 : -3.5;
        const z = (1 - row) * 2.7;
        const rock = mesh(targetGeometry(i), colors[i % 2], x, 1.6 + row * 0.9, z);
        rock.rotation.set(row * 0.3, i * 1.1, 0.3);
        targets.push(rock);
        const ripple = mesh(new T.TorusGeometry(1.03, 0.025, 4, 28), "#949dea", x, 0, z);
        ripple.rotation.x = -Math.PI / 2;
      }
    }
    const landmark = new T.Group();
    scene.add(landmark);
    if (stage.landmark === "yongduam") {
      for (const [x, y, z, width, height] of [[-2, 0.5, -6, 4, 1.2], [-0.5, 1.7, -6, 2.1, 3.5], [0.9, 3.1, -6, 1.7, 1.5]]) {
        const part = mesh(new T.DodecahedronGeometry(1), "#34424e", x, y, z);
        part.scale.set(width, height, 1.2);
        landmark.add(part);
      }
      landmark.position.y = -3;
    } else if (stage.landmark === "obaek-janggun") {
      for (let i = 0; i < 11; i += 1) {
        landmark.add(mesh(new T.CylinderGeometry(0.37, 0.62, 1.6 + i % 4 * 0.55, 5), "#7c8580", (i - 5) * 1.05, 1, -6.4));
      }
      landmark.scale.y = 0.25;
    } else if (stage.landmark === "biyangdo") {
      landmark.add(mesh(new T.ConeGeometry(2.7, 2.4, 9), "#68876d", 0, 0.8, -7));
      landmark.add(mesh(new T.CylinderGeometry(2.6, 3.2, 0.7, 9), "#6b667a", 0, 0.05, -7));
      landmark.position.x = -5;
    } else if (coast) {
      for (let i = 0; i < 7; i += 1) mesh(new T.CylinderGeometry(0.8, 1.3, 1.9 + i % 3, 6), "#3a5560", (i - 3) * 1.7, 0.45, -5.8);
    } else if (!cliff) {
      mesh(new T.ConeGeometry(3.2, 2.2, 8), "#5c7c84", 0, 0.7, -7);
      mesh(new T.CylinderGeometry(2.9, 3.5, 0.65, 9), "#6a697e", 0, 0.1, -7);
    }

    const broken = new Set<number>();
    const animations: Impact[] = [];
    const fragments: { mesh: T.Mesh; velocity: T.Vector3; age: number }[] = [];
    let busy = false;
    function destroy(index: number) {
      if (broken.has(index)) return;
      broken.add(index);
      const target = targets[index];
      target.visible = false;
      for (let i = 0; i < 9; i += 1) {
        const shard = mesh(new T.TetrahedronGeometry(0.16 + (i % 4) * 0.07), colors[index % 2], target.position.x, target.position.y, target.position.z);
        fragments.push({ mesh: shard, velocity: new T.Vector3(Math.cos(i * 2.4) * 3, 2 + i % 3, Math.sin(i * 2.4) * 3), age: 0 });
      }
      setDestroyed(new Set(broken));
    }

    function move(index: number, end: T.Vector3, delay: number, duration: number, finish: () => void) {
      const object = targets[index];
      animations.push({ mesh: object, start: object.position.clone(), end, elapsed: 0, delay, duration, finish });
    }

    strike.current = (index) => {
      if (busy || broken.has(index) || !targets[index]) return;
      const strong = toolRef.current === 1;
      busy = true;
      if (coast) {
        const origin = targets[index].position;
        const wave = mesh(new T.TorusGeometry(1, 0.06, 5, 40), "#c7fff6", origin.x, 0.68, origin.z);
        wave.userData.wave = true;
        wave.rotation.x = -Math.PI / 2;
        const nearby = strong ? targets.flatMap((target, other) =>
          other !== index && !broken.has(other) && target.position.distanceTo(origin) < 4.25 ? [other] : []) : [];
        animations.push({ mesh: wave, start: wave.position.clone(), end: wave.position.clone(), elapsed: 0, delay: 0, duration: 0.34, finish: () => {
          scene.remove(wave);
          [index, ...nearby].forEach(destroy);
          busy = false;
        } });
        setFeedback(strong ? "큰 파도가 주변 목표까지 번져요." : "잔물결이 목표에 닿았어요.");
      } else if (cliff) {
        const direction = index > 2 ? -1 : 1;
        const chain = [index];
        for (let step = 1; step <= (strong ? 3 : 1); step += 1) {
          const next = index + step * direction;
          if (!targets[next] || broken.has(next)) break;
          chain.push(next);
        }
        chain.forEach((target, order) => {
          const end = targets[target].position.clone().add(new T.Vector3(direction * 1.43, -0.56, 0));
          move(target, end, order * 0.22, 0.23, () => {
            destroy(target);
            if (order === chain.length - 1) busy = false;
          });
        });
        setFeedback(`목표 ${chain.length}개가 차례로 무너져요.`);
      } else {
        const partner = index ^ 1;
        const other = targets[partner];
        const destination = other.position.clone();
        const pairIntact = !broken.has(partner);
        const duration = strong ? 0.4 : 0.68;
        if (!pairIntact) destination.set(0, 0, targets[index].position.z);
        move(index, destination, 0, duration, () => {
          destroy(index);
          if (pairIntact) destroy(partner);
          const next = index < 4 ? index + 2 : index - 2;
          if (strong && !broken.has(next)) {
            move(next, targets[next ^ 1].position.clone(), 0, 0.42, () => {
              destroy(next);
              destroy(next ^ 1);
              busy = false;
            });
          } else {
            busy = false;
          }
        });
        setFeedback(strong ? "돌풍이 이웃 목표까지 밀어내요." : "바람을 탄 목표물이 서로 부딪쳐요.");
      }
    };

    const ray = new T.Raycaster();
    const pointer = new T.Vector2();
    const down = new Map<number, [number, number]>();
    let dragged = false;
    function onDown(event: PointerEvent) {
      if (event.button !== 0) return;
      if (!down.size) dragged = false;
      down.set(event.pointerId, [event.clientX, event.clientY]);
      if (down.size > 1) dragged = true;
      canvas.setPointerCapture(event.pointerId);
    }
    function onMove(event: PointerEvent) {
      const start = down.get(event.pointerId);
      if (start && Math.hypot(event.clientX - start[0], event.clientY - start[1]) > 7) dragged = true;
    }
    function onUp(event: PointerEvent) {
      onMove(event);
      if (!down.delete(event.pointerId) || dragged || down.size) return;
      const rect = canvas.getBoundingClientRect();
      pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, 1 - (event.clientY - rect.top) / rect.height * 2);
      ray.setFromCamera(pointer, camera);
      const hit = ray.intersectObjects(targets.filter((target) => target.visible), false)[0];
      if (hit) {
        strike.current(targets.indexOf(hit.object as T.Mesh));
        return;
      }
      // 작은 암반도 손가락으로 누르기 쉽게 화면에서 가장 가까운 목표를 확인합니다.
      const projected = new T.Vector3();
      let nearest = -1;
      let distance = event.pointerType === "touch" ? 28 : 16;
      targets.forEach((target, index) => {
        if (!target.visible) return;
        projected.copy(target.position).project(camera);
        const pixels = Math.hypot((pointer.x - projected.x) * rect.width / 2, (pointer.y - projected.y) * rect.height / 2);
        if (pixels >= distance) return;
        distance = pixels;
        nearest = index;
      });
      if (nearest >= 0) strike.current(nearest);
    }
    const cancel = (event: PointerEvent) => { down.delete(event.pointerId); };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", cancel);

    function fitCanvas() {
      const { width, height } = box.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      // 세로 화면에서는 가로 시야를 확보해 양 끝의 암반까지 처음부터 보이게 합니다.
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.tan(T.MathUtils.degToRad(24)) / Math.min(1, camera.aspect)));
      camera.updateProjectionMatrix();
    }
    fitCanvas();
    const resize = new ResizeObserver(fitCanvas);
    resize.observe(box);
    const announceReady = requestAnimationFrame(() => setReadyAttempt(attempt));
    let last = performance.now();
    let reveal = 0;
    renderer.setAnimationLoop((now: number) => {
      const elapsed = Math.max(0, (now - last) / 1000);
      const delta = Math.min(0.05, elapsed);
      last = now;
      if (stage.scene) {
        const fraction = broken.size / targets.length;
        reveal = T.MathUtils.lerp(reveal, fraction, 1 - Math.exp(-delta * 5));
        if (scene.background instanceof T.Color) scene.background.copy(originalSky).lerp(atmosphere, reveal * 0.55);
        for (const [index, accent] of accents.entries()) {
          accent.visible = (index + 1) / accents.length <= fraction;
          accent.scale.setScalar(0.85 + 0.15 * Math.sin(now / 420 + index));
        }
        if (stage.landmark === "yongduam") {
          landmark.position.y = -3 + reveal * 3;
          if (broken.size === targets.length) camera.position.y = T.MathUtils.lerp(camera.position.y, 2.4, 1 - Math.exp(-delta * 2));
        }
        if (stage.landmark === "obaek-janggun") landmark.scale.y = 0.25 + reveal * 0.75;
        if (stage.landmark === "biyangdo") landmark.position.x = -5 + reveal * 5;
      }
      for (const action of [...animations]) {
        action.elapsed += elapsed;
        if (action.elapsed < action.delay) continue;
        const progress = Math.min(1, (action.elapsed - action.delay) / action.duration);
        action.mesh.position.lerpVectors(action.start, action.end, progress);
        if (action.mesh.userData.wave) action.mesh.scale.setScalar(0.35 + progress * (toolRef.current ? 4.1 : 2.1));
        else action.mesh.rotation.z += delta * (cliff ? 2 : 0.8);
        if (progress === 1) {
          animations.splice(animations.indexOf(action), 1);
          action.finish();
        }
      }
      for (let i = fragments.length - 1; i >= 0; i -= 1) {
        const fragment = fragments[i];
        fragment.age += delta;
        fragment.velocity.y -= delta * 9;
        fragment.mesh.position.addScaledVector(fragment.velocity, delta);
        fragment.mesh.rotation.x += delta * 5;
        if (fragment.age > 0.75) {
          scene.remove(fragment.mesh);
          fragments.splice(i, 1);
        }
      }
      controls.update();
      renderer.render(scene, camera);
    });
    return () => {
      cancelAnimationFrame(announceReady);
      strike.current = () => {};
      resize.disconnect();
      controls.dispose();
      renderer.setAnimationLoop(null);
      geometry.forEach((item) => item.dispose());
      materials.forEach((item) => item.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [attempt, stage]);

  function restart() {
    toolRef.current = 0;
    setTool(0);
    setDestroyed(new Set());
    setFeedback("");
    setAttempt((previous) => previous + 1);
  }

  return (
    <div className="overflow-hidden rounded-card border border-sea/30 bg-midnight">
      {!finished && (
        <div className="border-b border-sea/25 px-4 py-1 md:px-6">
          <button type="button" onClick={onExit} className="min-h-11 font-semibold text-sea hover:underline">
            <span aria-hidden>← </span>장소 선택으로 돌아가기
          </button>
        </div>
      )}
      <div className="flex flex-wrap justify-between gap-3 px-4 py-4 md:px-6">
        <div><p className="text-sm text-sea">설화에서 영감을 얻은 가상 무대</p><h3 className="text-2xl font-bold">{stage.name}</h3><p className="text-sm text-star">{stage.target}</p></div>
        <div className="text-right" role="status" aria-label="점수">
          <strong className="text-2xl text-sea">{Number(score.toFixed(1))}점</strong>
          <p className="text-sm text-star">{destroyed.size} / {stage.weights.length}개</p>
        </div>
      </div>
      <progress className="block h-2 w-full accent-isle" value={score} max={100} aria-label="무대 진행률" />
      <div className="flex flex-wrap items-center gap-2 px-4 py-3 md:px-6" role="group" aria-label="도구 선택">
        {stage.tools.map((name, index) => <button type="button" key={name} disabled={!ready || finished} aria-pressed={tool === index}
          className="min-h-11 rounded-pill bg-night px-4 font-bold aria-pressed:bg-sea aria-pressed:text-midnight disabled:opacity-40"
          onClick={() => { toolRef.current = index; setTool(index); }}>{name}</button>)}
        <p className="text-sm text-star">드래그로 회전 · 대상을 클릭하거나 탭해 타격</p>
      </div>
      <div className="relative">
        <div ref={container} className="h-[clamp(300px,58svh,610px)] bg-ocean-ink" />
        {finished && (
          <div className="absolute inset-0 grid items-end justify-items-center bg-linear-to-t from-midnight/75 to-transparent p-3">
            <div className="space-y-4 rounded-card bg-midnight p-5 text-center shadow-xl">
              <h4 className="text-2xl font-bold">무대 완료 · 100점</h4>
              {stage.scene && <p className="text-sea">설화의 마지막 장면 · {stage.scene[3]}</p>}
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" onClick={restart} className="rounded-pill bg-sea px-4 py-3 font-bold text-midnight">다시 하기</button>
                <button type="button" onClick={onExit} className="rounded-pill border border-sea px-4 py-3 font-bold">다른 장소 고르기</button>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="space-y-3 p-4 md:px-6">
        <p className="text-sm text-star">{stage.tip}</p>
        {stage.scene && (
          <p className="text-sm text-star" aria-live="polite">
            {destroyed.size ? `설화 속 변화 · ${stage.scene[2]}` : `무대가 재해석한 장면 · ${stage.scene[1]}`}
          </p>
        )}
        <p role="status" className="min-h-5 text-sm text-sea">{feedback}</p>
        <div className="flex flex-wrap gap-2" role="group" aria-label="목표 직접 선택">
          {stage.weights.map((_, index) => <button type="button" key={index} disabled={!ready || destroyed.has(index)}
            aria-label={`목표 ${index + 1} 타격`} onClick={() => strike.current(index)}
            className="min-h-11 min-w-11 rounded-pill border border-sea/45 disabled:opacity-40">{index + 1}</button>)}
        </div>
      </div>
    </div>
  );
}

