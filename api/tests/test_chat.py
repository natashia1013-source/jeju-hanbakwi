import json

import httpx
import pytest
from fastapi.testclient import TestClient
from google import genai

import auth
from config import settings
from main import app
from repo import get_repo
from routers.chat import get_chat_asker
from schemas import User
from services.chat import ask_gemini, build_reply
from services.chat_catalog import ChatSearch


class ChatRepo:
    status = "ok"

    def __init__(self):
        self.requests = []

    def is_suspended(self, user_id):
        return False

    def reserve_chat_request(self, user_id, personal_key):
        self.requests.append((user_id, personal_key))
        return self.status

    def list_by_titles(self, titles):
        return [{"id": 42, "title": "제주돌문화공원"}] if "제주돌문화공원" in titles else []

    def search_chat_spots(self, keyword):
        return self.list_by_titles([keyword])

    def list_myth_stories(self):
        return [
            {
                "id": "samseonghyeol",
                "title": "땅에서 솟은 세 신인",
                "place": "삼성혈",
                "area": "제주시",
                "hero": "고·양·부 삼신인",
                "kind": "전설",
                "summary": "탐라 개국 삼신인이 솟아난 세 구멍 이야기입니다.",
                "story": "고을나·양을나·부을나가 삼성혈에서 솟아나 탐라의 시조가 되었다고 전해집니다.",
                "keywords": ["삼성혈", "삼신인", "탐라"],
                "sources": [{"title": "제주신화정보", "url": "https://example.com/samseonghyeol"}],
            },
            {
                "id": "samsaseok",
                "title": "도읍을 정한 화살, 삼사석",
                "place": "삼사석",
                "area": "제주시",
                "hero": "삼신인",
                "kind": "전설",
                "summary": "삼신인이 활을 쏘아 살 터를 정한 바위입니다.",
                "story": "삼성혈에서 쏜 화살이 꽂힌 자리를 삼사석이라 부릅니다.",
                "keywords": ["삼사석", "화살"],
                "sources": [],
            },
        ]


@pytest.fixture
def chat_api(monkeypatch):
    repo = ChatRepo()
    monkeypatch.setattr(auth, "verify_token", lambda token: User(id="verified") if token == "test" else None)
    monkeypatch.setattr(settings, "gemini_api_key", "test")
    app.dependency_overrides[get_repo] = lambda: repo
    with TestClient(app, headers={"Authorization": "Bearer test"}) as client:
        yield client, repo
    app.dependency_overrides.clear()


def post(client, **kwargs):
    return client.post("/agent/chat", json={"messages": [{"role": "user", "text": "설문대할망"}]}, **kwargs)


def test_chat_requires_login_and_rejects_unordered_history(chat_api):
    client, repo = chat_api
    assert post(client, headers={"Authorization": "Bearer expired"}).status_code == 401
    assert client.post("/agent/chat", json={"messages": [{"role": "assistant", "text": "답변"}]}).status_code == 422
    assert not repo.requests


@pytest.mark.parametrize(("status", "code"), [("quota", 402), ("rate", 429)])
def test_chat_limits_before_calling_model(chat_api, status, code):
    client, repo = chat_api
    repo.status = status
    assert post(client).status_code == code
    assert repo.requests == [("verified", False)]


def test_chat_hides_invalid_key_and_handles_timeout(chat_api):
    client, repo = chat_api

    def timeout(*args):
        raise httpx.ReadTimeout("비공개 요청 정보")

    app.dependency_overrides[get_chat_asker] = lambda: timeout
    invalid = "invalid!"
    response = post(client, headers={"X-Gemini-Key": invalid})
    assert response.status_code == 422
    assert invalid not in response.text
    assert not repo.requests
    response = post(client)
    assert response.status_code == 504
    assert "비공개 요청 정보" not in response.text


def test_package_uses_catalog_id_and_database_places(chat_api):
    client, _ = chat_api
    package = client.get("/agent/chat/packages/stone-story").json()
    assert package["id"] == "stone-story"
    assert package["url"] == "/guide/packages/stone-story"
    assert package["itinerary"][0]["spots"][0]["url"] == "/spots/42"
    assert package["itinerary"][1]["spots"] == []
    assert client.get("/agent/chat/packages/missing").status_code == 404


def test_reply_filters_invented_and_duplicate_ids():
    search = ChatSearch(ChatRepo())
    assert search.search_myths("설문대할망")[0]["ref"] == "myth:seolmundae"
    assert not search.search_myths("없는 신화")
    samseong = search.search_myths("삼성혈")
    assert any(item["ref"] == "myth:samseonghyeol" for item in samseong)
    samsa = search.search_myths("삼사석")
    assert any(item["ref"] == "myth:samsaseok" for item in samsa)
    both = search.search_myths("삼사석, 삼성혈")
    assert {item["ref"] for item in both} >= {"myth:samseonghyeol", "myth:samsaseok"}
    jeju_spots = search.search_spots("제주시")
    assert any(item["ref"] == "myth:samseonghyeol" for item in jeju_spots)
    myth_itinerary_reply = build_reply(json.dumps({
        "answer": "삼성혈에서 삼사석으로 이어지는 제주시 신화 1일 코스입니다.",
        "cards": ["myth:samseonghyeol", "myth:samsaseok"],
        "itinerary": [["myth:samseonghyeol", "myth:samsaseok"]],
    }), search)
    assert [[card.id for card in day.spots] for day in myth_itinerary_reply.itinerary] == [
        ["samseonghyeol", "samsaseok"]
    ]
    search.search_spots("제주돌문화공원")
    reply = build_reply(json.dumps({
        "answer": "일정을 찾았어요.", "cards": ["spot:999", "myth:seolmundae", "myth:seolmundae"],
        "itinerary": [["spot:42", "spot:999"], ["spot:42", "myth:seolmundae"]],
    }), search)
    assert [card.id for card in reply.cards] == ["seolmundae"]
    assert [[card.id for card in day.spots] for day in reply.itinerary] == [["42"]]
    with pytest.raises(ValueError):
        build_reply('{"answer":" "}', search)


def test_gemini_tool_round_and_followup_history(chat_api, monkeypatch):
    from google.genai import types

    client, _ = chat_api
    captured = []

    def generate(request):
        assert request.url.path.endswith(":generateContent")
        captured.append(json.loads(request.content))
        if len(captured) == 1:
            parts = [{"functionCall": {"name": "search_packages", "args": {}}}]
        elif len(captured) == 2:
            parts = [{"text": "두 학습용 패키지를 찾았어요."}]
        else:
            parts = [{"text": json.dumps({
                "answer": "두 학습용 패키지를 비교했어요.", "cards": ["package:stone-story", "package:village-story"],
            })}]
        return httpx.Response(200, json={"candidates": [{"content": {"role": "model", "parts": parts}}]})

    client_factory = genai.Client
    transport = httpx.MockTransport(generate)
    monkeypatch.setattr(genai, "Client", lambda **kwargs: client_factory(
        **kwargs, http_options=types.HttpOptions(httpx_client=httpx.Client(transport=transport)),
    ))
    app.dependency_overrides[get_chat_asker] = lambda: ask_gemini
    response = client.post("/agent/chat", json={"messages": [
        {"role": "user", "text": "가족 4명이 가요."},
        {"role": "assistant", "text": "며칠 동안 여행하세요?"},
        {"role": "user", "text": "2일이고 패키지를 비교해 줘."},
    ]})
    assert response.status_code == 200, response.text
    contents = captured[0]["contents"]
    assert [msg["role"] for msg in contents] == ["user", "model", "user"]
    assert contents[0]["parts"][0]["text"] == "가족 4명이 가요."
    assert len(captured[1]["contents"][-1]["parts"][0]["functionResponse"]["response"]["result"]) == 2
    assert not captured[2].get("tools")
    assert captured[2]["generationConfig"]["responseMimeType"] == "application/json"
    assert len(response.json()["cards"]) == 2
