import copy

import pytest

import auth
from config import settings
from myth_ai_schemas import ModelMythPlan
from repo import MythStoryAlreadyExists
from schemas import User
from services import myth_ai


PATH = "/admin/myth-ai"
ADMIN = {"Authorization": "Bearer editor"}
INSTRUCTION = {"instruction": "제주 가상 설화 한 편을 추가하고 설문대할망 요약을 쉽게 고쳐 줘."}


def model_plan():
    return ModelMythPlan.model_validate({
        "summary": "새 설화 한 편을 추가하고 요약을 수정합니다.",
        "order": "unchanged",
        "actions": [
            {"action": "add", "id": "ai-test", "fields": {
                "title": "검증용 이야기", "kind": "전설", "hero": "가상의 인물",
                "story": "테스트 본문입니다.", "summary": "검증용 요약입니다.",
            }},
            {"action": "update", "id": "seolmundae", "fields": {"summary": "쉽게 설명한 이야기입니다."}},
        ],
    })


@pytest.fixture
def ai_admin(monkeypatch, repo):
    monkeypatch.setattr(settings, "myth_admin_user_ids", {"editor", "other-admin"})
    monkeypatch.setattr(settings, "gemini_api_key", "mock-value")
    monkeypatch.setattr(settings, "supabase_service_role_key", "mock-signing-value")
    monkeypatch.setattr(auth, "verify_token", lambda token: User(id=token))
    monkeypatch.setattr(myth_ai, "ask_gemini", lambda *_args: model_plan())

    def apply(changes):
        next_rows = copy.deepcopy(repo.myth_stories)
        for change in changes:
            if next_rows.get(change["id"]) != change["before"]:
                raise MythStoryAlreadyExists
            next_rows[change["id"]] = (change["before"] or {}) | change["after"]
        repo.myth_stories = next_rows
        return len(changes)

    monkeypatch.setattr(repo, "apply_myth_story_changes", apply, raising=False)


def test_preview_requires_admin_and_does_not_write(client, repo, ai_admin):
    assert client.post(PATH + "/preview", json=INSTRUCTION).status_code == 401
    assert client.post(PATH + "/preview", json=INSTRUCTION, headers={"Authorization": "Bearer viewer"}).status_code == 403
    before = copy.deepcopy(repo.myth_stories)
    preview = client.post(PATH + "/preview", json=INSTRUCTION, headers=ADMIN).json()
    assert repo.myth_stories == before
    assert next(change for change in preview["changes"] if change["id"] == "ai-test")["after"]["hidden"] is True
    request = {key: preview[key] for key in ("changes", "ticket")}
    assert client.post(PATH + "/apply", json=request).status_code == 401
    assert client.post(PATH + "/apply", json=request, headers=ADMIN).json() == {"applied": 2}
    assert repo.myth_stories["seolmundae"]["summary"] == "쉽게 설명한 이야기입니다."
    assert client.get("/myth/stories/ai-test").status_code == 404
    assert client.post(PATH + "/apply", json=request, headers=ADMIN).status_code == 409


def test_apply_rejects_tampering_wrong_user_and_stale_rows(client, repo, ai_admin):
    preview = client.post(PATH + "/preview", json=INSTRUCTION, headers=ADMIN).json()
    request = {key: preview[key] for key in ("changes", "ticket")}
    altered = copy.deepcopy(request)
    next(change for change in altered["changes"] if change["id"] == "ai-test")["after"]["hidden"] = False
    assert client.post(PATH + "/apply", json=altered, headers=ADMIN).status_code == 409
    assert client.post(PATH + "/apply", json=request, headers={"Authorization": "Bearer other-admin"}).status_code == 409
    repo.update_myth_story("seolmundae", {"summary": "수동 편집"})
    assert client.post(PATH + "/apply", json=request, headers=ADMIN).status_code == 409
    assert "ai-test" not in repo.myth_stories
    assert repo.myth_stories["seolmundae"]["summary"] == "수동 편집"


def test_merge_and_sort_preserve_sources_and_keep_other_versions(repo):
    source = repo.myth_stories["seolmundae"]
    repo.myth_stories["duplicate"] = {
        **source, "id": "duplicate", "keywords": ["새 키워드"],
        "sources": [{"title": "책", "url": None}],
    }
    plan = ModelMythPlan.model_validate({
        "summary": "중복 정리", "order": "kind_title",
        "actions": [{"action": "merge", "id": "duplicate", "keep_id": "seolmundae"}],
    })
    changes = {change.id: change for change in myth_ai.build_changes(plan, list(repo.myth_stories.values()))}
    assert changes["duplicate"].after == {"hidden": True}
    assert changes["duplicate"].keep_id == "seolmundae"
    assert "새 키워드" in changes["seolmundae"].after["keywords"]
    assert {"title": "책", "url": None} in changes["seolmundae"].after["sources"]
    assert "story" not in changes["seolmundae"].after
    assert changes["samseong"].after["sort_order"] < changes["seolmundae"].after["sort_order"]


def test_missing_api_key_is_reported(client, ai_admin, monkeypatch):
    monkeypatch.setattr(settings, "gemini_api_key", "")
    response = client.post(PATH + "/preview", json=INSTRUCTION, headers=ADMIN)
    assert response.status_code == 503
    assert "Gemini API 키" in response.json()["detail"]


def test_expired_preview_cannot_apply(client, ai_admin, monkeypatch):
    monkeypatch.setattr(myth_ai.time, "time", lambda: 1000)
    preview = client.post(PATH + "/preview", json=INSTRUCTION, headers=ADMIN).json()
    monkeypatch.setattr(myth_ai.time, "time", lambda: 1000 + myth_ai.TICKET_SECONDS)
    request = {key: preview[key] for key in ("changes", "ticket")}
    assert client.post(PATH + "/apply", json=request, headers=ADMIN).status_code == 409


def test_invalid_model_target_does_not_create_preview(client, ai_admin, monkeypatch):
    plan = model_plan()
    plan.actions[1].id = "unknown"
    monkeypatch.setattr(myth_ai, "ask_gemini", lambda *_args: plan)
    assert client.post(PATH + "/preview", json=INSTRUCTION, headers=ADMIN).status_code == 502
