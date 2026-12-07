"""테스트용 가짜 DB. repo.SupabaseRepo 와 같은 함수를 메모리 안에서 흉내 냅니다."""

from repo import MythStoryAlreadyExists


def make_spot(spot_id: int, title: str, category: str, area: str, theme_tags: list[str], indoor: bool) -> dict:
    """필드는 schemas.Spot 과 같습니다."""
    return {
        "id": spot_id,
        "title": title,
        "category": category,
        "area": area,
        "address": f"제주특별자치도 {title}",
        "lat": 33.4,
        "lng": 126.5,
        "image_url": None,
        "image_credit": None,
        "image_source_url": None,
        "overview": f"{title} 소개 글입니다.",
        "one_liner": f"{title} 한 줄 소개입니다.",
        "theme_tags": theme_tags,
        "indoor": indoor,
    }


# 테스트 안에 직접 적은 관광지 12건
SPOTS = [
    make_spot(1, "성산일출봉", "관광지", "동부", ["바다", "오름", "사진"], False),
    make_spot(2, "만장굴", "관광지", "동부", [], True),
    make_spot(3, "협재해수욕장", "관광지", "서부", ["바다", "아이와"], False),
    make_spot(4, "천지연폭포", "관광지", "서귀포시", ["숲", "폭포"], False),
    make_spot(5, "오설록 티뮤지엄", "문화시설", "서부", ["박물관", "카페"], True),
    make_spot(6, "아쿠아플라넷 제주", "문화시설", "동부", ["아이와"], True),
    make_spot(7, "국립제주박물관", "문화시설", "제주시", ["박물관", "체험", "역사", "아이와"], True),
    make_spot(8, "사려니숲길", "관광지", "동부", ["숲"], False),
    make_spot(9, "새별오름", "관광지", "서부", ["오름"], False),
    make_spot(10, "카멜리아힐", "관광지", "서부", ["사진"], False),
    make_spot(11, "동문재래시장", "쇼핑", "제주시", ["시장"], False),
    make_spot(12, "흑돼지거리", "음식점", "제주시", [], False),
]


def make_story(
    sort_order: int, story_id: str, title: str, kind: str, hero: str, place: str | None, keywords: list[str],
    area: str | None = None, caution: str | None = None,
) -> dict:
    """DB 의 myth_stories 한 줄과 같은 모양(sort_order 포함)."""
    return {
        "id": story_id,
        "sort_order": sort_order,
        "title": title,
        "kind": kind,
        "hero": hero,
        "place": place,
        "region": "제주시" if place else None,
        "summary": f"{title} 요약",
        "story": f"{title} 줄거리",
        "keywords": keywords,
        "public_title": None,
        "image_url": f"/myth/stories/{story_id}.jpg",
        "image_alt": "사진 설명",
        "image_credit": "찍은 사람",
        "image_license": "CC0",
        "image_source_url": None,
        "area": area,
        "sources": [{"title": "지역N문화 문화지도(제주)", "url": "https://www.nculture.org/map/cultureMap.do"}],
        "caution": caution,
    }


# 신화 이야기 4건 (일부러 sort_order 를 섞어 두어 순서 정렬도 확인합니다)
MYTH_STORIES = [
    make_story(2, "samseong", "탐라를 연 삼성신화", "본풀이", "고·양·부 삼신인", "삼성혈", ["탐라", "건국"], area="제주시"),
    make_story(1, "seolmundae", "섬을 빚은 설문대할망", "전설", "설문대할망", "제주돌문화공원", ["창조", "거인", "오름"], area="동부"),
    make_story(3, "yeongdeung", "바람의 여신 영등할망", "민속신앙", "영등할망", "칠머리당", ["바람", "바다"],
               area="제주시", caution="살아 있는 신앙의 당이에요"),
    make_story(4, "chogong", "초공본풀이", "본풀이", "자지명왕아기씨", None, ["무조신"]),
]

MYTH_PACKAGES = [
    {
        "id": "samseong", "sort_order": 2, "title": "탐라 개국 신화 여행", "myth": "고·양·부 삼신인",
        "nights": 1, "price": 219000, "summary": "요약", "season": None,
        "days": [{"day": 1, "title": "첫날", "stops": [{"time": "오후", "place": "삼성혈", "story": "이야기"}]}],
    },
    {
        "id": "seolmundae", "sort_order": 1, "title": "설문대할망 창조 신화 길", "myth": "설문대할망",
        "nights": 2, "price": 389000, "summary": "요약", "season": None,
        "days": [{"day": 1, "title": "첫날", "stops": [{"time": "오후", "place": "제주돌문화공원", "story": "이야기"}]}],
    },
]

MYTH_GODS = [
    {"id": "seolmundae", "sort_order": 1, "name": "설문대할망", "role": "섬을 빚은 거인 여신", "story": "이야기", "places": ["제주돌문화공원"]},
    {"id": "yeongdeung", "sort_order": 2, "name": "영등할망", "role": "바람의 여신", "story": "이야기", "places": ["칠머리당"]},
]


def _by_order(rows: list[dict]) -> list[dict]:
    return sorted((dict(r) for r in rows), key=lambda r: r["sort_order"])


class FakeRepo:
    def __init__(self):
        self.spots = [dict(spot) for spot in SPOTS]
        self.myth_stories = {story["id"]: {**story, "hidden": False} for story in MYTH_STORIES}

    def list_spots(self, page=1, size=20):
        start = (page - 1) * size
        return self.spots[start : start + size], len(self.spots)

    def get_spot(self, spot_id):
        return next((s for s in self.spots if s["id"] == spot_id), None)

    # ---------- 신화 여행 ----------
    def list_myth_stories(self, kind=None, area=None, *, visibility="visible"):
        return [
            s for s in _by_order(self.myth_stories.values())
            if (kind is None or s["kind"] == kind) and (area is None or (s["area"] or "섬 전체") == area)
            and (visibility == "all" or s["hidden"] == (visibility == "hidden"))
        ]

    def get_myth_story(self, story_id):
        story = self.myth_stories.get(story_id)
        return story if story and not story["hidden"] else None

    def list_myth_story_batch(self, kind, area, visibility, after, limit):
        def key(story):
            return story["sort_order"], story["id"]

        stories = sorted(self.list_myth_stories(kind, area, visibility=visibility), key=key)
        return [story for story in stories if after is None or key(story) > after][:limit]

    def count_myth_stories(self, kind, area, visibility):
        return len(self.list_myth_stories(kind, area, visibility=visibility))

    def create_myth_story(self, values):
        if values["id"] in self.myth_stories:
            raise MythStoryAlreadyExists
        story = {**values, "hidden": False}
        self.myth_stories[values["id"]] = story
        return story

    def update_myth_story(self, story_id, values):
        story = self.myth_stories.get(story_id)
        if story is not None:
            story.update(values)
        return story

    def list_myth_packages(self):
        return _by_order(MYTH_PACKAGES)

    def list_myth_gods(self):
        return _by_order(MYTH_GODS)
