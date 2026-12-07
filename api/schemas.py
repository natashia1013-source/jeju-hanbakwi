"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

from typing import Annotated, Literal
from urllib.parse import urlsplit

from pydantic import BaseModel, ConfigDict, Field, StringConstraints, field_validator

MythKind = Literal["본풀이", "전설", "민속신앙"]
MythArea = Literal["제주시", "동부", "서부", "서귀포", "한라산"]
MythVisibility = Literal["all", "visible", "hidden"]
RequiredText = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class Spot(BaseModel):
    id: int
    title: str
    category: str
    area: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    image_url: str | None = None
    image_credit: str | None = None       # 사진 출처 표시 (저작자 · 라이선스)
    image_source_url: str | None = None   # 사진 원본 설명 쪽 주소
    overview: str = ""
    one_liner: str = ""
    theme_tags: list[str] = []
    indoor: bool = False


class SpotList(BaseModel):
    items: list[Spot]
    total: int
    page: int
    size: int


class Meta(BaseModel):
    themes: list[str]
    areas: list[str]
    categories: list[str]


# ---------- 내 주제: 제주 신화 여행 ----------

class MythSource(BaseModel):
    title: str                             # 자료 이름 (예: "나무위키 「설문대할망」")
    url: str | None = None                 # 책처럼 주소가 없으면 null


class MythStoryContent(BaseModel):
    title: str
    kind: str                              # 본풀이 · 전설 · 민속신앙
    hero: str                              # 이야기의 주인공(신·사람)
    place: str | None = None               # 이야기가 깃든 장소. 없으면 null
    region: str | None = None              # 제주시 · 서귀포시 · null
    summary: str = ""
    story: str = ""
    keywords: list[str] = []
    public_title: str | None = None        # 공공데이터 "제주신화정보"의 같은 이야기 제목
    image_url: str | None = None           # 웹 public 폴더 안 경로 (예: /myth/stories/seolmundae.jpg)
    image_alt: str = ""
    image_credit: str | None = None
    image_license: str | None = None
    image_source_url: str | None = None
    area: str | None = None                # 권역: 제주시 · 동부 · 서부 · 서귀포 · 한라산 · null(섬 전체)
    sources: list[MythSource] = []         # 이야기를 정리할 때 본 자료
    caution: str | None = None             # 카드에 짧게 붙이는 유의점(방문 예절 · 출처 논란 등)


class MythStory(MythStoryContent):
    id: str                                # 글자 id (예: "seolmundae"). 웹 주소·사진 이름과 같습니다


class MythStoryList(BaseModel):
    items: list[MythStory]
    total: int


class MythStoryPage(MythStoryList):
    next_cursor: str | None
    kind_counts: dict[str, int] | None = None


class MythStoryEdit(MythStoryContent):
    model_config = ConfigDict(extra="forbid")

    title: RequiredText
    kind: MythKind
    hero: RequiredText
    region: Literal["제주시", "서귀포시"] | None = None
    area: MythArea | None = None
    summary: str = Field(max_length=2000)
    story: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=30000)]
    sort_order: int = Field(default=0, ge=-2147483648, le=2147483647)

    @field_validator("image_url", "image_source_url")
    @classmethod
    def validate_image_url(cls, value: str | None, info):
        if value is not None:
            if info.field_name == "image_url" and value.startswith("/myth/") and "\\" not in value:
                return value
            cls.check_web_url(value)
        return value

    @field_validator("sources")
    @classmethod
    def validate_sources(cls, sources: list[MythSource]) -> list[MythSource]:
        for source in sources:
            if not source.title.strip():
                raise ValueError("출처 이름을 입력해 주세요.")
            if source.url is not None:
                cls.check_web_url(source.url)
        return sources

    @staticmethod
    def check_web_url(value: str) -> None:
        url = urlsplit(value)
        if url.scheme not in ("http", "https") or not url.hostname:
            raise ValueError("http 또는 https 주소를 입력해 주세요.")


class MythStoryCreate(MythStoryEdit):
    id: str = Field(pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$", max_length=80)


class AdminMythStory(MythStory):
    sort_order: int
    hidden: bool


class AdminMythStoryList(BaseModel):
    items: list[AdminMythStory]
    total: int
    next_cursor: str | None


class MythStoryVisibility(BaseModel):
    model_config = ConfigDict(extra="forbid")

    hidden: bool = Field(strict=True)


class MythStop(BaseModel):
    time: str                              # 오전 · 오후 · 저녁
    place: str
    story: str


class MythDay(BaseModel):
    day: int
    title: str
    stops: list[MythStop]


class MythPackage(BaseModel):
    id: str
    title: str
    myth: str
    nights: int
    price: int                             # 예시 가격(원)
    summary: str = ""
    season: str | None = None
    days: list[MythDay]


class MythGod(BaseModel):
    id: str
    name: str
    role: str = ""
    story: str = ""
    places: list[str] = []


class User(BaseModel):
    id: str
    email: str | None = None
