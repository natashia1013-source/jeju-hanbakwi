"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { smashScore, type SmashStage } from "@/lib/myth-smash";
import MythSmashMission from "./MythSmashMission";

type Impact = { mesh: T.Mesh; start: T.Vector3; end: T.Vector3; elapsed: number; delay: number; duration: number; finish: () => void };
type Shockwave = { mesh: T.Mesh; age: number; maxAge: number; maxScale: number };
type SoundKind = "sea" | "wind" | "waterfall";

function detectSoundKind(stage: SmashStage): SoundKind {
  const text = `${stage.name} ${stage.target} ${stage.storyboard?.change ?? ""} ${stage.scene?.[2] ?? ""}`;
  if (/폭포|천지연|정방|천제연|용연/.test(text)) return "waterfall";
  if (stage.terrain === "coast" || /바다|해안|포구|파도|섬|우도|비양도|마라도|차귀도|외돌개|용두암/.test(text)) return "sea";
  return "wind";
}

const SOUND_LABEL: Record<SoundKind, string> = {
  sea: "바다 소리",
  wind: "바람 소리",
  waterfall: "폭포 소리",
};

function createStageAudio(kind: SoundKind) {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  const ctx = new AudioCtx();
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const filter = ctx.createBiquadFilter();
  filter.type = kind === "wind" ? "bandpass" : "lowpass";
  filter.frequency.value = kind === "waterfall" ? 1350 : kind === "sea" ? 420 : 620;
  filter.Q.value = kind === "wind" ? 1.8 : 0.7;

  const gain = ctx.createGain();
  gain.gain.value = kind === "waterfall" ? 0.04 : 0.032;

  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = kind === "sea" ? 0.16 : kind === "wind" ? 0.28 : 0.09;
  lfoGain.gain.value = kind === "waterfall" ? 0.008 : 0.016;
  lfo.connect(lfoGain).connect(gain.gain);

  noise.connect(filter).connect(gain).connect(ctx.destination);
  noise.start();
  lfo.start();

  const pentatonic = [392, 440, 523.25, 587.33, 659.25, 783.99];
  let noteStep = 0;

  return {
    playHit(strong: boolean) {
      if (ctx.state !== "running") return;
      const freq = pentatonic[noteStep % pentatonic.length];
      noteStep += 1;
      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "triangle";
      sub.type = "sine";
      osc.frequency.setValueAtTime(strong ? freq * 1.25 : freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.75, ctx.currentTime + 0.28);
      sub.frequency.setValueAtTime(140, ctx.currentTime);
      sub.frequency.exponentialRampToValueAtTime(52, ctx.currentTime + 0.22);
      env.gain.setValueAtTime(0.09, ctx.currentTime);
      env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.32);
      osc.connect(env);
      sub.connect(env);
      env.connect(ctx.destination);
      osc.start();
      sub.start();
      osc.stop(ctx.currentTime + 0.34);
      sub.stop(ctx.currentTime + 0.24);
    },
    playMiss() {
      if (ctx.state !== "running") return;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(165, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(98, ctx.currentTime + 0.18);
      env.gain.setValueAtTime(0.045, ctx.currentTime);
      env.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.connect(env).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.22);
    },
    playComplete() {
      if (ctx.state !== "running") return;
      [392, 493.88, 587.33, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        const start = ctx.currentTime + i * 0.085;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        env.gain.setValueAtTime(0.06, start);
        env.gain.exponentialRampToValueAtTime(0.001, start + 0.65);
        osc.connect(env).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.68);
      });
    },
    close() {
      noise.stop();
      lfo.stop();
      void ctx.close();
    },
  };
}

export default function MythSmashStage({ stage, onExit }: { stage: SmashStage; onExit: () => void }) {
  const container = useRef<HTMLDivElement>(null);
  const toolRef = useRef(0);
  const audioRef = useRef<ReturnType<typeof createStageAudio>>(null);
  const strike = useRef<(index: number) => void>(() => {});
  const pulseEffect = useRef<(kind: "hit" | "miss" | "complete") => void>(() => {});
  const [attempt, setAttempt] = useState(0);
  const [tool, setTool] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [destroyed, setDestroyed] = useState<ReadonlySet<number>>(new Set());
  const [feedback, setFeedback] = useState("");
  const [readyAttempt, setReadyAttempt] = useState(-1);
  const [missionIndex, setMissionIndex] = useState(0);
  const [missionFraction, setMissionFraction] = useState(0);
  const [canvasTapSignal, setCanvasTapSignal] = useState(0);
  const missionProgress = useRef(0);
  const ready = readyAttempt === attempt;
  const mission = stage.mission;
  const step = mission?.[missionIndex];
  const commentaryOnly = step?.kind === "read" || mission?.[0]?.kind === "read";
  const score = mission ? 100 * (missionIndex + missionFraction) / mission.length : smashScore(stage.weights, destroyed);
  const finished = mission ? missionIndex === mission.length : destroyed.size === stage.weights.length;
  const soundKind = detectSoundKind(stage);

  useEffect(() => {
    if (!soundOn) {
      audioRef.current?.close();
      audioRef.current = null;
      return;
    }
    const created = createStageAudio(soundKind);
    audioRef.current = created;
    return () => {
      created?.close();
      if (audioRef.current === created) audioRef.current = null;
    };
  }, [soundKind, soundOn]);

  const handleMissionPulse = useCallback((kind: "hit" | "miss") => {
    pulseEffect.current(kind);
    if (kind === "hit") audioRef.current?.playHit(true);
    else audioRef.current?.playMiss();
  }, []);

  useEffect(() => {
    if (!container.current || commentaryOnly) return;
    const box: HTMLDivElement = container.current;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    } catch {
      return void requestAnimationFrame(() => setFeedback("이 브라우저에서 3D를 열 수 없어요. WebGL을 지원하는 브라우저에서 다시 시도해 주세요."));
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;

    const canvas = renderer.domElement;
    canvas.setAttribute("aria-label", stage.mission ? "드래그로 둘러보거나 탭해서 반응하는 설화 무대" : "드래그로 회전하고 무대 오브젝트를 눌러 타격");
    canvas.style.touchAction = "none";
    box.appendChild(canvas);

    const coast = stage.terrain === "coast";
    const cliff = stage.terrain === "cliff";
    const textHint = `${stage.name} ${stage.target} ${stage.storyboard?.change ?? ""} ${stage.scene?.[2] ?? ""}`;
    const isBiyangdo = stage.landmark === "biyangdo";
    const isWaterfall = /폭포|천지연|정방|천제연|용연/.test(textHint);
    const isShrine = /당|삼성혈|혼인지|산천단|삼사석|궤/.test(textHint);
    const isMountain = /산|봉|오름|백록담|물장오리|아흔아홉/.test(textHint);
    const water = coast || isBiyangdo || isWaterfall || /물길|물결|수면|바다|포구|호수|샘|폭포/.test(textHint);
    const lightTheme = /빛|별|해가|달|등불|어둠|등잔|보름/.test(textHint);

    const scene = new T.Scene();
    const startZenith = new T.Color(cliff ? "#1c2b45" : coast ? "#14344d" : "#221e4f");
    const startHorizon = new T.Color(cliff ? "#5b7391" : coast ? "#4d9ca8" : "#5e5c96");
    const clearZenith = new T.Color(lightTheme ? "#1d3560" : water ? "#1e6e8c" : "#2e5478");
    const clearHorizon = new T.Color(lightTheme ? "#f2b872" : water ? "#7cdcd8" : "#c7b299");
    const fogColor = startHorizon.clone();
    scene.fog = new T.FogExp2(fogColor, 0.017);

    const camera = new T.PerspectiveCamera(46, 1, 0.1, 160);
    camera.position.set(0, 7.6, 15.2);
    const controls = new OrbitControls(camera, canvas);
    controls.target.set(0, cliff ? 2.4 : 1.7, 0);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 7.5;
    controls.maxDistance = 26;
    controls.maxPolarAngle = Math.PI * 0.475;
    controls.update();

    const geometry = new Set<T.BufferGeometry>();
    const materials = new Set<T.Material>();
    function track<G extends T.BufferGeometry>(g: G): G { geometry.add(g); return g; }
    function trackMat<M extends T.Material>(m: M): M { materials.add(m); return m; }

    // 1) 그라데이션 스카이돔 셰이더
    const skyUniforms = {
      topColor: { value: startZenith.clone() },
      bottomColor: { value: startHorizon.clone() },
    };
    const skyMat = trackMat(new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: skyUniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = clamp(normalize(vWorldPos).y * 1.35 + 0.15, 0.0, 1.0);
          gl_FragColor = vec4(mix(bottomColor, topColor, pow(h, 0.72)), 1.0);
        }
      `,
    }));
    scene.add(new T.Mesh(track(new T.SphereGeometry(92, 32, 20)), skyMat));

    // 2) 태양 / 보름달 + 헤일로
    const celestial = new T.Group();
    const orbCore = new T.Mesh(
      track(new T.SphereGeometry(2.6, 24, 24)),
      trackMat(new T.MeshBasicMaterial({ color: lightTheme ? "#ffe6a7" : "#fff4d6" })),
    );
    const orbHalo = new T.Mesh(
      track(new T.RingGeometry(2.8, 5.4, 36)),
      trackMat(new T.MeshBasicMaterial({ color: lightTheme ? "#ffd180" : "#b8f3f0", transparent: true, opacity: 0.28, side: T.DoubleSide })),
    );
    celestial.add(orbCore, orbHalo);
    celestial.position.set(-11, 10.5, -44);
    scene.add(celestial);

    // 3) 조명 (반구광 + 그림자 태양광 + 림라이트 + 타격 플래시라이트)
    const hemi = new T.HemisphereLight("#d8f3ff", "#1e2a3a", 1.55);
    scene.add(hemi);
    const sun = new T.DirectionalLight("#fff0d0", 2.4);
    sun.position.set(-9, 15, 9);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 45;
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 16;
    sun.shadow.camera.bottom = -16;
    sun.shadow.bias = -0.001;
    scene.add(sun);

    const rim = new T.DirectionalLight(stage.color || "#63e6df", 1.1);
    rim.position.set(10, 7, -12);
    scene.add(rim);

    const impactLight = new T.PointLight(stage.color || "#7ff7ec", 0, 18);
    impactLight.position.set(0, 3.5, 0);
    scene.add(impactLight);

    function mesh(
      g: T.BufferGeometry,
      color: string,
      x: number,
      y: number,
      z: number,
      opts?: { emissive?: string; emissiveIntensity?: number; roughness?: number; metalness?: number; transparent?: boolean; opacity?: number; cast?: boolean },
    ) {
      const material = trackMat(new T.MeshStandardMaterial({
        color,
        flatShading: true,
        roughness: opts?.roughness ?? 0.65,
        metalness: opts?.metalness ?? 0.12,
        emissive: opts?.emissive ? new T.Color(opts.emissive) : new T.Color("#000000"),
        emissiveIntensity: opts?.emissiveIntensity ?? 0,
        transparent: opts?.transparent ?? false,
        opacity: opts?.opacity ?? 1,
      }));
      track(g);
      const object = new T.Mesh(g, material);
      object.position.set(x, y, z);
      object.castShadow = opts?.cast ?? true;
      object.receiveShadow = true;
      scene.add(object);
      return object;
    }

    // 4) 살아 움직이는 바다 또는 제주 현무암 대지
    let waveGeo: T.PlaneGeometry | null = null;
    let waveBaseY: Float32Array | null = null;
    if (water) {
      waveGeo = track(new T.PlaneGeometry(96, 96, 56, 56));
      waveGeo.rotateX(-Math.PI / 2);
      const pos = waveGeo.attributes.position;
      waveBaseY = new Float32Array(pos.count);
      for (let i = 0; i < pos.count; i += 1) waveBaseY[i] = pos.getY(i);
      const seaMat = trackMat(new T.MeshStandardMaterial({
        color: isWaterfall ? "#175e6c" : coast ? "#145d78" : "#25457a",
        roughness: 0.3,
        metalness: 0.28,
        flatShading: false,
      }));
      const sea = new T.Mesh(waveGeo, seaMat);
      sea.position.y = -0.22;
      sea.receiveShadow = true;
      scene.add(sea);
    } else {
      const ground = mesh(new T.CircleGeometry(54, 48), cliff ? "#384c54" : "#2f3d66", 0, -0.2, 0, { roughness: 0.9, cast: false });
      ground.rotation.x = -Math.PI / 2;
      // 원경 제주 오름 실루엣 링
      for (let i = 0; i < 8; i += 1) {
        const angle = (i / 8) * Math.PI * 2 + 0.3;
        const dist = 26 + (i % 3) * 5;
        const h = 3.2 + (i % 4) * 1.4;
        const hill = mesh(new T.ConeGeometry(5 + (i % 3) * 2.2, h, 8), "#2c3d4d", Math.cos(angle) * dist, h / 2 - 0.5, Math.sin(angle) * dist, { roughness: 0.92, cast: false });
        hill.scale.set(1.3, 1, 0.9);
      }
    }

    // 5) 둥근 보케 텍스처 신비 빛입자 / 별빛 파티클 (180개)
    const glowCanvas = document.createElement("canvas");
    glowCanvas.width = 64;
    glowCanvas.height = 64;
    const gctx = glowCanvas.getContext("2d");
    if (gctx) {
      const grad = gctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.35, "rgba(210,255,252,0.75)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 64, 64);
    }
    const glowTex = new T.CanvasTexture(glowCanvas);
    const particleCount = 180;
    const pPositions = new Float32Array(particleCount * 3);
    const pSpeeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i += 1) {
      pPositions[i * 3] = (Math.random() - 0.5) * 34;
      pPositions[i * 3 + 1] = Math.random() * 14 + 0.4;
      pPositions[i * 3 + 2] = (Math.random() - 0.5) * 28 - 2;
      pSpeeds[i] = 0.25 + Math.random() * 0.65;
    }
    const pGeo = track(new T.BufferGeometry());
    pGeo.setAttribute("position", new T.BufferAttribute(pPositions, 3));
    const pMat = trackMat(new T.PointsMaterial({
      color: stage.color || "#a6f7f0",
      map: glowTex,
      size: 0.48,
      transparent: true,
      opacity: 0.85,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }));
    const spiritDust = new T.Points(pGeo, pMat);
    scene.add(spiritDust);

    // 6) 신비 바람 띠 (바람 지형 전용)
    const windRibbons: T.Mesh[] = [];
    if (!coast && !cliff) {
      for (let i = 0; i < 3; i += 1) {
        const ribbon = mesh(
          new T.TorusGeometry(6.8 + i * 2.1, 0.045, 6, 48, Math.PI * 1.35),
          stage.color || "#a8b4ff",
          0,
          1.4 + i * 1.1,
          -1.2,
          { emissive: stage.color || "#8094ff", emissiveIntensity: 0.6, transparent: true, opacity: 0.42, cast: false },
        );
        ribbon.rotation.x = Math.PI / 2 + (i - 1) * 0.14;
        windRibbons.push(ribbon);
      }
    }

    // 7) 시그니처 랜드마크 & 장소별 맞춤 배경
    const landmark = new T.Group();
    scene.add(landmark);
    const surf: T.Mesh[] = [];
    const waterfallStreams: T.Mesh[] = [];

    if (stage.landmark === "yongduam") {
      // 다층 제주 현무암 용머리 조형
      const parts: [number, number, number, number, number, number][] = [
        [-3.4, 0.3, -6.2, 3.2, 1.0, 1.6],
        [-1.8, 1.0, -6.0, 2.5, 1.8, 1.5],
        [-0.4, 2.2, -5.8, 1.9, 2.9, 1.4],
        [0.8, 3.5, -5.6, 2.1, 1.35, 1.25],
        [1.9, 3.35, -5.5, 1.25, 0.85, 0.95],
        [-0.7, 3.6, -6.0, 0.7, 1.2, 0.7],
      ];
      for (const [x, y, z, w, h, d] of parts) {
        const p = mesh(new T.DodecahedronGeometry(0.95, 1), "#2b3944", x, y, z, { roughness: 0.88 });
        p.scale.set(w, h, d);
        landmark.add(p);
      }
      // 용의 눈빛
      const eye = mesh(new T.OctahedronGeometry(0.22), "#7ef9ef", 1.45, 3.68, -4.95, { emissive: "#4adeda", emissiveIntensity: 1.8, cast: false });
      landmark.add(eye);
      // 해안 포말 링
      const foam = mesh(new T.TorusGeometry(3.4, 0.12, 6, 40), "#d8f9f7", -0.8, 0.04, -5.9, { emissive: "#7be5df", emissiveIntensity: 0.35, transparent: true, opacity: 0.65, cast: false });
      foam.rotation.x = -Math.PI / 2;
      landmark.add(foam);
      landmark.position.y = -1.5;
    } else if (stage.landmark === "obaek-janggun") {
      // 숲 위로 솟은 15개 오백나한 기암군 + 서쪽 막내 빛기둥
      for (let i = 0; i < 15; i += 1) {
        const h = 1.9 + ((i * 7) % 5) * 0.72;
        const spire = mesh(
          new T.CylinderGeometry(0.28 + (i % 3) * 0.12, 0.65 + (i % 2) * 0.2, h, 6),
          i % 3 === 0 ? "#697572" : "#7d8882",
          (i - 7) * 0.92,
          h / 2 + 0.2,
          -6.2 - (i % 3) * 0.9,
          { roughness: 0.85 },
        );
        landmark.add(spire);
      }
      const soloBeam = mesh(new T.CylinderGeometry(0.22, 0.45, 7, 12), "#9ec5ff", -9.5, 3.3, -5.5, { emissive: "#6da9ff", emissiveIntensity: 0.9, transparent: true, opacity: 0.45, cast: false });
      landmark.add(soloBeam);
      landmark.scale.y = 0.28;
    } else if (isBiyangdo) {
      // 협재 모래해안 + 비양봉(원뿔 분화구 + 해안 암반 + 애기업은돌)
      const cone = mesh(new T.ConeGeometry(3.1, 2.8, 12), "#587d61", 0, 1.15, -7.2, { roughness: 0.86 });
      const base = mesh(new T.CylinderGeometry(3.1, 4.1, 0.85, 12), "#4e5664", 0, 0.15, -7.2, { roughness: 0.9 });
      const hornito = mesh(new T.ConeGeometry(0.55, 1.3, 6), "#3c434d", 2.9, 0.5, -6.2, { roughness: 0.9 });
      const islandFoam = mesh(new T.TorusGeometry(4.0, 0.14, 6, 44), "#dcf8fa", 0, 0.04, -7.2, { emissive: "#8eeaf0", emissiveIntensity: 0.3, transparent: true, opacity: 0.65, cast: false });
      islandFoam.rotation.x = -Math.PI / 2;
      landmark.add(cone, base, hornito, islandFoam);
      landmark.position.x = -4.8;
      controls.target.set(0, 0.9, -3);
      camera.position.set(0, 3.8, 13.8);
      controls.update();
      const beach = mesh(new T.BoxGeometry(44, 0.85, 8.5), "#c9b98b", 0, -0.35, 10.2, { roughness: 0.95, cast: false });
      beach.rotation.y = -0.09;
      for (let i = 0; i < 16; i += 1) {
        surf.push(mesh(new T.BoxGeometry(1.1 + (i % 3) * 0.6, 0.028, 0.14), "#e2fbff", (i % 8 - 3.5) * 2.1, 0.06, 0, { emissive: "#9be9f2", emissiveIntensity: 0.25, transparent: true, opacity: 0.78, cast: false }));
      }
    } else if (isWaterfall) {
      // 폭포 절벽 + 떨어지는 3줄기 폭포수 + 하단 물보라
      for (let i = 0; i < 7; i += 1) {
        landmark.add(mesh(new T.BoxGeometry(2.6, 6.2 + (i % 3) * 1.4, 2.2), i % 2 ? "#35494e" : "#2c3d45", (i - 3) * 2.2, 2.8, -7.2, { roughness: 0.88 }));
      }
      for (let i = 0; i < 3; i += 1) {
        const stream = mesh(new T.CylinderGeometry(0.45, 0.62, 6.2, 10), "#d9fbff", (i - 1) * 1.15, 2.9, -5.85, { emissive: "#7be9f5", emissiveIntensity: 0.55, transparent: true, opacity: 0.82, cast: false });
        landmark.add(stream);
        waterfallStreams.push(stream);
      }
      const poolRing = mesh(new T.TorusGeometry(2.4, 0.14, 6, 36), "#e5fdff", 0, 0.05, -5.8, { emissive: "#9cf3fa", emissiveIntensity: 0.45, transparent: true, opacity: 0.7, cast: false });
      poolRing.rotation.x = -Math.PI / 2;
      landmark.add(poolRing);
    } else if (isShrine) {
      // 제주 현무암 돌담 + 신목(팽나무) 실루엣 + 빛기둥
      for (let i = 0; i < 9; i += 1) {
        const angle = (i / 8 - 0.5) * Math.PI * 0.9;
        landmark.add(mesh(new T.BoxGeometry(1.4, 0.85, 0.55), "#424a52", Math.sin(angle) * 5.2, 0.35, -5.5 - Math.cos(angle) * 1.4, { roughness: 0.92 }));
      }
      landmark.add(mesh(new T.CylinderGeometry(0.28, 0.45, 2.8, 7), "#4a3c36", 0, 1.2, -6.5));
      landmark.add(mesh(new T.DodecahedronGeometry(2.1, 1), "#356657", 0, 3.2, -6.5, { roughness: 0.85 }));
      landmark.add(mesh(new T.CylinderGeometry(0.35, 0.8, 8.5, 16), stage.color || "#ffe099", 0, 4.1, -6.5, { emissive: stage.color || "#ffd166", emissiveIntensity: 0.7, transparent: true, opacity: 0.22, cast: false }));
    } else if (isMountain) {
      // 분화구 / 오름 봉우리 + 구름 띠
      landmark.add(mesh(new T.CylinderGeometry(2.2, 5.4, 3.8, 12), "#476158", 0, 1.6, -7.8, { roughness: 0.88 }));
      const cloudRing = mesh(new T.TorusGeometry(4.3, 0.32, 8, 36), "#e8f2fc", 0, 2.5, -7.8, { emissive: "#b8d6f0", emissiveIntensity: 0.25, transparent: true, opacity: 0.48, cast: false });
      cloudRing.rotation.x = Math.PI / 2;
      landmark.add(cloudRing);
    } else if (coast) {
      // 제주 해안 주상절리 암초
      for (let i = 0; i < 9; i += 1) {
        const h = 1.6 + (i % 4) * 0.9;
        landmark.add(mesh(new T.CylinderGeometry(0.65, 1.15, h, 6), i % 2 ? "#314954" : "#3d5963", (i - 4) * 1.55, h / 2 - 0.2, -6.4 - (i % 2) * 0.8, { roughness: 0.85 }));
      }
    } else {
      landmark.add(mesh(new T.ConeGeometry(3.4, 2.5, 10), "#4b6f78", 0, 0.9, -7.4, { roughness: 0.88 }));
      landmark.add(mesh(new T.CylinderGeometry(3.1, 4.0, 0.7, 10), "#53586e", 0, 0.1, -7.4, { roughness: 0.9 }));
    }

    // 8) 진행에 따라 드러나는 신비 오브젝트/파문 (scenery accents)
    const scenery = new T.Group();
    scene.add(scenery);
    const accentColor = water ? "#6cebe8" : lightTheme ? "#ffd17a" : stage.color || "#b7a9f5";
    const accents: T.Mesh[] = [];
    for (let i = 0; i < 10; i += 1) {
      const accent = mesh(
        water ? new T.TorusGeometry(1.0 + i * 0.26, 0.04, 6, 36)
          : new T.OctahedronGeometry(0.18 + (i % 3) * 0.08),
        accentColor,
        (i % 5 - 2) * 2.0,
        water ? 0.08 : 1.3 + (i % 3) * 0.95,
        -4.2 - (i % 2) * 1.9,
        { emissive: accentColor, emissiveIntensity: 0.85, transparent: true, opacity: 0.78, cast: false },
      );
      if (water) accent.rotation.x = -Math.PI / 2;
      scenery.add(accent);
      accents.push(accent);
      accent.visible = false;
    }

    // 9) 발광 코어 + 오라 링을 갖춘 목표 오브젝트 6개
    const targets: T.Mesh[] = [];
    const targetBaseY: number[] = [];
    const targetRings: T.Mesh[] = [];
    const primaryCol = stage.color || (cliff ? "#d9b991" : coast ? "#4adeda" : "#c7b8ff");
    const secondaryCol = new T.Color(primaryCol).multiplyScalar(0.75).getStyle();
    const colors = [primaryCol, secondaryCol];

    function targetGeometry(index: number) {
      switch (stage.form) {
        case "crystal": return new T.OctahedronGeometry(1.05, 0);
        case "pillar": return new T.CylinderGeometry(0.58, 0.78, 2.55, 6);
        case "orb": return new T.IcosahedronGeometry(1.0, 1);
        case "ring": return new T.TorusGeometry(0.82, 0.25, 10, 28);
        case "shard": return new T.ConeGeometry(0.78, 2.25, 5);
        default:
          if (cliff) return new T.CylinderGeometry(0.52, 0.76, 2.5, 6);
          if (coast) return index % 2 ? new T.CylinderGeometry(0.58, 0.78, 2.75, 6) : new T.OctahedronGeometry(1.1);
          return new T.DodecahedronGeometry(1.02);
      }
    }

    for (let i = 0; i < 6; i += 1) {
      let x = 0;
      let y = 2;
      let z = 0;
      if (coast) {
        x = (i % 3 - 1) * 3.15;
        z = i < 3 ? 1.55 : -1.95;
        y = i >= 3 ? 2.55 : 2.05;
        mesh(new T.CylinderGeometry(1.5, 2.05, 0.85 + (i >= 3 ? 0.65 : 0), 7), "#384b57", x, 0.2, z, { roughness: 0.88 });
      } else if (cliff) {
        x = (i - 2.5) * 1.85;
        const stepY = i * 0.3;
        z = 0.35;
        y = 2.25 + stepY;
        mesh(new T.BoxGeometry(2.05, 1.95 + stepY, 3.4), i % 2 ? "#4b5959" : "#586660", x, stepY / 2, -1.0, { roughness: 0.9 });
      } else {
        const row = Math.floor(i / 2);
        x = i % 2 ? 3.55 : -3.55;
        z = (1 - row) * 2.65;
        y = 1.75 + row * 0.85;
      }

      const obj = mesh(targetGeometry(i), colors[i % 2], x, y, z, {
        emissive: colors[i % 2],
        emissiveIntensity: 0.28,
        roughness: 0.32,
        metalness: 0.24,
      });
      if (!coast && !cliff) obj.rotation.set(0.25, i * 1.1, 0.25);
      targets.push(obj);
      targetBaseY.push(y);

      // 각 목표 주위를 공전하는 기울어진 빛 오라 링
      const aura = mesh(new T.TorusGeometry(1.38, 0.036, 8, 36), primaryCol, x, y, z, {
        emissive: primaryCol,
        emissiveIntensity: 1.2,
        transparent: true,
        opacity: 0.65,
        cast: false,
      });
      aura.rotation.set(Math.PI / 2.4, i * 0.6, 0.35);
      targetRings.push(aura);
    }

    const broken = new Set<number>();
    const animations: Impact[] = [];
    const shockwaves: Shockwave[] = [];
    const fragments: { mesh: T.Mesh; velocity: T.Vector3; age: number }[] = [];
    let busy = false;
    let shakePower = 0;
    let flashIntensity = 0;

    function spawnBurst(pos: T.Vector3, burstColor: string, count = 18, big = false) {
      // 2중 발광 충격파 링
      for (let r = 0; r < 2; r += 1) {
        const ring = mesh(
          new T.TorusGeometry(0.65, big ? 0.09 : 0.06, 6, 36),
          r === 0 ? "#ffffff" : burstColor,
          pos.x,
          Math.max(0.25, pos.y - 0.4 + r * 0.35),
          pos.z,
          { emissive: burstColor, emissiveIntensity: 1.5, transparent: true, opacity: 0.9, cast: false },
        );
        ring.rotation.x = -Math.PI / 2;
        shockwaves.push({ mesh: ring, age: 0, maxAge: big ? 0.65 : 0.45, maxScale: big ? 7.5 : 4.8 + r * 1.4 });
      }
      // 폭발 파편
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        const speed = (big ? 4.4 : 3.2) + Math.random() * 2.5;
        const shard = mesh(
          new T.TetrahedronGeometry(0.14 + (i % 4) * 0.065),
          i % 3 === 0 ? "#ffffff" : burstColor,
          pos.x,
          pos.y,
          pos.z,
          { emissive: burstColor, emissiveIntensity: 0.65, roughness: 0.3, cast: false },
        );
        fragments.push({
          mesh: shard,
          velocity: new T.Vector3(Math.cos(angle) * speed, 2.8 + Math.random() * 4.2, Math.sin(angle) * speed),
          age: 0,
        });
      }
      impactLight.position.set(pos.x, pos.y + 1.2, pos.z);
      impactLight.color.set(burstColor);
      flashIntensity = big ? 12 : 7;
      shakePower = Math.max(shakePower, big ? 0.36 : 0.2);
    }

    function destroy(index: number) {
      if (broken.has(index)) return;
      broken.add(index);
      const target = targets[index];
      target.visible = false;
      targetRings[index].visible = false;
      spawnBurst(target.position, colors[index % 2], 18, false);
      setDestroyed(new Set(broken));
      if (broken.size === targets.length) {
        audioRef.current?.playComplete();
        spawnBurst(new T.Vector3(0, 2.4, -2), "#ffe08a", 34, true);
      }
    }

    pulseEffect.current = (kind) => {
      if (kind === "miss") {
        shakePower = 0.14;
        impactLight.color.set("#ff8a5b");
        flashIntensity = 4;
        return;
      }
      if (kind === "complete") {
        spawnBurst(new T.Vector3(0, 2.6, -2.5), "#ffe08a", 36, true);
        return;
      }
      const visibleTargets = targets.filter((t) => t.visible);
      const focus = visibleTargets[0]?.position ?? new T.Vector3(0, 2.2, 0);
      spawnBurst(focus, primaryCol, 22, false);
    };

    function move(index: number, end: T.Vector3, delay: number, duration: number, finish: () => void) {
      const object = targets[index];
      animations.push({ mesh: object, start: object.position.clone(), end, elapsed: 0, delay, duration, finish });
    }

    strike.current = (index) => {
      if (busy || broken.has(index) || !targets[index]) return;
      const strong = toolRef.current === 1;
      audioRef.current?.playHit(strong);
      busy = true;
      if (coast) {
        const origin = targets[index].position;
        const wave = mesh(new T.TorusGeometry(1, 0.08, 6, 40), "#c7fff6", origin.x, 0.68, origin.z, { emissive: "#7ef9ef", emissiveIntensity: 1.4, cast: false });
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
        for (let s = 1; s <= (strong ? 3 : 1); s += 1) {
          const next = index + s * direction;
          if (!targets[next] || broken.has(next)) break;
          chain.push(next);
        }
        chain.forEach((target, order) => {
          const end = targets[target].position.clone().add(new T.Vector3(direction * 1.43, -0.56, 0));
          move(target, end, order * 0.2, 0.22, () => {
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
        const duration = strong ? 0.38 : 0.62;
        if (!pairIntact) destination.set(0, 0, targets[index].position.z);
        move(index, destination, 0, duration, () => {
          destroy(index);
          if (pairIntact) destroy(partner);
          const next = index < 4 ? index + 2 : index - 2;
          if (strong && !broken.has(next)) {
            move(next, targets[next ^ 1].position.clone(), 0, 0.4, () => {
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

      // 미션 모드에서도 3D 캔버스 클릭 시 충격파 반응 + 박자 미션 연동!
      if (stage.mission) {
        const hit = ray.intersectObjects(targets.filter((t) => t.visible), false)[0];
        if (hit) {
          spawnBurst(hit.point, primaryCol, 12, false);
          audioRef.current?.playHit(false);
        } else {
          spawnBurst(new T.Vector3(pointer.x * 4, 1.8, 0), primaryCol, 8, false);
        }
        setCanvasTapSignal((prev) => prev + 1);
        return;
      }

      const hit = ray.intersectObjects(targets.filter((target) => target.visible), false)[0];
      if (hit) {
        strike.current(targets.indexOf(hit.object as T.Mesh));
        return;
      }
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
      camera.fov = T.MathUtils.radToDeg(2 * Math.atan(Math.tan(T.MathUtils.degToRad(24)) / Math.min(1, camera.aspect)));
      camera.updateProjectionMatrix();
    }
    fitCanvas();
    const resize = new ResizeObserver(fitCanvas);
    resize.observe(box);
    const announceReady = requestAnimationFrame(() => setReadyAttempt(attempt));

    let last = performance.now();
    let reveal = 0;
    let islandMotion = 0;
    let prevBrokenCount = 0;

    renderer.setAnimationLoop((now: number) => {
      const elapsed = Math.max(0, (now - last) / 1000);
      const delta = Math.min(0.05, elapsed);
      last = now;
      const t = now * 0.001;

      const fraction = stage.mission ? missionProgress.current : broken.size / targets.length;
      reveal = T.MathUtils.lerp(reveal, fraction, 1 - Math.exp(-delta * 4.5));

      // 하늘 그라데이션 & 안개 & 태양광 실시간 보간
      skyUniforms.topColor.value.copy(startZenith).lerp(clearZenith, reveal);
      skyUniforms.bottomColor.value.copy(startHorizon).lerp(clearHorizon, reveal);
      fogColor.copy(startHorizon).lerp(clearHorizon, reveal);
      if (scene.fog instanceof T.FogExp2) {
        scene.fog.color.copy(fogColor);
        scene.fog.density = 0.019 - reveal * 0.007;
      }
      sun.intensity = 2.1 + reveal * 1.1;
      orbHalo.rotation.z = t * 0.15;

      // 살아 움직이는 바다 파도 버텍스 애니메이션
      if (waveGeo && waveBaseY) {
        const pos = waveGeo.attributes.position;
        const amp = 0.22 - reveal * 0.06;
        for (let i = 0; i < pos.count; i += 1) {
          const px = pos.getX(i);
          const pz = pos.getZ(i);
          const waveY = Math.sin(px * 0.28 + t * 1.65) * amp + Math.cos(pz * 0.32 + t * 1.35) * (amp * 0.85);
          pos.setY(i, waveBaseY[i] + waveY);
        }
        pos.needsUpdate = true;
        waveGeo.computeVertexNormals();
      }

      // 신비 빛입자 상승 & 유영
      const dustAttr = pGeo.attributes.position as T.BufferAttribute;
      for (let i = 0; i < particleCount; i += 1) {
        let py = dustAttr.getY(i) + delta * pSpeeds[i] * (0.65 + reveal * 0.7);
        if (py > 15) py = 0.4;
        dustAttr.setY(i, py);
      }
      dustAttr.needsUpdate = true;

      // 바람 띠 회전
      windRibbons.forEach((ribbon, idx) => {
        ribbon.rotation.z = t * (0.28 + idx * 0.11) * (idx % 2 ? -1 : 1);
      });

      // 폭포수 흐름 맥동
      waterfallStreams.forEach((stream, idx) => {
        stream.scale.x = 0.92 + Math.sin(t * 9 + idx * 2) * 0.12;
        stream.scale.z = 0.92 + Math.cos(t * 8 + idx) * 0.12;
      });

      // 미션 진행에 따른 목표물 파괴 폭발 연동!
      if (stage.mission) {
        const shouldBreak = Math.floor(fraction * targets.length);
        if (shouldBreak > prevBrokenCount) {
          for (let idx = prevBrokenCount; idx < shouldBreak; idx += 1) {
            if (targets[idx]?.visible) {
              targets[idx].visible = false;
              targetRings[idx].visible = false;
              spawnBurst(targets[idx].position, colors[idx % 2], 20, false);
            }
          }
          prevBrokenCount = shouldBreak;
        }
      }

      // 남아있는 목표물 부유 & 회전 & 오라 궤도 펄스
      targets.forEach((target, index) => {
        if (!target.visible) return;
        const nextY = targetBaseY[index] + Math.sin(t * 2.1 + index * 1.1) * 0.18;
        target.position.y = nextY;
        target.rotation.y += delta * 0.45;
        const aura = targetRings[index];
        aura.position.y = nextY;
        aura.rotation.z += delta * (index % 2 ? 0.9 : -0.9);
        aura.scale.setScalar(0.96 + Math.sin(t * 3 + index) * 0.08);
      });

      // 진행에 따른 신비 파문/빛 결정 출현
      for (const [index, accent] of accents.entries()) {
        accent.visible = (index + 1) / accents.length <= fraction + 0.02;
        if (accent.visible) {
          accent.scale.setScalar(0.85 + 0.18 * Math.sin(t * 2.8 + index));
          if (!water) accent.rotation.y += delta * 0.8;
        }
      }

      // 랜드마크 고유 연출
      if (stage.landmark === "yongduam") {
        landmark.position.y = -1.5 + reveal * 1.5;
        if (fraction >= 1) {
          camera.position.y = T.MathUtils.lerp(camera.position.y, 2.3, 1 - Math.exp(-delta * 2.2));
        }
      }
      if (stage.landmark === "obaek-janggun") {
        landmark.scale.y = 0.28 + reveal * 0.72;
      }
      if (isBiyangdo) {
        if (fraction < 1) islandMotion += elapsed * 0.36;
        landmark.position.x = -2.3 + Math.sin(islandMotion) * 2.7;
        for (const [index, crest] of surf.entries()) {
          const sweep = (now / 1280 + index * 0.48) % 7.5;
          crest.position.z = sweep - 4.3 + (index >= 8 ? 0.8 : 0);
          crest.scale.x = 0.65 + Math.sin((sweep / 7.5) * Math.PI) * 0.75;
        }
      }

      // 100점 완료 시 시네마틱 카메라 천천히 공전
      if (fraction >= 1 && !isBiyangdo) {
        const radius = Math.hypot(camera.position.x, camera.position.z);
        const angle = Math.atan2(camera.position.z, camera.position.x) + delta * 0.16;
        camera.position.x = Math.cos(angle) * radius;
        camera.position.z = Math.sin(angle) * radius;
      }

      // 충격파 링 업데이트
      for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
        const sw = shockwaves[i];
        sw.age += delta;
        const p = Math.min(1, sw.age / sw.maxAge);
        sw.mesh.scale.setScalar(0.5 + p * sw.maxScale);
        const mat = sw.mesh.material as T.MeshStandardMaterial;
        mat.opacity = (1 - p) * 0.85;
        if (p >= 1) {
          scene.remove(sw.mesh);
          shockwaves.splice(i, 1);
        }
      }

      // 타격 이동 애니메이션
      for (const action of [...animations]) {
        action.elapsed += elapsed;
        if (action.elapsed < action.delay) continue;
        const progress = Math.min(1, (action.elapsed - action.delay) / action.duration);
        action.mesh.position.lerpVectors(action.start, action.end, progress);
        if (action.mesh.userData.wave) action.mesh.scale.setScalar(0.35 + progress * (toolRef.current ? 4.3 : 2.2));
        else action.mesh.rotation.z += delta * (cliff ? 2 : 0.8);
        if (progress === 1) {
          animations.splice(animations.indexOf(action), 1);
          action.finish();
        }
      }

      // 폭발 파편 물리
      for (let i = fragments.length - 1; i >= 0; i -= 1) {
        const fragment = fragments[i];
        fragment.age += delta;
        fragment.velocity.y -= delta * 11;
        fragment.mesh.position.addScaledVector(fragment.velocity, delta);
        fragment.mesh.rotation.x += delta * 6;
        fragment.mesh.rotation.y += delta * 4;
        fragment.mesh.scale.setScalar(Math.max(0.01, 1 - fragment.age / 0.9));
        if (fragment.age > 0.9) {
          scene.remove(fragment.mesh);
          fragments.splice(i, 1);
        }
      }

      // 타격 플래시 & 카메라 셰이크 감쇠
      if (flashIntensity > 0.05) {
        flashIntensity *= Math.exp(-delta * 9);
        impactLight.intensity = flashIntensity;
      } else {
        impactLight.intensity = 0;
      }

      controls.update();
      if (shakePower > 0.004) {
        camera.position.x += (Math.random() - 0.5) * shakePower;
        camera.position.y += (Math.random() - 0.5) * shakePower;
        shakePower *= Math.exp(-delta * 10);
      }
      renderer.render(scene, camera);
    });

    return () => {
      cancelAnimationFrame(announceReady);
      strike.current = () => {};
      pulseEffect.current = () => {};
      resize.disconnect();
      controls.dispose();
      renderer.setAnimationLoop(null);
      geometry.forEach((item) => item.dispose());
      materials.forEach((item) => item.dispose());
      glowTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, [attempt, commentaryOnly, stage]);

  function restart() {
    toolRef.current = 0;
    setTool(0);
    setDestroyed(new Set());
    setFeedback("");
    missionProgress.current = 0;
    setMissionIndex(0);
    setMissionFraction(0);
    setCanvasTapSignal(0);
    setAttempt((previous) => previous + 1);
  }

  return (
    <div className="overflow-hidden rounded-card border border-sea/35 bg-midnight shadow-2xl shadow-black/40">
      {!finished && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sea/25 bg-night/50 px-4 py-1.5 md:px-6">
          <button type="button" onClick={onExit} className="min-h-11 font-semibold text-sea hover:underline">
            <span aria-hidden>← </span>장소 선택으로 돌아가기
          </button>
          <button
            type="button"
            aria-pressed={soundOn}
            onClick={() => setSoundOn((prev) => !prev)}
            className="min-h-9 rounded-pill border border-sea/40 px-3.5 text-xs font-semibold text-sea transition hover:bg-sea/15 aria-pressed:bg-sea aria-pressed:text-midnight"
          >
            {soundOn ? `🔊 ${SOUND_LABEL[soundKind]} 끄기` : `🔈 ${SOUND_LABEL[soundKind]} 켜기`}
          </button>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 md:px-6">
        <div>
          <p className="text-xs font-semibold tracking-wide text-sea">설화에서 영감을 얻은 3D 가상 무대</p>
          <h3 className="text-2xl font-bold">{stage.name}</h3>
          <p className="text-sm text-star/90">{stage.target}</p>
        </div>
        <div className="rounded-card border border-sea/30 bg-night/70 px-4 py-2 text-right" role="status" aria-label="점수">
          <strong className="text-2xl tabular-nums text-sea">{Number(score.toFixed(1))}점</strong>
          <p className="text-xs text-star">{mission ? `${missionIndex} / ${mission.length}단계` : `${destroyed.size} / ${stage.weights.length}개`}</p>
        </div>
      </div>
      <div className="relative h-2.5 w-full overflow-hidden bg-night">
        <div
          className="h-full bg-linear-to-r from-sea via-isle to-amber-300 transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(0, score))}%` }}
        />
        <progress className="sr-only" value={score} max={100} aria-label="무대 진행률" />
      </div>
      {step && (
        <MythSmashMission
          key={`${attempt}-${missionIndex}`}
          step={step}
          canvasTapSignal={canvasTapSignal}
          onPulse={handleMissionPulse}
          onProgress={(fraction) => {
            setMissionFraction(fraction);
            missionProgress.current = (missionIndex + fraction) / (mission?.length ?? 1);
          }}
          onComplete={() => {
            const nextIndex = missionIndex + 1;
            const total = mission?.length ?? 1;
            missionProgress.current = nextIndex / total;
            setMissionIndex(nextIndex);
            setMissionFraction(0);
            if (nextIndex === total) {
              pulseEffect.current("complete");
              audioRef.current?.playComplete();
            }
          }}
        />
      )}
      {!mission && (
        <div className="flex flex-wrap items-center gap-2 border-b border-sea/20 px-4 py-3 md:px-6" role="group" aria-label="도구 선택">
          {stage.tools.map((name, index) => (
            <button type="button" key={name} disabled={!ready || finished} aria-pressed={tool === index}
              className="min-h-11 rounded-pill bg-night px-4 font-bold aria-pressed:bg-sea aria-pressed:text-midnight disabled:opacity-40"
              onClick={() => { toolRef.current = index; setTool(index); }}>
              {name}
            </button>
          ))}
          <p className="text-sm text-star">드래그로 회전 · 대상을 클릭하거나 탭해 타격</p>
        </div>
      )}
      <div className="relative">
        {commentaryOnly ? (
          <div className="grid min-h-48 place-items-center bg-linear-to-b from-ocean-ink to-midnight p-6 text-center">
            <p className="max-w-md text-sm text-star/80">이 장소는 채록 원문 확인 후 3D 무대를 설계할 예정인 해설 전용 무대입니다.</p>
          </div>
        ) : (
          <div ref={container} className="h-[clamp(340px,60svh,640px)] cursor-grab bg-ocean-ink active:cursor-grabbing" />
        )}
        {finished && (
          <div className="absolute inset-0 grid items-end justify-items-center bg-linear-to-t from-midnight/85 via-midnight/30 to-transparent p-4">
            <div className="max-w-lg space-y-4 rounded-card border border-sea/45 bg-midnight/85 p-6 text-center shadow-2xl backdrop-blur-md">
              <p className="text-xs font-bold tracking-wider text-amber-300">
                {commentaryOnly ? "해설 완료" : "★ 무대 완료 · 100점 ★"}
              </p>
              <h4 className="text-2xl font-bold text-star">{stage.name}</h4>
              {stage.storyboard || stage.scene ? (
                <p className="text-sm leading-relaxed text-sea">
                  설화의 마지막 장면 · {stage.storyboard?.change ?? stage.scene?.[3]}
                </p>
              ) : null}
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                <button type="button" onClick={restart} className="rounded-pill bg-sea px-5 py-3 font-bold text-midnight shadow-lg shadow-sea/25 hover:brightness-110">다시 하기</button>
                <button type="button" onClick={onExit} className="rounded-pill border border-sea/60 bg-night/70 px-5 py-3 font-bold text-star hover:bg-sea/15">다른 장소 고르기</button>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="space-y-3 border-t border-sea/20 bg-night/40 p-4 md:px-6">
        {!mission && <p className="text-sm text-star">{stage.tip}</p>}
        {(stage.storyboard || stage.scene) && (
          <p className="text-sm text-star" aria-live="polite">
            {score > 0 ? `설화 속 변화 · ${stage.storyboard?.change ?? stage.scene?.[2]}` : `무대가 재해석한 장면 · ${stage.storyboard?.action ?? stage.scene?.[1]}`}
          </p>
        )}
        {feedback && <p role="status" className="text-sm font-semibold text-sea">{feedback}</p>}
        {!mission && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="목표 직접 선택">
            {stage.weights.map((_, index) => (
              <button type="button" key={index} disabled={!ready || destroyed.has(index)}
                aria-label={`목표 ${index + 1} 타격`} onClick={() => strike.current(index)}
                className="min-h-11 min-w-11 rounded-pill border border-sea/45 disabled:opacity-40">
                {index + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

