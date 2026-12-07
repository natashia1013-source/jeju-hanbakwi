"use client";

import { useState, type FormEvent } from "react";
import { MythStoryForm } from "@/components/admin/MythStoryForm";
import { MythAiPanel } from "@/components/admin/MythAiPanel";
import { useAdminMythStories } from "@/hooks/useAdminMythStories";
import { useAuth } from "@/hooks/useAuth";
import type { AdminMythStory, MythAdminFilters } from "@/lib/api";
import { MYTH_ADMIN } from "@/lib/brand";
import { MYTH_AREAS, MYTH_KINDS } from "@/lib/myth-stories";

const field = "rounded-card border border-line bg-white px-3 py-2 text-ink";
const button = "rounded-pill bg-primary px-4 py-2 font-bold text-white disabled:opacity-50";

function StoryManager({ token }: { token: string }) {
  const admin = useAdminMythStories(token);
  const [editor, setEditor] = useState<AdminMythStory | "new" | null>(null);
  const [confirm, setConfirm] = useState<AdminMythStory | null>(null);
  const { result, pending } = admin;

  function search(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    admin.search({
      q: String(data.get("q") ?? "").trim(),
      kind: data.get("kind") as MythAdminFilters["kind"],
      area: data.get("area") as MythAdminFilters["area"],
      visibility: data.get("visibility") as MythAdminFilters["visibility"],
    });
  }

  if (result.status === "error") {
    return <div className="space-y-3">
      <p role="alert">{result.message}</p>
      <button type="button" className={button} onClick={admin.reload}>다시 불러오기</button>
    </div>;
  }

  return (
    <div className="space-y-5">
      <MythAiPanel token={token} onApplied={admin.reload} disabled={pending || !!editor || !!confirm} />
      <form onSubmit={search}>
        <fieldset disabled={pending || editor !== null || confirm !== null} className="flex flex-wrap items-end gap-3">
          <label className="grid min-w-0 grow gap-1">검색어
            <input name="q" maxLength={50} className={field} placeholder="제목, 인물, 장소, 키워드, 본문" />
          </label>
          <label className="grid gap-1">종류
            <select name="kind" className={field}>
              <option value="">전체</option>
              {MYTH_KINDS.map((kind) => <option key={kind}>{kind}</option>)}
            </select>
          </label>
          <label className="grid gap-1">권역
            <select name="area" className={field}>
              <option value="">전체</option>
              {MYTH_AREAS.map((area) => <option key={area}>{area}</option>)}
            </select>
          </label>
          <label className="grid gap-1">공개 상태
            <select name="visibility" className={field}>
              <option value="all">전체</option><option value="visible">공개</option><option value="hidden">숨김</option>
            </select>
          </label>
          <button type="submit" className={button}>검색</button>
        </fieldset>
      </form>
      {admin.notice && <p role="status">{admin.notice}</p>}
      {admin.error && <p role="alert">{admin.error}</p>}
      {result.status === "loading" ? <p role="status">설화를 불러오는 중이에요…</p> : (
        <>
          <div className="flex items-center justify-between gap-3">
            <p role="status">검색 결과 {result.total}편</p>
            <button type="button" className={button} disabled={pending || !!editor || !!confirm} onClick={() => setEditor("new")}>새 설화 등록</button>
          </div>
          {editor && <MythStoryForm story={editor === "new" ? undefined : editor} pending={pending} onCancel={() => setEditor(null)} onSave={admin.save} />}
          {confirm && (
            <div className="space-y-3 rounded-card border border-line p-4">
              <p>‘{confirm.title}’ 설화를 {confirm.hidden ? "다시 공개할까요?" : "공개 목록에서 숨길까요?"}</p>
              <div className="flex gap-3">
                <button type="button" className={button} disabled={pending} onClick={async () => {
                  if (await admin.toggleHidden(confirm)) setConfirm(null);
                }}>{confirm.hidden ? "다시 공개" : "숨기기 확인"}</button>
                <button type="button" className="underline" disabled={pending} onClick={() => setConfirm(null)}>취소</button>
              </div>
            </div>
          )}
          {result.items.length === 0 ? <p>조건에 맞는 설화가 없어요.</p> : (
            <ul className="divide-y divide-line rounded-card border border-line bg-white">
              {result.items.map((story) => (
                <li key={story.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-bold">{story.title}</p>
                    <p className="text-sm text-muted">{story.kind} · {story.area ?? "섬 전체"} · {story.hidden ? "숨김" : "공개"} · {story.id}</p>
                  </div>
                  <div className="flex gap-3 text-sm">
                    <button type="button" className="underline disabled:opacity-50" disabled={pending || !!editor || !!confirm} onClick={() => setEditor(story)}>편집</button>
                    <button type="button" className="underline disabled:opacity-50" disabled={pending || !!editor || !!confirm} onClick={() => setConfirm(story)}>
                      {story.hidden ? "복원" : "숨기기"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {(admin.page > 1 || result.next_cursor) && (
            <nav aria-label="설화 페이지" className="flex items-center justify-center gap-4">
              <button type="button" className={button} disabled={admin.page === 1 || pending || !!editor || !!confirm} onClick={admin.previousPage}>이전</button>
              <span>{admin.page}페이지</span>
              <button type="button" className={button} disabled={!result.next_cursor || pending || !!editor || !!confirm} onClick={admin.nextPage}>다음</button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default function MythAdminPage() {
  const { loading, token, configured, userId, signInWithGoogle } = useAuth();
  const [loginFailed, setLoginFailed] = useState(false);

  return (
    <section className="mx-auto max-w-5xl space-y-5 px-4 py-8">
      <h1 className="text-3xl font-extrabold">{MYTH_ADMIN.title}</h1>
      {loading ? <p role="status">로그인 상태를 확인하고 있어요…</p> : token ? (
        <StoryManager key={userId} token={token} />
      ) : (
        <div className="space-y-3">
          <p>{configured ? "설화 관리자 계정으로 로그인해 주세요." : "구글 로그인 설정을 확인해 주세요."}</p>
          {loginFailed && <p role="alert">구글 로그인을 시작하지 못했어요.</p>}
          {configured && <button type="button" className={button} onClick={() => {
            setLoginFailed(false);
            void signInWithGoogle(MYTH_ADMIN.href).catch(() => setLoginFailed(true));
          }}>구글로 로그인</button>}
        </div>
      )}
    </section>
  );
}
