from fastapi import APIRouter, Depends, Query

from auth import get_myth_admin
from repo import get_repo
from schemas import (
    AdminMythStory,
    AdminMythStoryList,
    MythArea,
    MythKind,
    MythStoryCreate,
    MythStoryEdit,
    MythStoryVisibility,
    MythVisibility,
)
from services import myth

router = APIRouter(prefix="/admin/myth/stories", tags=["설화 관리자"], dependencies=[Depends(get_myth_admin)])


@router.get("", response_model=AdminMythStoryList)
def list_stories(
    kind: MythKind | None = None,
    area: MythArea | None = None,
    q: str = Query(default="", max_length=50),
    visibility: MythVisibility = "all",
    cursor: str | None = Query(default=None, min_length=1, max_length=1024),
    limit: int = Query(default=20, ge=1, le=50),
    repo=Depends(get_repo),
):
    return myth.list_admin_stories(repo, kind, area, q, visibility, cursor, limit)


@router.post("", response_model=AdminMythStory, status_code=201)
def create_story(body: MythStoryCreate, repo=Depends(get_repo)):
    return myth.create_story(repo, body)


@router.put("/{story_id}", response_model=AdminMythStory)
def update_story(story_id: str, body: MythStoryEdit, repo=Depends(get_repo)):
    return myth.update_story(repo, story_id, body.model_dump())


@router.patch("/{story_id}/visibility", response_model=AdminMythStory)
def set_visibility(story_id: str, body: MythStoryVisibility, repo=Depends(get_repo)):
    return myth.update_story(repo, story_id, body.model_dump())
