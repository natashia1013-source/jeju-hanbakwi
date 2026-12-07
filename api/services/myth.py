"""신화 이야기 찾기. (내 주제: 제주 신화 여행)

검색은 DB 질의 대신 여기서 합니다.
  - 띄어쓰기를 무시하고("설문대 할망" = "설문대할망") 낱말(keywords) 배열까지 봐야 해서 DB 질의로는 복잡해집니다.
  - 이야기가 20건 남짓이라 모두 받아 와서 걸러도 충분히 빠릅니다.
웹의 searchStories(web/src/lib/myth-stories.ts)와 같은 규칙입니다. 한쪽을 고치면 다른 쪽도 맞춥니다.
"""

from fastapi import HTTPException

from repo import MythStoryAlreadyExists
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


def list_admin_stories(repo, kind, area, q, visibility):
    stories = repo.list_myth_stories(kind=kind, area=area, visibility=visibility)
    return search_stories(stories, q, extra_fields=("id", "summary", "story"))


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
