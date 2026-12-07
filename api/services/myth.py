"""신화 이야기 찾기. (내 주제: 제주 신화 여행)

검색은 DB 질의 대신 여기서 합니다.
  - 띄어쓰기를 무시하고("설문대 할망" = "설문대할망") 낱말(keywords) 배열까지 봐야 해서 DB 질의로는 복잡해집니다.
  - 이야기가 20건 남짓이라 모두 받아 와서 걸러도 충분히 빠릅니다.
웹의 searchStories(web/src/lib/myth-stories.ts)와 같은 규칙입니다. 한쪽을 고치면 다른 쪽도 맞춥니다.
"""

import json
from base64 import urlsafe_b64decode, urlsafe_b64encode
from binascii import Error

from fastapi import HTTPException

from repo import MythStoryAlreadyExists
from constants import MYTH_KINDS
from schemas import MythStoryCreate


def _squash(text: str) -> str:
    """띄어쓰기를 모두 빼고 소문자로. 비교할 때만 씁니다."""
    return "".join(text.split()).lower()


def search_stories(stories: list[dict], query: str, *, extra_fields: tuple[str, ...] = ()) -> list[dict]:
    """제목·주인공·장소·낱말에 검색어가 들어 있는 이야기만 남깁니다. 검색어가 비면 그대로 돌려줍니다."""
    q = _squash(query)
    if not q:
        return stories
    return [
        s
        for s in stories
        if any(
            q in _squash(t)
            for t in [s["title"], s["hero"], s.get("place") or "", *s.get("keywords", []),
                      *(s.get(field) or "" for field in extra_fields)]
        )
    ]


def list_stories(repo, kind: str | None = None, area: str | None = None, q: str = "") -> list[dict]:
    """종류·권역으로 거른 뒤(DB) 검색어로 한 번 더 거릅니다(여기)."""
    return search_stories(repo.list_myth_stories(kind=kind, area=area), q)


def _story_key(story: dict) -> tuple[int, str]:
    return story["sort_order"], story["id"]


def _decode_story_cursor(cursor: str | None) -> tuple[int, str] | None:
    if cursor is None:
        return None
    try:
        order, story_id = json.loads(urlsafe_b64decode(cursor + "=" * (-len(cursor) % 4)))
        if (
            type(order) is int and -2147483648 <= order <= 2147483647
            and isinstance(story_id, str) and story_id and all(char.isprintable() for char in story_id)
            and _encode_story_cursor((order, story_id)) == cursor
        ):
            return order, story_id
    except (ValueError, TypeError, Error):
        pass
    raise HTTPException(422, "설화 페이지 커서가 올바르지 않습니다.")


def _encode_story_cursor(key: tuple[int, str]) -> str:
    return urlsafe_b64encode(json.dumps(key, ensure_ascii=False).encode()).decode().rstrip("=")


def _search_batches(repo, kind, area, q, visibility, extra_fields, after=None):
    while batch := repo.list_myth_story_batch(kind, area, visibility, after, 200):
        yield from search_stories(batch, q, extra_fields=extra_fields)
        after = _story_key(batch[-1])


def list_admin_stories(repo, kind, area, q, visibility, cursor, limit):
    return page_stories(repo, kind, area, q, visibility, cursor, limit, extra_fields=("id", "summary", "story"))


def page_stories(repo, kind, area, q, visibility, cursor, limit, *, extra_fields=(), include_kind_counts=False):
    after = _decode_story_cursor(cursor)
    if _squash(q):
        # 띄어쓰기 무시 검색과 전체 건수를 유지하면서 DB 결과는 묶음으로 읽습니다.
        items = []
        total = 0
        for story in _search_batches(repo, kind, area, q, visibility, extra_fields):
            total += 1
            if after is None and len(items) <= limit:
                items.append(story)
        if after is not None:
            for story in _search_batches(repo, kind, area, q, visibility, extra_fields, after):
                items.append(story)
                if len(items) > limit:
                    break
    else:
        items = repo.list_myth_story_batch(kind, area, visibility, after, limit + 1)
        total = repo.count_myth_stories(kind, area, visibility)
    return {
        "items": items[:limit],
        "total": total,
        "next_cursor": _encode_story_cursor(_story_key(items[limit - 1])) if len(items) > limit else None,
        **({"kind_counts": {k: repo.count_myth_stories(k, None, visibility) for k in MYTH_KINDS}} if include_kind_counts else {}),
    }


def create_story(repo, body: MythStoryCreate):
    try:
        return repo.create_myth_story(body.model_dump())
    except MythStoryAlreadyExists as error:
        raise HTTPException(409, "이미 사용 중인 설화 식별자입니다.") from error


def update_story(repo, story_id: str, values: dict):
    story = repo.update_myth_story(story_id, values)
    if story is None:
        raise HTTPException(404, "이야기를 찾을 수 없습니다.")
    return story
