export type PrototypeStageId = "yongduam" | "yeongsil" | "biyangdo-hallim";

export type MythMechanic =
  | "strike"
  | "separate"
  | "aim-call"
  | "connect"
  | "steer"
  | "archive";

export type MythSoundKind = "sea" | "wind" | "waterfall";

export type MythRegion = "제주시" | "동부" | "서부" | "서귀포" | "한라산";

export type StageBackdrop =
  | "coast"
  | "waterfall"
  | "oreum"
  | "shrine"
  | "pond"
  | "village";

export type StageAtmosphere =
  | "storm-clear"
  | "mist-reveal"
  | "dusk-dawn"
  | "drought-rain"
  | "tide-reveal"
  | "split-calm";

export type MythSourceRef = {
  title: string;
  url?: string;
};

export type MythStageMeta = {
  placeId: string;
  storyId: string;
  placeName: string;
  region: MythRegion;
  coordinates: readonly [number, number];
  mechanic: MythMechanic;
  mechanicLabel: string;
  soundKind: MythSoundKind;
  backdrop: StageBackdrop;
  atmosphere: StageAtmosphere;
  /** 무대 진입 전·후 이해를 돕는 1줄 설화 배경 설명 */
  storyContext: string;
  /** 대표 3곳 커스텀 무대 여부 */
  prototypeReady?: boolean;
  /** [창작] 게임 가상 오브젝트 */
  creativeObject: string;
  /** [창작] 캔버스 내 조작 안내 */
  creativePrompt: string;
  /** [창작] 키보드 대체 조작 안내 */
  keyboardHint: string;
  /** 무대 진행에 따른 단계별 수묵 캡션 (최대 3개) */
  stepLabels?: readonly string[];
  /** [채록 장면] 결말 제목 */
  endingTitle: string;
  /** [채록 장면] 시네마틱 자막 (채택 판본 고증 준수) */
  endingLines: readonly string[];
  /** 채택 판본 및 분리 원칙 안내 */
  variantNote: string;
  /** 참고 출처 */
  sources: readonly MythSourceRef[];
  /** 민감 설화 순화 또는 유산 보호 고지 */
  ethicsNote: string;
  /** 해설 전용 무대 여부 (예: 강정 꿩 날아간 당) */
  archiveOnly?: boolean;
  /** 민감 설화 상징·보호 순화 무대 여부 */
  sensitiveProtected?: boolean;
};

export type StagePhase = "playing" | "transition" | "cinematic";

export type StageHudSnapshot = {
  phase: StagePhase;
  /** 0 ~ 1 진행도 */
  progress: number;
  /** 현재 캔버스 조작 힌트 (짧은 한 줄) */
  hint: string;
  /** 순간 피드백 (타이밍 성공/실패 등) */
  toast?: string;
  /** 시네마틱 자막 인덱스 */
  cinematicStep: number;
  /** 완료 여부 */
  completed: boolean;
};

export type StageEngineContext = {
  audio: MythAudioEngine | null;
  onHudChange: (snapshot: StageHudSnapshot) => void;
};

export interface MythStageController {
  readonly id: string;
  init(width: number, height: number): void;
  resize(width: number, height: number): void;
  reset(): void;
  onPointerDown(x: number, y: number): void;
  onPointerMove(x: number, y: number): void;
  onPointerUp(x: number, y: number): void;
  onKeyDown(code: string): void;
  onKeyUp(code: string): void;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D, width: number, height: number): void;
}

export interface MythAudioEngine {
  readonly muted: boolean;
  setMuted(muted: boolean): void;
  unlock(): void;
  setCalmness(value: number): void;
  playNeigh(step: number): void;
  playThunder(): void;
  playShatter(layer: number): void;
  playMiss(): void;
  playDragTick(progress: number): void;
  playPetrify(index: number): void;
  playLockOn(): void;
  playShoutWave(): void;
  playCinematicChord(): void;
  dispose(): void;
}
