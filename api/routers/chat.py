from typing import Annotated

from fastapi import APIRouter, Depends, Header, HTTPException

from auth import get_active_user
from chat_schemas import ChatPackage, ChatReply, ChatRequest
from repo import get_repo
from schemas import User
from services.chat import ask_gemini, reply_to_chat
from services.chat_catalog import package_detail

router = APIRouter(prefix="/agent/chat", tags=["제주신화 챗봇"])


def get_chat_asker():
    return ask_gemini


@router.post("", response_model=ChatReply)
def chat(body: ChatRequest, user: User = Depends(get_active_user), repo=Depends(get_repo),
         ask=Depends(get_chat_asker), user_key: Annotated[str | None, Header(alias="X-Gemini-Key")] = None):
    return reply_to_chat(body, user.id, user_key, repo, ask)


@router.get("/packages/{package_id}", response_model=ChatPackage)
def get_package(package_id: str, repo=Depends(get_repo)):
    package = package_detail(package_id, repo)
    if package is None:
        raise HTTPException(404, "등록된 패키지가 없어요.")
    return package
