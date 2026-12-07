import { getStageMeta } from "../registry";
import type { MythStageController, StageEngineContext } from "../types";
import { createAimCallArchetypeStage } from "./archetypes/aim-call";
import { createArchiveArchetypeStage } from "./archetypes/archive";
import { createConnectArchetypeStage } from "./archetypes/connect";
import { createSeparateArchetypeStage } from "./archetypes/separate";
import { createSteerArchetypeStage } from "./archetypes/steer";
import { createStrikeArchetypeStage } from "./archetypes/strike";
import { createBiyangdoStage } from "./biyangdo";
import { createYeongsilStage } from "./yeongsil";
import { createYongduamStage } from "./yongduam";

/**
 * 63곳 전체 설화 무대 컨트롤러 팩토리.
 * 대표 3곳(용두암·한라산 영실·비양도)은 전용 커스텀 무대를,
 * 나머지 60곳은 각 설화의 행동·배경·대기 변화에 맞춘 5대 아키타입 + 해설 전용 무대를 반환합니다.
 */
export function createMythStageController(
  placeId: string,
  ctxEnv: StageEngineContext,
): MythStageController | null {
  if (placeId === "yongduam") return createYongduamStage(ctxEnv);
  if (placeId === "yeongsil") return createYeongsilStage(ctxEnv);
  if (placeId === "biyangdo-hallim") return createBiyangdoStage(ctxEnv);

  const meta = getStageMeta(placeId);
  if (!meta) return null;

  switch (meta.mechanic) {
    case "strike":
      return createStrikeArchetypeStage(meta, ctxEnv);
    case "separate":
      return createSeparateArchetypeStage(meta, ctxEnv);
    case "aim-call":
      return createAimCallArchetypeStage(meta, ctxEnv);
    case "connect":
      return createConnectArchetypeStage(meta, ctxEnv);
    case "steer":
      return createSteerArchetypeStage(meta, ctxEnv);
    case "archive":
      return createArchiveArchetypeStage(meta, ctxEnv);
  }
}
