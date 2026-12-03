"""제주 설화 카드와 패키지 코스 — GET /legends."""

from services import legend


# ---------- 순수한 계산 ----------
def test_legend_titles_lists_every_legend():
    assert len(legend.legend_titles()) == 64      # 기존 22 + my-jeju 설화 42 도입
    assert "삼성혈" in legend.legend_titles()
    assert "용머리해안" in legend.legend_titles()  # 새로 들여온 설화


def test_packages_resolve_stop_titles_and_rename_segment_keys():
    packages = legend.legend_packages()
    assert [p["id"] for p in packages] == ["P1", "P2", "P3", "P4", "P5", "P6"]
    p2 = next(p for p in packages if p["id"] == "P2")
    # 경유지에 설화 이름이 붙습니다(화면이 바로 보여 줄 수 있게)
    assert p2["stops"][0]["title"] == "혼인지"
    # from/to 는 예약어라 from_ref/to_ref 로 바뀝니다
    assert p2["segments"][0]["from_ref"] == "L02"
    assert p2["segments"][0]["to_ref"] == "L18"
    assert p2["land_total"]["drive_est_min"] > 0


def test_ferry_and_hike_segments_have_mode_not_drive_time():
    packages = {p["id"]: p for p in legend.legend_packages()}
    # P5 는 섬(배), P3 는 등반이라 차로 합계가 없고 구간에 mode 가 붙습니다
    assert packages["P5"]["land_total"]["drive_est_min"] == 0
    assert any(seg.get("mode") == "배" for seg in packages["P5"]["segments"])
    assert any(seg.get("mode") == "등반" for seg in packages["P3"]["segments"])


# ---------- 주소 ----------
def test_legends_endpoint_is_public_and_returns_cards_and_packages(client):
    res = client.get("/legends")
    assert res.status_code == 200          # 로그인 없이 누구나
    body = res.json()
    assert len(body["legends"]) == 64
    assert len(body["packages"]) == 6


def test_imported_legend_has_illustration_and_empty_optional_fields(client):
    # my-jeju 에서 들여온 설화는 삽화가 있고, 관람 포인트·이어지는 곳은 비어 있습니다(가벼운 카드).
    body = client.get("/legends").json()
    by_title = {c["title"]: c for c in body["legends"]}
    yong = by_title["용머리해안"]
    assert yong["image"].startswith("http") and yong["image"].endswith("/photos/legends/yongmeori.jpg")
    assert yong["body"] and yong["oneline"]     # 본문·한 줄 소개는 채워짐
    assert yong["view_points"] == [] and yong["next"] == []


def test_imported_placeless_legend_has_no_coordinates(client):
    # 특정 장소가 없는 이야기(이어도)는 지도 좌표가 없습니다.
    body = client.get("/legends").json()
    by_title = {c["title"]: c for c in body["legends"]}
    ieodo = by_title["이어도"]
    assert ieodo["lat"] is None and ieodo["lng"] is None
    assert ieodo["image"]                        # 그래도 삽화는 있음


def test_card_matched_to_db_spot_gets_photo_and_location(client):
    body = client.get("/legends").json()
    by_title = {c["title"]: c for c in body["legends"]}
    samseong = by_title["삼성혈"]                 # DB(sample_spots)에 같은 이름이 있음
    assert samseong["spot"] is not None
    assert samseong["spot"]["image_url"].endswith("/photos/S056.jpg")   # 서버 주소가 붙은 사진
    assert samseong["lat"] and samseong["lng"]                           # 위치가 붙음


def test_legend_card_has_illustration_served_by_our_server(client):
    # 설화 카드에 삽화를 붙였습니다. DB 사진과 별개로, 우리 서버가 /photos/legends 에서 내줍니다.
    body = client.get("/legends").json()
    by_title = {c["title"]: c for c in body["legends"]}
    samseong = by_title["삼성혈"]
    assert samseong["image"] == "http://testserver/photos/legends/samseonghyeol.jpg"  # 서버 주소가 붙음
    assert samseong["image_credit"]                                                     # 출처 표기 있음
    assert samseong["image_source_url"].startswith("https://")                          # 공개도메인 사진 원본


def test_ai_illustration_is_credited_as_ai_without_source(client):
    # 일부 삽화는 외부 도구로 만든 AI 그림입니다. 사진으로 오해하지 않게 'AI 생성 그림'으로 표기하고 원본 주소는 없습니다.
    body = client.get("/legends").json()
    by_title = {c["title"]: c for c in body["legends"]}
    chagwido = by_title["차귀도"]
    assert chagwido["image"] == "http://testserver/photos/legends/chagwido.jpg"
    assert chagwido["image_credit"] == "AI 생성 그림"
    assert chagwido["image_source_url"] is None


def test_legend_without_illustration_leaves_image_empty(client):
    # 대응하는 그림이 없는 설화는 image 가 비어, 화면이 대체 그림을 쓰게 합니다.
    body = client.get("/legends").json()
    by_title = {c["title"]: c for c in body["legends"]}
    assert by_title["혼인지"]["image"] is None


def test_new_place_added_to_db_is_matched_but_has_no_photo(client):
    # 조사한 신규 장소를 sample_spots(=DB 시드)에 넣어서, 이제 같은 이름의 관광지로 짝지어집니다.
    body = client.get("/legends").json()
    by_title = {c["title"]: c for c in body["legends"]}
    honinji = by_title["혼인지"]                  # 새로 DB 에 넣은 장소
    assert honinji["spot"] is not None            # 이제 관광지로 짝지어짐(상세·검색 가능)
    assert honinji["spot"]["image_url"] is None   # 다만 공개 사진이 없어 사진은 비어 있음(화면은 대체 그림)
    assert honinji["lat"] and honinji["lng"]      # 위치가 붙음
    assert honinji["coord_approx"] is True         # 좌표는 여전히 대략값으로 표시
    assert honinji["addr"]                         # 확인한 주소가 있음


def test_segyeong_bonpuri_has_no_location_but_is_in_a_package(client):
    body = client.get("/legends").json()
    by_title = {c["title"]: c for c in body["legends"]}
    bonpuri = by_title["세경본풀이"]              # 장소가 아닌 굿 — 좌표 없음
    assert bonpuri["lat"] is None and bonpuri["lng"] is None
    refs = {s["ref"] for p in body["packages"] for s in p["stops"]}
    assert bonpuri["id"] in refs                  # 그래도 P6 안에는 들어 있음
