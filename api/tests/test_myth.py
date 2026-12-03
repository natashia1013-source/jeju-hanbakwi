"""기존 신화 여행 화면이 쓰는 `/myth` 계약을 확인합니다."""

from services.myth import search_stories
from tests.fakes import MYTH_STORIES


def test_stories_order_filter_and_search(client):
    body = client.get("/myth/stories").json()
    assert body["total"] == 4
    assert [row["id"] for row in body["items"]] == ["seolmundae", "samseong", "yeongdeung", "chogong"]
    assert [row["id"] for row in client.get("/myth/stories", params={"kind": "본풀이"}).json()["items"]] == ["samseong", "chogong"]
    assert [row["id"] for row in client.get("/myth/stories", params={"area": "제주시"}).json()["items"]] == ["samseong", "yeongdeung"]
    assert [row["id"] for row in search_stories(MYTH_STORIES, "설문대 할망")] == ["seolmundae"]
    assert [row["id"] for row in search_stories(MYTH_STORIES, "무조신")] == ["chogong"]


def test_bad_filters_are_rejected(client):
    assert client.get("/myth/stories", params={"kind": "동화"}).status_code == 422
    assert client.get("/myth/stories", params={"area": "부산"}).status_code == 422


def test_story_detail_and_404(client):
    story = client.get("/myth/stories/yeongdeung").json()
    assert story["hero"] == "영등할망"
    assert story["sources"][0]["title"] == "지역N문화 문화지도(제주)"
    assert client.get("/myth/stories/nothing").status_code == 404


def test_packages_and_gods(client):
    packages = client.get("/myth/packages").json()
    assert [row["id"] for row in packages] == ["seolmundae", "samseong"]
    assert packages[0]["days"][0]["stops"][0]["place"] == "제주돌문화공원"
    gods = client.get("/myth/gods").json()
    assert [row["name"] for row in gods] == ["설문대할망", "영등할망"]
