"""신화 여행 주소. docs/api.md 의 "신화 여행" 약속을 지키는지 확인합니다."""

import pytest

import auth
from config import settings
from schemas import User
from services.myth import search_stories
from tests.fakes import MYTH_STORIES

STORY_FIELDS = {
    "id", "title", "kind", "hero", "place", "region", "summary", "story", "keywords", "public_title",
    "image_url", "image_alt", "image_credit", "image_license", "image_source_url",
    "area", "sources", "caution",
}


def test_stories_in_screen_order(client):
    body = client.get("/myth/stories").json()
    assert body["total"] == 4
    assert [s["id"] for s in body["items"]] == ["seolmundae", "samseong", "yeongdeung", "chogong"]
    # 정렬용 sort_order 는 응답에 나오지 않습니다
    assert set(body["items"][0]) == STORY_FIELDS


def test_stories_filter_by_kind(client):
    body = client.get("/myth/stories", params={"kind": "본풀이"}).json()
    assert [s["id"] for s in body["items"]] == ["samseong", "chogong"]
    assert body["total"] == 2


def test_public_cursor_pages_with_search_and_no_hidden_stories(client, repo):
    repo.update_myth_story("seolmundae", {"keywords": ["공통 검색"], "sort_order": 1})
    repo.update_myth_story("samseong", {"keywords": ["공통 검색"], "sort_order": 1})
    repo.update_myth_story("yeongdeung", {"keywords": ["공통 검색"], "hidden": True})
    params = {"q": "공통검색", "limit": 1}
    first = client.get("/myth/stories", params=params).json()
    assert first["total"] == 2
    assert [story["id"] for story in first["items"]] == ["samseong"]
    second = client.get("/myth/stories", params={**params, "cursor": first["next_cursor"]}).json()
    assert [story["id"] for story in second["items"]] == ["seolmundae"]
    assert second["total"] == 2 and second["next_cursor"] is None
    island = client.get("/myth/stories", params={"area": "섬 전체", "limit": 2}).json()
    assert [story["id"] for story in island["items"]] == ["chogong"]
    assert client.get("/myth/stories", params={"cursor": "bad"}).status_code == 422


def test_stories_bad_kind_is_rejected(client):
    assert client.get("/myth/stories", params={"kind": "동화"}).status_code == 422


def test_stories_search_and_kind_together(client):
    body = client.get("/myth/stories", params={"kind": "전설", "q": "할망"}).json()
    assert [s["id"] for s in body["items"]] == ["seolmundae"]
    assert client.get("/myth/stories", params={"q": "없는이야기"}).json() == {"items": [], "total": 0}


def test_search_ignores_spaces_and_looks_at_keywords():
    assert [s["id"] for s in search_stories(MYTH_STORIES, "설문대 할망")] == ["seolmundae"]
    assert [s["id"] for s in search_stories(MYTH_STORIES, "무조신")] == ["chogong"]      # 낱말
    assert [s["id"] for s in search_stories(MYTH_STORIES, "칠머리당")] == ["yeongdeung"]  # 장소
    # 장소가 없는(None) 이야기가 있어도 죽지 않습니다
    assert len(search_stories(MYTH_STORIES, "  ")) == 4


def test_stories_filter_by_area(client):
    body = client.get("/myth/stories", params={"area": "제주시"}).json()
    assert [s["id"] for s in body["items"]] == ["samseong", "yeongdeung"]
    # 권역과 종류를 함께
    both = client.get("/myth/stories", params={"area": "제주시", "kind": "본풀이"}).json()
    assert [s["id"] for s in both["items"]] == ["samseong"]


def test_stories_bad_area_is_rejected(client):
    assert client.get("/myth/stories", params={"area": "부산"}).status_code == 422


def test_story_sources_and_caution(client):
    story = client.get("/myth/stories/yeongdeung").json()
    assert story["area"] == "제주시"
    assert story["caution"] == "살아 있는 신앙의 당이에요"
    assert story["sources"][0] == {"title": "지역N문화 문화지도(제주)", "url": "https://www.nculture.org/map/cultureMap.do"}
    # 장소가 없는 이야기는 권역도 없습니다(화면에서 "섬 전체")
    assert client.get("/myth/stories/chogong").json()["area"] is None


def test_story_detail_and_404(client):
    assert client.get("/myth/stories/seolmundae").json()["hero"] == "설문대할망"
    missing = client.get("/myth/stories/nothing")
    assert missing.status_code == 404
    assert "detail" in missing.json()


def test_packages_with_days(client):
    packages = client.get("/myth/packages").json()
    assert [p["id"] for p in packages] == ["seolmundae", "samseong"]
    assert packages[0]["days"][0]["stops"][0]["place"] == "제주돌문화공원"
    assert "sort_order" not in packages[0]


def test_gods(client):
    gods = client.get("/myth/gods").json()
    assert [g["name"] for g in gods] == ["설문대할망", "영등할망"]
    assert gods[0]["places"] == ["제주돌문화공원"]


ADMIN_PATH = "/admin/myth/stories"
ADMIN_HEADERS = {"Authorization": "Bearer test-admin"}
NEW_STORY = {
    "id": "test-legend",
    "title": "바닷길 설화",
    "hero": "용왕",
    "kind": "전설",
    "area": "동부",
    "sort_order": 0,
    "summary": "제주 바닷길에 얽힌 설화",
    "story": "숨겨진 진주를 찾아 바다로 갔습니다.",
    "sources": [{"title": "구술 자료", "url": None}],
}


@pytest.fixture
def myth_admin(monkeypatch):
    admin_id = "b10448da-7b5f-4e26-8f10-283091fc6811"
    monkeypatch.setattr(settings, "myth_admin_user_ids", {admin_id})
    monkeypatch.setattr(auth, "verify_token", lambda token: User(id=admin_id if token == "test-admin" else "reader"))


@pytest.mark.parametrize(("method", "suffix", "body"), [
    ("GET", "", None),
    ("POST", "", NEW_STORY),
    ("PUT", "/test-legend", {key: value for key, value in NEW_STORY.items() if key != "id"}),
    ("PATCH", "/test-legend/visibility", {"hidden": True}),
])
def test_myth_admin_requires_permission(client, myth_admin, method, suffix, body):
    assert client.request(method, ADMIN_PATH + suffix, json=body).status_code == 401
    denied = client.request(method, ADMIN_PATH + suffix, json=body, headers={"Authorization": "Bearer reader"})
    assert denied.status_code == 403


def test_myth_admin_story_lifecycle(client, myth_admin):
    path = f"{ADMIN_PATH}/test-legend"
    public_path = "/myth/stories/test-legend"
    created = client.post(ADMIN_PATH, json=NEW_STORY, headers=ADMIN_HEADERS)
    assert created.status_code == 201
    assert created.json()["hidden"] is False
    assert client.post(ADMIN_PATH, json=NEW_STORY, headers=ADMIN_HEADERS).status_code == 409
    assert client.get(public_path).json()["sources"] == NEW_STORY["sources"]
    matches = client.get(ADMIN_PATH, params={"q": "숨겨진진주", "kind": "전설", "area": "동부"}, headers=ADMIN_HEADERS)
    assert [story["id"] for story in matches.json()["items"]] == ["test-legend"]

    assert client.patch(path + "/visibility", json={"hidden": True}, headers=ADMIN_HEADERS).json()["hidden"] is True
    assert client.get(public_path).status_code == 404
    assert client.get("/myth/stories", params={"q": "바닷길"}).json()["items"] == []
    hidden = client.get(ADMIN_PATH, params={"visibility": "hidden"}, headers=ADMIN_HEADERS).json()
    assert [story["id"] for story in hidden["items"]] == ["test-legend"]

    edit = {key: value for key, value in NEW_STORY.items() if key != "id"}
    saved = client.put(path, json={**edit, "title": "고친 바닷길 설화"}, headers=ADMIN_HEADERS).json()
    assert saved["title"] == "고친 바닷길 설화" and saved["hidden"] is True
    assert client.patch(path + "/visibility", json={"hidden": False}, headers=ADMIN_HEADERS).json()["hidden"] is False
    assert client.get(public_path).json()["title"] == "고친 바닷길 설화"
    assert client.put(ADMIN_PATH + "/missing", json=edit, headers=ADMIN_HEADERS).status_code == 404


@pytest.mark.parametrize("change", [
    {"id": "Invalid ID"},
    {"title": "   "},
    {"kind": "동화"},
    {"area": "부산"},
    {"image_source_url": "javascript:alert(1)"},
    {"sources": [{"title": "출처", "url": "data:text/html,example"}]},
    {"hidden": True},
])
def test_myth_admin_validates_writes(client, myth_admin, change):
    response = client.post(ADMIN_PATH, json={**NEW_STORY, **change}, headers=ADMIN_HEADERS)
    assert response.status_code == 422


@pytest.mark.parametrize("query", ["", "바다물결"])
def test_myth_admin_cursor_pages_order_ties_and_filters(client, repo, myth_admin, query):
    for story_id, order, body, hidden in [
        ("aa-tie", 8, "바다 물결", False),
        ("bb-other", 8, "하늘", False),
        ("cc-tie", 8, "바다 물결", False),
        ("dd-hidden", 8, "바다 물결", True),
        ("ee-last", 9, "바다 물결", False),
    ]:
        created = client.post(ADMIN_PATH, json={
            **NEW_STORY, "id": story_id, "sort_order": order, "story": body,
        }, headers=ADMIN_HEADERS)
        assert created.status_code == 201
        repo.update_myth_story(story_id, {"hidden": hidden})

    params = {"q": query, "kind": "전설", "area": "동부", "visibility": "visible", "limit": 2}
    first = client.get(ADMIN_PATH, params=params, headers=ADMIN_HEADERS).json()
    expected = ["aa-tie", "cc-tie", "ee-last"] if query else [
        "seolmundae", "aa-tie", "bb-other", "cc-tie", "ee-last",
    ]
    ids = []
    page = first
    while True:
        assert page["total"] == len(expected)
        ids.extend(story["id"] for story in page["items"])
        if page["next_cursor"] is None:
            break
        page = client.get(ADMIN_PATH, params={**params, "cursor": page["next_cursor"]}, headers=ADMIN_HEADERS).json()
    assert ids == expected


@pytest.mark.parametrize("params", [{"cursor": "bad"}, {"limit": 0}, {"limit": 51}])
def test_myth_admin_rejects_invalid_page(client, myth_admin, params):
    assert client.get(ADMIN_PATH, params=params, headers=ADMIN_HEADERS).status_code == 422


def test_myth_admin_search_finds_matches_across_database_batches(client, repo, myth_admin):
    for index in range(205):
        repo.create_myth_story({
            **NEW_STORY,
            "id": f"batch-{index:03}",
            "story": "진주 파도" if index in (0, 204) else "하늘",
        })
    params = {"q": "진주파도", "limit": 1, "visibility": "visible"}
    first = client.get(ADMIN_PATH, params=params, headers=ADMIN_HEADERS).json()
    assert first["total"] == 2
    assert [story["id"] for story in first["items"]] == ["batch-000"]
    repo.update_myth_story("batch-000", {"hidden": True})
    second = client.get(ADMIN_PATH, params={
        **params, "cursor": first["next_cursor"],
    }, headers=ADMIN_HEADERS).json()
    assert [story["id"] for story in second["items"]] == ["batch-204"]
    assert second["total"] == 1 and second["next_cursor"] is None
