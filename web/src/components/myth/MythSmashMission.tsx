"use client";

import { useCallback, useEffect, useState } from "react";
import type { MissionStep } from "@/lib/myth-smash-missions";

const nodeBtn =
  "min-h-11 rounded-card border border-sea/45 bg-night/80 px-4 py-2.5 text-sm font-semibold text-star shadow-sm transition duration-150 hover:-translate-y-0.5 hover:border-sea hover:bg-sea/15 active:translate-y-0 disabled:translate-y-0 disabled:border-sea/20 disabled:bg-night/40 disabled:opacity-45";
const primaryBtn =
  "min-h-11 rounded-pill bg-sea px-5 py-2.5 text-sm font-bold text-midnight shadow-lg shadow-sea/25 transition duration-150 hover:brightness-110 active:scale-95";

type Props = {
  step: MissionStep;
  onComplete: () => void;
  onProgress: (fraction: number) => void;
  onPulse?: (kind: "hit" | "miss") => void;
  canvasTapSignal?: number;
};

export default function MythSmashMission({ step, onComplete, onProgress, onPulse, canvasTapSignal = 0 }: Props) {
  const [value, setValue] = useState(0);
  const [count, setCount] = useState(0);
  const [source, setSource] = useState<string | null>(null);
  const [linked, setLinked] = useState<string[]>([]);
  const [started, setStarted] = useState<number | null>(null);
  const [deadlineStart, setDeadlineStart] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [message, setMessage] = useState("");
  const [flash, setFlash] = useState<"hit" | "miss" | null>(null);

  const period = step.kind === "beat" ? step.tempo : 1000;
  const beatPosition = (elapsed % period) / period;
  const inWindow = beatPosition >= 0.48 && beatPosition <= 0.83;
  const waitSeconds = step.kind === "hold" ? step.seconds : 0;
  const holdRatio = waitSeconds > 0 ? Math.min(1, elapsed / (waitSeconds * 1000)) : 0;
  const deadline = step.kind === "beat" ? step.deadline : undefined;
  const remaining = deadline && deadlineStart !== null && started !== null
    ? Math.max(0, deadline - (started + elapsed - deadlineStart) / 1000) : undefined;

  const triggerFlash = useCallback((kind: "hit" | "miss") => {
    setFlash(kind);
    onPulse?.(kind);
    window.setTimeout(() => setFlash((prev) => (prev === kind ? null : prev)), 260);
  }, [onPulse]);

  useEffect(() => {
    if (started === null) return;
    const timer = window.setInterval(() => setElapsed(performance.now() - started), 25);
    return () => window.clearInterval(timer);
  }, [started]);

  const start = useCallback(() => {
    setElapsed(0);
    setStarted(performance.now());
    setMessage("");
  }, []);

  const tapBeat = useCallback(() => {
    if (step.kind !== "beat" || started === null) return;
    if (remaining === 0) {
      setCount(0);
      onProgress(0);
      setDeadlineStart(performance.now());
      start();
      return;
    }
    const position = ((performance.now() - started) % period) / period;
    if (step.missed !== "mark" && (position < 0.43 || position > 0.88)) {
      if (step.missed === "reset") {
        setCount(0);
        onProgress(0);
        start();
      }
      triggerFlash("miss");
      setMessage(step.missed === "reset" ? "박자가 끊겨 배가 되돌아갔어요." : "황금 구간에 빛이 닿을 때 눌러 보세요.");
      return;
    }
    triggerFlash("hit");
    if (count + 1 === step.beats) onComplete();
    else {
      setCount(count + 1);
      onProgress((count + 1) / step.beats);
      start();
      setMessage(`${step.missed === "mark" ? "칼빛이 지나간 자리에 물빛이 번져요" : "완벽한 박자!"} · ${count + 1}/${step.beats}`);
    }
  }, [count, onComplete, onProgress, period, remaining, start, started, step, triggerFlash]);

  // 박자 미션: 스페이스바 또는 3D 캔버스 탭으로도 바로 타격
  useEffect(() => {
    if (step.kind !== "beat") return;
    function onKey(event: KeyboardEvent) {
      if (event.code !== "Space" || event.repeat) return;
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      event.preventDefault();
      if (started === null) {
        setDeadlineStart(performance.now());
        start();
      } else {
        tapBeat();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [start, started, step.kind, tapBeat]);

  useEffect(() => {
    if (!canvasTapSignal || step.kind !== "beat") return;
    const frame = requestAnimationFrame(() => {
      if (started === null) {
        setDeadlineStart(performance.now());
        start();
      } else {
        tapBeat();
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [canvasTapSignal, start, started, step.kind, tapBeat]);

  function connect(to: string, from = source) {
    if (step.kind !== "link" || !from || linked.includes(from)) return;
    if (!step.pairs.some(([a, b]) => a === from && b === to)) {
      triggerFlash("miss");
      setMessage("이 빛은 다른 자리에 연결돼요.");
      return;
    }
    triggerFlash("hit");
    if (linked.length + 1 === step.pairs.length) {
      onComplete();
      return;
    }
    setLinked([...linked, from]);
    onProgress((linked.length + 1) / step.pairs.length);
    setSource(null);
    setMessage(`연결 성공 · ${from} → ${to}`);
  }

  function choose(option: string) {
    if (step.kind !== "order" && step.kind !== "select") return;
    if (option === step.resetChoice) {
      setCount(0);
      onProgress(0);
      triggerFlash("miss");
      setMessage("뒤돌아보자 문이 닫혔어요. 첫 빗장부터 다시 열어 보세요.");
      return;
    }
    if (option !== step.answer[count]) {
      triggerFlash("miss");
      setMessage(step.kind === "order" ? "아직 이 순서가 아니에요. 다음 장면을 골라 보세요." : "이 장면에서 바뀌어야 할 대상을 다시 골라 보세요.");
      return;
    }
    triggerFlash("hit");
    if (count + 1 === step.answer.length) onComplete();
    else {
      setCount(count + 1);
      onProgress((count + 1) / step.answer.length);
      setMessage(`${option} · ${count + 1}/${step.answer.length}`);
    }
  }

  // 다이얼 목표 근접도(0~1)를 시각적으로 표현
  const dialProximity = step.kind === "dial"
    ? Math.max(0, 1 - Math.abs(value - step.target) / Math.max(1, step.max))
    : 0;

  return (
    <section
      className={`space-y-3 border-b border-sea/25 bg-linear-to-r from-midnight via-night/75 to-midnight p-4 transition-colors duration-200 md:px-6 ${
        flash === "hit" ? "ring-2 ring-inset ring-sea/70" : flash === "miss" ? "ring-2 ring-inset ring-amber-400/70" : ""
      }`}
      aria-label="설화 조작"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="flex items-center gap-2 font-bold text-star">
          <span className="inline-block size-2 rounded-full bg-sea shadow-[0_0_8px_currentColor]" aria-hidden />
          {step.title}
        </h4>
        {step.kind === "beat" && (
          <span className="rounded-pill border border-sea/30 bg-night/70 px-2.5 py-0.5 text-xs text-sea">
            Space · 캔버스 클릭 가능
          </span>
        )}
      </div>

      {(step.kind === "order" || step.kind === "select") && (
        <div className="flex flex-wrap gap-2">
          {step.options.map((option) => {
            const doneIndex = step.answer.slice(0, count).indexOf(option);
            const done = doneIndex >= 0;
            return (
              <button key={option} type="button" className={nodeBtn} disabled={done} onClick={() => choose(option)}>
                {done ? `✓ ${doneIndex + 1}. ` : ""}{option}
              </button>
            );
          })}
          {step.resetChoice && (
            <button type="button" className={`${nodeBtn} border-amber-400/50 text-amber-200 hover:border-amber-300`}
              onClick={() => choose(step.resetChoice!)}>
              {step.resetChoice}
            </button>
          )}
        </div>
      )}

      {step.kind === "link" && (
        <>
          <p className="text-xs text-sea">출발 빛을 목적지로 끌거나, 출발과 목적지를 차례로 눌러 이어 주세요. ({linked.length}/{step.pairs.length})</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5 rounded-card border border-sea/20 bg-night/45 p-3" role="group" aria-label="출발">
              <p className="text-xs font-semibold text-sea/80">출발</p>
              <div className="flex flex-wrap gap-2">
                {step.pairs.map(([from]) => {
                  const isDone = linked.includes(from);
                  return (
                    <button key={from} type="button" draggable={!isDone}
                      aria-pressed={source === from} disabled={isDone}
                      onDragStart={(event) => { event.dataTransfer.setData("text/plain", from); setSource(from); }}
                      onClick={() => setSource(from)}
                      className={`${nodeBtn} aria-pressed:border-sea aria-pressed:bg-sea aria-pressed:text-midnight aria-pressed:shadow-md aria-pressed:shadow-sea/30`}>
                      {isDone ? "✓ " : ""}{from}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1.5 rounded-card border border-sea/20 bg-night/45 p-3" role="group" aria-label="목적지">
              <p className="text-xs font-semibold text-sea/80">목적지</p>
              <div className="flex flex-wrap gap-2">
                {[...new Set(step.pairs.map(([, to]) => to))].sort().map((to) => (
                  <button key={to} type="button"
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => { event.preventDefault(); connect(to, event.dataTransfer.getData("text/plain")); }}
                    onClick={() => connect(to)}
                    className={`${nodeBtn} ${source ? "border-sea/70 hover:bg-sea/20" : ""}`}>
                    {to}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {step.kind === "dial" && (
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex min-w-56 flex-1 flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs text-sea/80">
              <span>0{step.unit}</span>
              <output className="rounded-pill border border-sea/35 bg-night px-3 py-0.5 text-sm font-bold tabular-nums text-star">
                {value}{step.unit}
              </output>
              <span>{step.max}{step.unit}</span>
            </div>
            <input
              className="h-2.5 w-full cursor-pointer accent-sea"
              aria-label={step.title}
              type="range"
              min={0}
              max={step.max}
              step={step.unit === "°" ? 15 : 1}
              value={value}
              onChange={(event) => {
                const next = Number(event.target.value);
                setValue(next);
                onProgress(Math.min(0.85, (1 - Math.abs(next - step.target) / Math.max(1, step.max)) * 0.85));
              }}
            />
            <div className="h-1.5 overflow-hidden rounded-full bg-night">
              <div
                className="h-full rounded-full transition-all duration-150"
                style={{
                  width: `${Math.round(dialProximity * 100)}%`,
                  background: dialProximity >= 0.99 ? "#ffd166" : dialProximity > 0.7 ? "#4adeda" : "#6b88b8",
                }}
              />
            </div>
          </div>
          <button
            type="button"
            className={primaryBtn}
            onClick={() => {
              if (value === step.target) {
                triggerFlash("hit");
                onComplete();
              } else {
                triggerFlash("miss");
                setMessage(value < step.target ? "조금 더 높여 보세요." : "조금 더 낮춰 보세요.");
              }
            }}
          >
            이 위치에 맞추기
          </button>
        </div>
      )}

      {step.kind === "beat" && (
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative h-5 w-52 overflow-hidden rounded-full border border-sea/40 bg-night shadow-inner">
            {/* 황금 적중 구간 (48% ~ 83%) */}
            <div
              aria-hidden
              className={`absolute inset-y-0 transition-opacity ${inWindow ? "bg-amber-300/60" : "bg-sea/30"}`}
              style={{ left: "48%", width: "35%" }}
            />
            {/* 움직이는 빛 오브 */}
            <div
              aria-hidden
              className={`absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform ${
                inWindow ? "scale-125 bg-amber-300 shadow-[0_0_14px_#fcd34d]" : "bg-sea shadow-[0_0_10px_#4adeda]"
              }`}
              style={{ left: `${Math.round(beatPosition * 100)}%` }}
            />
            <progress className="sr-only" max={1} value={beatPosition} aria-label="박자" />
          </div>
          <button
            type="button"
            className={inWindow ? `${primaryBtn} scale-105 bg-amber-300 text-midnight shadow-amber-300/35` : started === null ? primaryBtn : nodeBtn}
            onClick={started === null ? () => {
              setDeadlineStart(performance.now());
              start();
            } : tapBeat}
          >
            {remaining === 0 ? "해가 졌어요 · 다시 시작" : started === null ? "박자 시작" : step.missed === "mark" ? "파도로 막아 보기" : "박자에 맞춰 타격"}
          </button>
          <span aria-live="off" className={`text-sm font-semibold ${inWindow ? "text-amber-300" : "text-star"}`}>
            {inWindow ? "지금!" : "빛을 기다리세요"} · {count}/{step.beats}
          </span>
          {remaining !== undefined && (
            <span className="rounded-pill border border-amber-300/40 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-amber-200">
              남은 시간 {Math.ceil(remaining)}초
            </span>
          )}
        </div>
      )}

      {step.kind === "hold" && (
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative grid size-14 place-items-center">
            <svg viewBox="0 0 44 44" className="size-14 -rotate-90" aria-hidden>
              <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(74,222,218,0.2)" strokeWidth="4" />
              <circle
                cx="22" cy="22" r="18" fill="none"
                stroke={holdRatio >= 1 ? "#fcd34d" : "#4adeda"}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={113.1}
                strokeDashoffset={113.1 * (1 - holdRatio)}
              />
            </svg>
            <span className="absolute text-xs font-bold tabular-nums text-star">
              {Math.min(waitSeconds, Math.ceil(elapsed / 1000))}/{waitSeconds}s
            </span>
            <progress className="sr-only" max={waitSeconds} value={Math.min(elapsed / 1000, waitSeconds)} aria-label="기다린 시간" />
          </div>
          {started === null ? (
            <button type="button" className={primaryBtn} onClick={start}>{waitSeconds}초 기다리기</button>
          ) : elapsed >= waitSeconds * 1000 ? (
            <button type="button" className={`${primaryBtn} bg-amber-300 text-midnight shadow-amber-300/35`}
              onClick={() => { triggerFlash("hit"); onComplete(); }}>
              장면 이어 보기
            </button>
          ) : (
            <button type="button" className={nodeBtn} onClick={() => { setStarted(null); setElapsed(0); onProgress(0); }}>
              기다림 중단
            </button>
          )}
        </div>
      )}

      {step.kind === "read" && (
        <div className="space-y-3 rounded-card border border-sea/25 bg-night/50 p-4">
          <p className="text-sm leading-relaxed text-star">{step.body}</p>
          <button type="button" className={primaryBtn} onClick={() => { triggerFlash("hit"); onComplete(); }}>해설 읽음</button>
        </div>
      )}

      {message && <p role="status" className="text-sm font-semibold text-sea">{message}</p>}
    </section>
  );
}
