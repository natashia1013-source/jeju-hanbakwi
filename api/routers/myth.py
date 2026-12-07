"""내 주제(제주 신화 여행) 주소: 이야기 목록·상세, 패키지, 신. 누구나 볼 수 있습니다."""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query

from repo import get_repo
from schemas import MythArea, MythGod, MythKind, MythPackage, MythStory, MythStoryList, MythStoryPage
from services import myth

router = APIRouter(prefix="/myth", tags=["신화 여행"])

@router.get("/stories", response_model=MythStoryPage | MythStoryList)
def list_stories(
    kind: MythKind | None = None,
    area: MythArea | Literal["섬 전체"] | None = None,
    q: str = Query(default="", max_length=50),
    cursor: str | None = Query(default=None, min_length=1, max_length=1024),
    limit: int | None = Query(default=None, ge=1, le=50),
    include_kind_counts: bool = False,
    repo=Depends(get_repo),
):
    if limit is not None or cursor is not None or include_kind_counts:
        page = myth.page_stories(repo, kind, area, q, "visible", cursor, limit or 20, include_kind_counts=include_kind_counts)
        return MythStoryPage(**page)
    items = myth.list_stories(repo, kind=kind, area=area, q=q)
    return MythStoryList(items=items, total=len(items))


@router.get("/stories/{story_id}", response_model=MythStory)
def get_story(story_id: str, repo=Depends(get_repo)):
    story = repo.get_myth_story(story_id)
    if story is None:
        raise HTTPException(status_code=404, detail="이야기를 찾을 수 없습니다.")
    return story


@router.get("/packages", response_model=list[MythPackage])
def list_packages(repo=Depends(get_repo)):
    return repo.list_myth_packages()


@router.get("/gods", response_model=list[MythGod])
def list_gods(repo=Depends(get_repo)):
    return repo.list_myth_gods()
