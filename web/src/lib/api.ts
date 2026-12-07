// 서버(api/) 부르기. 화면·훅은 fetch 를 직접 쓰지 않고 이 파일의 함수만 부릅니다.
// 서버는 snake_case(public_title), 화면은 camelCase(publicTitle)를 쓰므로 여기서 한 번 바꿔 줍니다(어댑터).
// 그래서 서버 응답 모양이 바뀌어도 이 파일만 고치면 됩니다. 응답 모양은 docs/api.md 를 따릅니다.
import type { ChatMessage, ChatPackage, ChatReply } from "./chat";
import type { MythGod, MythPackage } from "./myth-packages";
import { MYTH_AREAS, MYTH_KINDS, type MythArea, type MythKind, type MythSource, type MythStory } from "./myth-stories";

/**
 * 서버 주소를 정합니다.
 * 휴대폰에서 개발 서버를 IP 로 열면(http://192.168.0.5:3000) 휴대폰에게 localhost 는 휴대폰 자신입니다.
 * 그래서 설정이 localhost 인데 화면을 다른 주소로 열었으면, 서버 주소의 호스트를 화면을 연 호스트로 바꿉니다.
 */
export function resolveApiBase(envUrl: string | undefined, pageHost?: string): string {
  const base = (envUrl || "http://localhost:8000").replace(/\/+$/, "");
  if (!pageHost || pageHost === "localhost" || pageHost === "127.0.0.1") return base;
  const url = new URL(base);
  if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1") return base;
  url.hostname = pageHost;
  return url.toString().replace(/\/+$/, "");
}

function apiBase(): string {
  const host = typeof window === "undefined" ? undefined : window.location.hostname;
  return resolveApiBase(process.env.NEXT_PUBLIC_API_URL, host);
}

/** 서버가 오류로 답했거나 아예 닿지 않았을 때. status 0 = 서버에 닿지 못함(꺼져 있음 등) */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function getJson<T>(path: string, signal?: AbortSignal, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${apiBase()}${path}`, { ...init, signal });
  } catch (err) {
    if (signal?.aborted) throw err; // 화면을 떠나 취소한 것은 오류로 보이지 않게 그대로 넘깁니다
    throw new ApiError("서버에 연결하지 못했어요. 서버가 켜져 있는지 확인해 주세요.", 0);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError((typeof body?.detail === "string" ? body.detail : null) ?? `서버가 오류로 답했어요 (${res.status})`, res.status);
  }
  return res.json() as Promise<T>;
}

// ---------- 신화 여행: 서버 응답 모양 (docs/api.md) ----------

export type ApiMythStory = {
  id: string;
  title: string;
  kind: string;
  hero: string;
  place: string | null;
  region: string | null;
  summary: string;
  story: string;
  keywords: string[];
  public_title: string | null;
  image_url: string | null;
  image_alt: string;
  image_credit: string | null;
  image_license: string | null;
  image_source_url: string | null;
  // 아래 셋은 004_myth_research 이후 생긴 칸입니다. 옛 서버·DB 는 보내지 않을 수 있어서 선택으로 둡니다.
  area?: string | null;
  sources?: MythSource[] | null;
  caution?: string | null;
};

export type ApiMythPackage = Omit<MythPackage, "season"> & { season: string | null };
export type ApiMythGod = MythGod;
export type AdminMythStory = ApiMythStory & { sort_order: number; hidden: boolean };
export type MythStoryEdit = Omit<AdminMythStory, "id" | "hidden">;
export type MythAdminFilters = {
  q: string;
  kind: MythKind | "";
  area: MythArea | "";
  visibility: "all" | "visible" | "hidden";
};

const adminMythPath = "/admin/myth/stories";

export function fetchAdminMythStories(token: string, filters: MythAdminFilters, cursor: string | null, signal: AbortSignal) {
  const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  if (cursor) params.set("cursor", cursor);
  return getJson<{ items: AdminMythStory[]; total: number; next_cursor: string | null }>(`${adminMythPath}?${params}`, signal, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
}

function writeAdminMythStory(path: string, method: string, token: string, values: object) {
  return getJson<AdminMythStory>(path, undefined, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });
}

export function saveAdminMythStory(token: string, values: MythStoryEdit, id: string, isNew: boolean) {
  return isNew
    ? writeAdminMythStory(adminMythPath, "POST", token, { ...values, id })
    : writeAdminMythStory(`${adminMythPath}/${encodeURIComponent(id)}`, "PUT", token, values);
}

export function setAdminMythStoryHidden(token: string, id: string, hidden: boolean) {
  return writeAdminMythStory(`${adminMythPath}/${encodeURIComponent(id)}/visibility`, "PATCH", token, { hidden });
}

type MythAiValue = string | number | boolean | null | string[] | MythSource[];
export type MythAiChange = {
  id: string;
  before: Record<string, MythAiValue> | null;
  after: Record<string, MythAiValue>;
  keep_id: string | null;
};
export type MythAiPreview = { summary: string; changes: MythAiChange[]; ticket: string | null };

function postMythAi<T>(path: string, token: string, data: object) {
  return getJson<T>(`/admin/myth-ai/${path}`, undefined, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

export function previewMythAi(token: string, instruction: string) {
  return postMythAi<MythAiPreview>("preview", token, { instruction });
}

export function applyMythAi(token: string, preview: MythAiPreview) {
  return postMythAi<{ applied: number }>("apply", token, { changes: preview.changes, ticket: preview.ticket });
}

// ---------- 서버 모양 → 화면 모양 ----------

export function toMythStory(raw: ApiMythStory): MythStory {
  // 모르는 종류가 오면 화면의 종류 칩에서 빠지지 않게 "전설"로 둡니다(DB 는 세 종류만 허락하므로 드문 일).
  const kind = (MYTH_KINDS as string[]).includes(raw.kind) ? (raw.kind as MythKind) : "전설";
  const region = raw.region === "제주시" || raw.region === "서귀포시" ? raw.region : null;
  // 모르는 권역이 오면 "섬 전체"(null)로 둡니다.
  const area = (MYTH_AREAS as readonly string[]).includes(raw.area ?? "") ? (raw.area as MythArea) : null;
  return {
    id: raw.id,
    title: raw.title,
    kind,
    hero: raw.hero,
    place: raw.place,
    region,
    area,
    sources: raw.sources ?? [],
    caution: raw.caution ?? null,
    summary: raw.summary,
    story: raw.story,
    keywords: raw.keywords ?? [],
    publicTitle: raw.public_title,
    image: {
      src: raw.image_url ?? "",
      alt: raw.image_alt,
      credit: raw.image_credit ?? "",
      license: raw.image_license ?? "",
      sourceUrl: raw.image_source_url,
    },
  };
}

export function toMythPackage(raw: ApiMythPackage): MythPackage {
  // 화면은 "기간 한정 없음"을 undefined 로 다룹니다(서버는 null).
  return { ...raw, season: raw.season ?? undefined };
}

export function toMythGod(raw: ApiMythGod): MythGod {
  return { id: raw.id, name: raw.name, role: raw.role, story: raw.story, places: raw.places ?? [] };
}

// ---------- 신화 여행: 부르는 함수 ----------

export type PublicMythPage = { stories: MythStory[]; total: number; nextCursor: string | null; kindCounts: Record<string, number> };
export type MythData = PublicMythPage & { packages: MythPackage[]; gods: MythGod[] };

/** 신화 화면에 필요한 세 가지를 한꺼번에(동시에) 받아 옵니다. 하나라도 실패하면 오류. */
export async function fetchMythData(signal?: AbortSignal): Promise<MythData> {
  const [stories, packages, gods] = await Promise.all([
    fetchMythStoryPage({ limit: 9, includeKindCounts: true }, null, signal),
    getJson<ApiMythPackage[]>("/myth/packages", signal),
    getJson<ApiMythGod[]>("/myth/gods", signal),
  ]);
  return {
    ...stories,
    packages: packages.map(toMythPackage),
    gods: gods.map(toMythGod),
  };
}

/** 탐색 화면용: 신화·전설 이야기만 받아 옵니다. */
export async function fetchMythStories(signal?: AbortSignal): Promise<MythStory[]> {
  const body = await getJson<{ items: ApiMythStory[] }>("/myth/stories", signal);
  return body.items.map(toMythStory);
}

export async function fetchMythStoryPage(
  filters: { q?: string; area?: string | null; kind?: MythKind; limit: number; includeKindCounts?: boolean },
  cursor: string | null,
  signal?: AbortSignal,
): Promise<PublicMythPage> {
  const { q, area, kind, limit } = filters;
  const params = new URLSearchParams({ limit: String(limit) });
  if (q) params.set("q", Array.from(q).slice(0, 50).join(""));
  if (area) params.set("area", area);
  if (kind) params.set("kind", kind);
  if (cursor) params.set("cursor", cursor);
  if (filters.includeKindCounts) params.set("include_kind_counts", "true");
  const body = await getJson<{ items: ApiMythStory[]; total: number; next_cursor: string | null; kind_counts?: Record<string, number> }>(`/myth/stories?${params}`, signal);
  const stories = body.items.map(toMythStory);
  const kindCounts = body.kind_counts ?? Object.fromEntries(MYTH_KINDS.map((value) => [value, stories.filter((story) => story.kind === value).length]));
  return { stories, total: body.total, nextCursor: body.next_cursor ?? null, kindCounts };
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : "서버 응답을 불러오지 못했어요.";
}

export function sendChat(messages: ChatMessage[], token: string, key = ""): Promise<ChatReply> {
  return getJson("/agent/chat", undefined, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...(key ? { "X-Gemini-Key": key } : {}),
    },
    body: JSON.stringify({ messages }),
  });
}

export function getChatPackage(id: string, signal?: AbortSignal): Promise<ChatPackage> {
  return getJson(`/agent/chat/packages/${encodeURIComponent(id)}`, signal);
}
