from chat_schemas import ChatCard, ChatDay, ChatPackage
import json
import re
from functools import lru_cache
from pathlib import Path
from urllib.parse import quote


@lru_cache
def chat_catalog() -> dict:
    path = Path(__file__).resolve().parents[1] / "data" / "chat_catalog.json"
    return json.loads(path.read_text(encoding="utf-8"))


def spot_card(spot: dict) -> ChatCard:
    return ChatCard(kind="spot", id=str(spot["id"]), title=spot["title"],
                    summary=spot.get("address") or spot.get("area") or "", url=f'/spots/{spot["id"]}')


def package_detail(package_id: str, repo) -> ChatPackage | None:
    package = next((row for row in chat_catalog()["packages"] if row["id"] == package_id), None)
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
        self.itinerary_refs: set[str] = set()
        self._myth_stories: list[dict] | None = None
        self._myth_packages: list[dict] | None = None

    def _load_myth_stories(self) -> list[dict]:
        if self._myth_stories is None:
            loader = getattr(self.repo, "list_myth_stories", None)
            self._myth_stories = list(loader()) if callable(loader) else []
        return self._myth_stories

    def _load_myth_packages(self) -> list[dict]:
        if self._myth_packages is None:
            loader = getattr(self.repo, "list_myth_packages", None)
            self._myth_packages = list(loader()) if callable(loader) else []
        return self._myth_packages

    @staticmethod
    def _norm(text: str) -> str:
        return re.sub(r"[\s·ㆍ,()\[\]「」'\"]+", "", (text or "").lower())

    @staticmethod
    def _first_source_url(row: dict) -> str:
        for src in row.get("sources") or []:
            if isinstance(src, dict) and src.get("url"):
                return str(src["url"])
        query = quote(str(row.get("place") or row.get("title") or ""))
        return f"/explore?q={query}"

    def remember(self, card: ChatCard) -> dict:
        ref = f"{card.kind}:{card.id}"
        self.cards[ref] = card
        return {"ref": ref, "title": card.title, "summary": card.summary}

    def search_myths(self, keyword: str = "") -> list[dict]:
        """신화, 설화, 등장인물, 설화 장소(예: 삼성혈, 삼사석, 용두암 등) 또는 권역을 검색한다. 전체 목록은 빈 검색어를 쓴다."""
        raw_kw = keyword.strip()
        norm_kw = self._norm(raw_kw)
        tokens = [self._norm(tok) for tok in re.split(r"[\s,·/()]+", raw_kw) if len(self._norm(tok)) >= 2]
        results = []
        seen_ids: set[str] = set()

        def matches(haystack: str) -> bool:
            if not norm_kw:
                return True
            norm_hay = self._norm(haystack)
            if norm_kw in norm_hay:
                return True
            return bool(tokens) and any(tok in norm_hay for tok in tokens)

        for row in chat_catalog()["myths"]:
            hay = f'{row["title"]} {row["summary"]} {" ".join(row.get("places") or [])}'
            if matches(hay):
                card = ChatCard(kind="myth", **{key: row[key] for key in ("id", "title", "summary", "url")})
                seen_ids.add(str(row["id"]))
                results.append({**self.remember(card), "related_places": row["places"]})

        for row in self._load_myth_stories():
            story_id = str(row.get("id") or "")
            if not story_id or story_id in seen_ids:
                continue
            keywords_text = " ".join(str(k) for k in (row.get("keywords") or []))
            hay = " ".join(
                str(part)
                for part in (
                    row.get("title"),
                    row.get("place"),
                    row.get("hero"),
                    row.get("area"),
                    row.get("kind"),
                    row.get("summary"),
                    keywords_text,
                )
                if part
            )
            if matches(hay):
                place = row.get("place")
                title = str(row.get("title") or "")
                card_title = f"{place} · {title}" if place and place not in title else title
                card = ChatCard(
                    kind="myth",
                    id=story_id,
                    title=card_title,
                    summary=str(row.get("summary") or ""),
                    url=self._first_source_url(row),
                )
                seen_ids.add(story_id)
                remembered = self.remember(card)
                if place:
                    self.itinerary_refs.add(remembered["ref"])
                results.append({
                    **remembered,
                    "place": place,
                    "area": row.get("area"),
                    "hero": row.get("hero"),
                    "kind": row.get("kind"),
                    "story": str(row.get("story") or "")[:360],
                })
                if len(results) >= (14 if norm_kw else 20):
                    break
        return results

    def search_packages(self) -> list[dict]:
        """등록된 학습용 신화 패키지를 모두 조회한다. 여행 조건에 맞는 추천이나 패키지 비교, 스토리 코스 참고에 쓴다."""
        results = []
        seen_ids: set[str] = set()
        for row in chat_catalog()["packages"]:
            package = package_detail(row["id"], self.repo)
            seen_ids.add(row["id"])
            results.append({
                **self.remember(package), "theme": package.theme, "price": None,
                "days": [[spot.title for spot in day.spots] for day in package.itinerary],
            })
        for row in self._load_myth_packages():
            pkg_id = str(row.get("id") or "")
            if not pkg_id or pkg_id in seen_ids:
                continue
            card = ChatCard(
                kind="package",
                id=pkg_id,
                title=str(row.get("title") or ""),
                summary=str(row.get("summary") or ""),
                url="/myth#packages",
            )
            seen_ids.add(pkg_id)
            days = [
                [str(stop.get("place") or "") for stop in (day.get("stops") or []) if stop.get("place")]
                for day in (row.get("days") or [])
            ]
            results.append({
                **self.remember(card),
                "theme": str(row.get("myth") or "제주신화"),
                "price": None,
                "days": days,
            })
        return results

    def search_spots(self, keyword: str) -> list[dict]:
        """관광지와 설화 장소를 검색하고 주소·권역·위치를 반환한다. 장소명 또는 권역(제주시·동부·서부·서귀포·한라산)을 넣는다."""
        raw_kw = keyword.strip()
        if not raw_kw:
            return []
        rows = self.repo.search_chat_spots(raw_kw[:100])
        results = []
        for spot in rows:
            card = spot_card(spot)
            ref = f"spot:{card.id}"
            self.spots[ref] = spot
            self.itinerary_refs.add(ref)
            results.append({**self.remember(card), "area": spot.get("area"),
                            "lat": spot.get("lat"), "lng": spot.get("lng")})
        # 일반 관광지(spots) 외에 DB의 설화 장소(myth_stories.place)도 함께 검색해 일정표(itinerary)에 넣을 수 있게 합니다.
        norm_kw = self._norm(raw_kw)
        tokens = [self._norm(tok) for tok in re.split(r"[\s,·/()]+", raw_kw) if len(self._norm(tok)) >= 2]
        for row in self._load_myth_stories():
            place = row.get("place")
            story_id = str(row.get("id") or "")
            if not place or not story_id:
                continue
            hay = self._norm(f'{place} {row.get("area") or ""} {row.get("title") or ""} {row.get("hero") or ""}')
            if norm_kw in hay or (tokens and any(tok in hay for tok in tokens)):
                title = str(row.get("title") or "")
                card_title = f"{place} · {title}" if place not in title else title
                card = ChatCard(
                    kind="myth",
                    id=story_id,
                    title=card_title,
                    summary=str(row.get("summary") or ""),
                    url=self._first_source_url(row),
                )
                remembered = self.remember(card)
                self.itinerary_refs.add(remembered["ref"])
                if not any(item["ref"] == remembered["ref"] for item in results):
                    results.append({
                        **remembered,
                        "place": place,
                        "area": row.get("area"),
                        "kind": "myth_place",
                    })
            if len(results) >= 12:
                break
        return results
