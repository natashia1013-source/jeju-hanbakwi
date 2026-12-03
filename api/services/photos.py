"""사진 주소 완성하기.

샘플 사진은 우리 서버가 직접 내줍니다. (api/static/photos/S001.jpg → /photos/S001.jpg)
DB 에는 "/photos/S001.jpg" 처럼 짧은 주소만 두고, 응답할 때 이 서버의 주소를 앞에 붙입니다.
"""

from pathlib import Path

from fastapi import Request

from config import settings

PHOTO_DIR = Path(__file__).parent.parent / "static" / "photos"


def absolute_url(url: str | None, request: Request) -> str | None:
    """짧은 주소('/photos/...') 앞에 이 서버 주소를 붙입니다.

    웹은 localhost:8000, 에뮬레이터는 10.0.2.2:8000 으로 이 서버를 부릅니다.
    요청이 들어온 주소를 그대로 붙여 주면 각자 자기가 닿을 수 있는 주소로 파일을 받습니다.
    바깥 주소(https://...)나 빈 값은 그대로 돌려줍니다.
    """
    if not url or not url.startswith("/"):
        return url
    base = settings.public_api_url or str(request.base_url).rstrip("/")
    return base + url


def with_photo_address(spot: dict, request: Request) -> dict:
    """짧은 사진 주소 앞에 이 서버의 주소를 붙인 새 사전을 돌려줍니다. (원본은 그대로)"""
    full = absolute_url(spot.get("image_url"), request)
    if full == spot.get("image_url"):
        return spot
    return {**spot, "image_url": full}  # 원본은 건드리지 않고 복사본을 돌려줍니다


def with_photo_addresses(spots: list[dict], request: Request) -> list[dict]:
    return [with_photo_address(spot, request) for spot in spots]


def count_photos() -> int:
    """서버에 들어 있는 사진 수. (운영 확인용)"""
    return len(list(PHOTO_DIR.glob("*.jpg"))) if PHOTO_DIR.exists() else 0
