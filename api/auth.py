import httpx
from fastapi import Depends, Header, HTTPException

from config import settings
from schemas import User

_http = httpx.Client(timeout=5)


def verify_token(token: str) -> User | None:
    if not settings.supabase_url:
        return None
    try:
        response = _http.get(
            f"{settings.supabase_url}/auth/v1/user",
            headers={"apikey": settings.supabase_service_role_key, "Authorization": f"Bearer {token}"},
        )
    except httpx.HTTPError:
        return None
    if response.status_code != 200:
        return None
    data = response.json()
    if not data.get("id"):
        return None
    return User(id=data["id"], email=data.get("email"))


def get_current_user(authorization: str | None = Header(default=None)) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(401, "로그인이 필요합니다.")
    user = verify_token(authorization[7:].strip())
    if user is None:
        raise HTTPException(401, "로그인 정보가 올바르지 않거나 만료되었습니다.")
    return user


def get_myth_admin(user: User = Depends(get_current_user)) -> User:
    if user.id.lower() not in settings.myth_admin_user_ids:
        raise HTTPException(403, "설화 관리자 권한이 필요합니다.")
    return user
