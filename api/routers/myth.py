"""내 주제(제주 신화 여행) 주소: 이야기 목록·상세, 패키지, 신. 누구나 볼 수 있습니다."""

from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Query

from repo import get_repo
from schemas import MythGod, MythPackage, MythStory, MythStoryList
from services import myth

router = APIRouter(prefix="/myth", tags=["신화 여행"])

# 정해진 종류 말고 다른 글자가 오면 FastAPI 가 422 로 돌려보냅니다. (constants.MYTH_KINDS 와 같은 값)
Kind = Literal["본풀이", "전설", "민속신앙"]
# 권역도 같은 방식 (constants.MYTH_AREAS 와 같은 값)
Area = Literal["제주시", "동부", "서부", "서귀포", "한라산"]


@router.get("/stories", response_model=MythStoryList)
def list_stories(
    kind: Kind | None = None,
    area: Area | None = None,
    q: str = Query(default="", max_length=50),
    repo=Depends(get_repo),
):
    items = myth.list_stories(repo, kind=kind, area=area, q=q)
    return {"items": items, "total": len(items)}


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
