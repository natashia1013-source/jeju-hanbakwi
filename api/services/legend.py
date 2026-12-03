"""설화(신화) 카드와, 그것을 묶은 패키지 코스가 하는 일.

  - 설화 카드: 제주 관광지에 얽힌 신화·전설을 사진 속 카드 양식으로 모읍니다.
  - 패키지:   가까운 설화 거점을 동선 순서로 묶은 추천 코스(구간 거리·소요시간 포함).

DB 를 부르지 않는 순수한 계산만 둡니다. DB 에서 받은 관광지는 주소(routers/legend.py)가 넘겨줍니다.
자료는 data/topic_legend.json 에 있습니다. 설화는 사실이 아니라 전승이며, 신규 장소의 좌표·거리는 대략값입니다.
"""

from services.topics import load_data  # data/*.json 을 한 번만 읽어 두는 함수를 같이 씁니다


def _legends() -> list[dict]:
    return load_data("topic_legend.json")["legends"]


def legend_titles() -> list[str]:
    """설화 이름 목록. 주소 쪽이 이 이름으로 DB 에서 같은 이름의 관광지(사진·위치)를 찾아 옵니다."""
    return [lg["title"] for lg in _legends()]


def legend_cards(spots: list[dict]) -> list[dict]:
    """설화 카드 목록. 설화 이름과 같은 관광지가 DB 에 있으면 사진·위치를 붙입니다(없으면 spot=None).

    spots 는 DB 에서 찾은 관광지입니다. 외국인 소개(global)와 같은 방식으로 '우리말 이름'이 같은 것을 짝지읍니다.
    설화 이름과 관광지 이름이 다른 곳(예: 김녕사굴↔만장굴)은 짝이 없어 화면이 사진 자리만 보여 줍니다.
    """
    by_title = {spot["title"]: spot for spot in spots}
    cards = []
    for lg in _legends():
        spot = by_title.get(lg["title"])
        cards.append({
            **lg,
            "spot": spot,
            # 지도에 찍을 위치: DB 에 짝이 있으면 그 좌표, 없으면 자료에 적힌 대략 좌표
            "lat": spot["lat"] if spot else lg.get("mapy"),
            "lng": spot["lng"] if spot else lg.get("mapx"),
        })
    return cards


def _stop(by_id: dict, ref: str) -> dict:
    lg = by_id[ref]
    return {"ref": ref, "title": lg["title"], "subtitle": lg["subtitle"], "type": lg["type"]}


def _segment(seg: dict) -> dict:
    """구간 한 개. 'from'·'to' 는 파이썬 예약어라 from_ref·to_ref 로 바꿔 내보냅니다."""
    out = {"from_ref": seg["from"], "to_ref": seg["to"]}
    for key in ("straight_km", "drive_est_min", "mode", "note"):
        if key in seg:
            out[key] = seg[key]
    return out


def legend_packages() -> list[dict]:
    """패키지 코스 목록. 경유지(stop)에 설화 이름·부제를 붙여 화면이 바로 보여 줄 수 있게 합니다."""
    data = load_data("topic_legend.json")
    by_id = {lg["id"]: lg for lg in data["legends"]}
    packages = []
    for pkg in data["packages"]:
        total = pkg["land_total"]
        packages.append({
            "id": pkg["id"], "title": pkg["title"], "theme": pkg["theme"],
            "region": pkg["region"], "duration": pkg["duration"], "story": pkg["story_line"],
            "stops": [_stop(by_id, s["ref"]) for s in pkg["spots"]],
            "segments": [_segment(s) for s in pkg["segments"]],
            "land_total": {"straight_km": total["straight_km"],
                           "drive_est_min": total["drive_est_min"], "note": total["_note"]},
        })
    return packages


def legend_guide(spots: list[dict]) -> dict:
    """설화 화면 한 벌 — 카드 + 패키지."""
    return {"legends": legend_cards(spots), "packages": legend_packages()}
