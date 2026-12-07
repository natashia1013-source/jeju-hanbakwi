"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(page, size) → (목록, 전체 개수)
  get_spot(spot_id) → 한 곳 또는 None
  list_myth_stories(kind, area) → 신화 이야기 목록      (내 주제: 제주 신화 여행)
  get_myth_story(story_id) → 이야기 하나 또는 None
  list_myth_packages() → 신화 여행 패키지 목록
  list_myth_gods() → 신 목록
"""

from functools import lru_cache
from json import dumps

from postgrest.exceptions import APIError
from supabase import Client, create_client

from config import settings
from schemas import MythVisibility


class MythStoryAlreadyExists(Exception):
    pass


@lru_cache
def get_client() -> Client:
    """Supabase 연결은 한 번만 만들어 계속 씁니다."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("api/.env 에 SUPABASE_URL 과 SUPABASE_SERVICE_ROLE_KEY 를 넣어 주세요.")
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(self, page=1, size=20):
        """관광지를 id 순서로 쪽을 나눠 돌려줍니다. → (목록, 전체 개수)"""
        query = self.db.table("spots").select("*", count="exact")
        start = (page - 1) * size
        result = query.order("id").range(start, start + size - 1).execute()
        return result.data, result.count or 0

    def get_spot(self, spot_id: int):
        result = self.db.table("spots").select("*").eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None

    def list_by_titles(self, titles: list[str]) -> list[dict]:
        if not titles:
            return []
        return self.db.table("spots").select("*").in_("title", titles).order("id").execute().data

    def search_chat_spots(self, keyword: str, size: int = 8) -> list[dict]:
        word = keyword.replace("\\", "\\\\").replace("%", r"\%").replace("_", r"\_").replace(",", "")
        return (
            self.db.table("spots")
            .select("*")
            .or_(f"title.ilike.%{word}%,area.ilike.%{word}%,address.ilike.%{word}%")
            .order("id")
            .limit(size)
            .execute()
            .data
        )

    def reserve_chat_request(self, user_id: str, personal_key: bool) -> str:
        return self.db.rpc(
            "reserve_chat_request", {"p_user_id": user_id, "p_personal_key": personal_key}
        ).execute().data

    # ---------- 내 주제: 제주 신화 여행 ----------
    # sort_order 는 화면에 보여 줄 순서라 응답에서는 빼고, 정렬에만 씁니다.
    def list_myth_stories(
        self, kind: str | None = None, area: str | None = None, *, visibility: MythVisibility = "visible"
    ):
        """신화 이야기를 화면 순서대로. kind·area 가 있으면 그 종류·권역만."""
        query = self._filter_myth_stories(self.db.table("myth_stories").select("*"), kind, area, visibility)
        return query.order("sort_order").order("id").execute().data

    def _filter_myth_stories(self, query, kind, area, visibility):
        if kind:
            query = query.eq("kind", kind)
        if area == "섬 전체":
            query = query.is_("area", "null")
        elif area:
            query = query.eq("area", area)
        if visibility != "all":
            query = query.eq("hidden", visibility == "hidden")
        return query

    def list_myth_story_batch(self, kind, area, visibility, after, limit):
        query = self._filter_myth_stories(self.db.table("myth_stories").select("*"), kind, area, visibility)
        if after is not None:
            order, story_id = after
            # 논리식 안의 식별자는 따옴표로 감싸 문법 문자와 값이 섞이지 않게 합니다.
            story_id = dumps(story_id, ensure_ascii=False)
            query = query.or_(f"sort_order.gt.{order},and(sort_order.eq.{order},id.gt.{story_id})")
        return query.order("sort_order").order("id").limit(limit).execute().data

    def count_myth_stories(self, kind, area, visibility):
        query = self.db.table("myth_stories").select("id", count="exact", head=True)
        return self._filter_myth_stories(query, kind, area, visibility).execute().count or 0

    def get_myth_story(self, story_id: str):
        result = self.db.table("myth_stories").select("*").eq("id", story_id).eq("hidden", False).limit(1).execute()
        return result.data[0] if result.data else None

    def create_myth_story(self, values: dict):
        try:
            return self.db.table("myth_stories").insert(values).execute().data[0]
        except APIError as error:
            if error.code == "23505":
                raise MythStoryAlreadyExists from error
            raise

    def update_myth_story(self, story_id: str, values: dict):
        result = self.db.table("myth_stories").update(values).eq("id", story_id).execute()
        return result.data[0] if result.data else None

    def apply_myth_story_changes(self, changes: list[dict]) -> int:
        try:
            return self.db.rpc("apply_myth_story_changes", {"p_changes": changes}).execute().data
        except APIError as error:
            if error.code in {"P0001", "23505"}:
                raise MythStoryAlreadyExists from error
            raise

    def list_myth_packages(self):
        return self.db.table("myth_packages").select("*").order("sort_order").execute().data

    def list_myth_gods(self):
        return self.db.table("myth_gods").select("*").order("sort_order").execute().data


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())
