from chat_schemas import ChatCard, ChatDay, ChatPackage
from services.topics import load_data


def spot_card(spot: dict) -> ChatCard:
    return ChatCard(kind="spot", id=str(spot["id"]), title=spot["title"],
                    summary=spot.get("address") or spot.get("area") or "", url=f'/spots/{spot["id"]}')


def package_detail(package_id: str, repo) -> ChatPackage | None:
    package = next((row for row in load_data("chat_catalog.json")["packages"] if row["id"] == package_id), None)
    if package is None:
        return None
    titles = [title for day in package["itinerary"] for title in day]
    spots = {row["title"]: spot_card(row) for row in repo.list_by_titles(titles)}
    return ChatPackage(
        kind="package", id=package_id, title=package["title"], summary=package["summary"],
        url=f"/guide/packages/{package_id}", theme=package["theme"],
        itinerary=[
            ChatDay(day=index, spots=[spots[title] for title in day if title in spots])
            for index, day in enumerate(package["itinerary"], 1)
        ],
    )


class ChatSearch:
    def __init__(self, repo):
        self.repo = repo
        self.cards: dict[str, ChatCard] = {}
        self.spots: dict[str, dict] = {}

    def remember(self, card: ChatCard) -> dict:
        ref = f"{card.kind}:{card.id}"
        self.cards[ref] = card
        return {"ref": ref, "title": card.title, "summary": card.summary}

    def search_myths(self, keyword: str = "") -> list[dict]:
        """신화 또는 등장인물 이름을 검색한다. 전체 목록은 빈 검색어를 쓴다."""
        results = []
        for row in load_data("chat_catalog.json")["myths"]:
            if keyword.strip() in f'{row["title"]} {row["summary"]}':
                card = ChatCard(kind="myth", **{key: row[key] for key in ("id", "title", "summary", "url")})
                results.append({**self.remember(card), "related_places": row["places"]})
        return results

    def search_packages(self) -> list[dict]:
        """등록된 학습용 패키지를 모두 조회한다. 여행 조건에 맞는 추천이나 두 패키지 비교에 쓴다."""
        results = []
        for row in load_data("chat_catalog.json")["packages"]:
            package = package_detail(row["id"], self.repo)
            results.append({
                **self.remember(package), "theme": package.theme, "price": None,
                "days": [[spot.title for spot in day.spots] for day in package.itinerary],
            })
        return results

    def search_spots(self, keyword: str) -> list[dict]:
        """관광지 이름을 검색하고 주소와 위치를 반환한다. 한 번에 한 장소 또는 지역 이름을 넣는다."""
        if not keyword.strip():
            return []
        rows, _ = self.repo.list_spots(q=keyword.strip()[:100], size=8)
        results = []
        for spot in rows:
            card = spot_card(spot)
            self.spots[f"spot:{card.id}"] = spot
            results.append({**self.remember(card), "area": spot.get("area"),
                            "lat": spot.get("lat"), "lng": spot.get("lng")})
        return results
