from fastapi import APIRouter, Depends, Query

from auth import get_myth_admin
from myth_ai_schemas import MythAiApply, MythAiInstruction, MythAiPreview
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
    User,
)
from services import myth, myth_ai

router = APIRouter(prefix="/admin/myth/stories", tags=["설화 관리자"], dependencies=[Depends(get_myth_admin)])
ai_router = APIRouter(prefix="/admin/myth-ai", tags=["설화 관리자"])


@ai_router.post("/preview", response_model=MythAiPreview)
def preview_ai(body: MythAiInstruction, admin: User = Depends(get_myth_admin), repo=Depends(get_repo)):
    return myth_ai.preview(repo, admin.id, body.instruction, myth_ai.ask_gemini)


@ai_router.post("/apply", response_model=dict[str, int])
def apply_ai(body: MythAiApply, admin: User = Depends(get_myth_admin), repo=Depends(get_repo)):
    return myth_ai.apply(repo, admin.id, body)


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
