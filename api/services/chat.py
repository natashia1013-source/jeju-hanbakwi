import json
import time

import httpx
from fastapi import HTTPException
from google import genai
from google.genai import errors, types
from pydantic import BaseModel, Field

from chat_schemas import ChatDay, ChatReply, ChatRequest
from config import settings
from services.chat_catalog import ChatSearch

def run_tool(tools: dict, call) -> dict:
    tool = tools.get(call.name)
    if tool is None:
        return {"error": f"{call.name} 라는 도구는 없습니다."}
    try:
        return {"result": tool(**(call.args or {}))}
    except TypeError:
        return {"error": "도구 인자가 맞지 않습니다."}



SYSTEM = """너는 제주신화 여행 가이드다. 한국어 존댓말을 사용한다.
이전 질문의 인원, 여행 기간, 테마와 최신 변경 조건을 반영한다.
신화, 등장인물, 관광지, 패키지는 도구 결과로 확인한 사실만 설명한다.
사용자가 특정 설화나 장소(예: 삼성혈, 삼사석, 용두암 등 찜한 설화)를 물으면 장소명이나 설화명마다 search_myths를 호출해 확인하고, 그 권역(예: 제주시·동부·서부·서귀포)이나 장소명으로 search_spots를 함께 호출해 이야기가 이어지는 코스를 구성한다.
검색 결과가 없으면 확인 가능한 정보가 없다고 알린다. 지어낸 가격, 예약 정보, 관광지, URL을 쓰지 않는다.
패키지 가격은 미등록이고 학습용임을 알린다. 비교에는 테마·일수·등록 관광지를 쓴다.
패키지 추천이나 비교는 search_packages를 호출하고 답에서 언급한 패키지의 ref를 cards에 넣는다.
자유 일정이나 설화 코스 추천을 요청받으면 search_myths와 search_spots(장소명 및 제주시·동부·서부·서귀포·한라산 등 권역명)를 호출해 확인한 설화 장소(myth:등록ID)와 관광지(spot:등록ID)를 같은 권역끼리 묶어 일자별 일정표(itinerary)를 반드시 구성한다.
세부 좌표(lat/lng)가 없는 설화 장소라도 권역(area)과 설화 흐름이 확인되면 일정표(itinerary)에 포함하며, 좌표가 없다는 이유로 일정 추천을 거절하지 않는다.
장소 이름은 결과 카드와 일정 항목으로 보여 주고 답변 본문은 이야기가 이어지는 추천 이유를 간단히 설명한다.
최종 답은 JSON 하나로 출력한다.
{"answer":"답변","cards":["myth:등록ID","package:등록ID"],"itinerary":[["myth:등록ID","spot:등록ID"]]}
cards와 itinerary에는 이번 질문의 도구 결과에 있는 ref만 넣는다.
일정에서 각 배열은 하루다. 자유 일정이 아니면 itinerary는 빈 배열이다.
여행 안내와 무관한 요청에는 제주 여행 질문을 제안한다.
"""


class ModelReply(BaseModel):
    answer: str = Field(min_length=1, max_length=2000)
    cards: list[str] = Field(default_factory=list, max_length=12)
    itinerary: list[list[str]] = Field(default_factory=list, max_length=7)


def build_reply(raw: str, search: ChatSearch) -> ChatReply:
    reply = ModelReply.model_validate(json.loads(raw))
    if not reply.answer.strip():
        raise ValueError("빈 답변입니다.")
    cards = [search.cards[ref] for ref in dict.fromkeys(reply.cards) if ref in search.cards]
    used = set()
    itinerary = []
    for index, refs in enumerate(reply.itinerary, 1):
        spots = []
        for ref in refs[:4]:
            if (ref in search.spots or ref in search.itinerary_refs) and ref not in used:
                spots.append(search.cards[ref])
                used.add(ref)
        if spots:
            itinerary.append(ChatDay(day=index, spots=spots))
    return ChatReply(answer=reply.answer.strip(), cards=cards, itinerary=itinerary)


def ask_gemini(body: ChatRequest, search: ChatSearch, api_key: str) -> ChatReply:
    tools = {fn.__name__: fn for fn in (search.search_myths, search.search_packages, search.search_spots)}
    contents = [
        types.Content(role="model" if msg.role == "assistant" else "user", parts=[types.Part(text=msg.text)])
        for msg in body.messages
    ]
    deadline = time.monotonic() + 26
    needs_json = False
    with genai.Client(api_key=api_key) as client:
        for round_number in range(4):
            remaining = deadline - time.monotonic()
            if remaining <= 0:
                raise TimeoutError
            allow_tools = not needs_json and round_number < 3
            config = types.GenerateContentConfig(
                system_instruction=SYSTEM,
                tools=list(tools.values()) if allow_tools else None,
                automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True),
                response_mime_type=None if allow_tools else "application/json",
                response_schema=None if allow_tools else ModelReply,
                max_output_tokens=1800,
                thinking_config=types.ThinkingConfig(thinking_level="low"),
                http_options=types.HttpOptions(timeout=int(remaining * 1000),
                                               retry_options=types.HttpRetryOptions(attempts=1)),
            )
            response = client.models.generate_content(
                model=settings.gemini_chat_model, contents=contents, config=config,
            )
            calls = response.function_calls or []
            if not calls:
                raw = (response.text or "").strip()
                if raw.startswith("```json") and raw.endswith("```"):
                    raw = raw[7:-3].strip()
                try:
                    return build_reply(raw, search)
                except ValueError:
                    if not allow_tools:
                        raise
                    needs_json = True
                    if raw:
                        contents.append(types.Content(role="model", parts=[types.Part(text=raw)]))
                    contents.append(types.Content(role="user", parts=[
                        types.Part(text="확인한 검색 결과를 바탕으로 지정된 JSON 형식으로 답해 주세요."),
                    ]))
                    continue
            if len(calls) > 8:
                raise ValueError("도구 요청이 너무 많습니다.")
            contents.append(response.candidates[0].content)
            contents.append(types.Content(role="user", parts=[
                types.Part.from_function_response(name=call.name, response=run_tool(tools, call))
                for call in calls
            ]))
    raise ValueError("답변을 받지 못했습니다.")


def reply_to_chat(body: ChatRequest, user_id: str, user_key: str | None, repo, ask) -> ChatReply:
    if user_key and not settings.chat_key_pattern.fullmatch(user_key):
        raise HTTPException(422, "Gemini API 키 형식을 확인해 주세요.")
    api_key = user_key or settings.gemini_api_key
    if not api_key:
        raise HTTPException(503, "서비스 Gemini 키를 설정하는 중이에요.")
    try:
        status = repo.reserve_chat_request(user_id, personal_key=bool(user_key))
    except Exception:
        raise HTTPException(503, "이용 횟수를 확인할 수 없어요. 잠시 뒤 다시 시도해 주세요.") from None
    if status == "quota":
        raise HTTPException(402, "무료 3회를 모두 사용했어요. 본인 Gemini API 키를 입력해 주세요.")
    if status == "rate":
        raise HTTPException(429, "질문은 15초에 한 번 보낼 수 있어요. 잠시 뒤 다시 시도해 주세요.")
    if status != "ok":
        raise HTTPException(503, "이용 횟수를 확인할 수 없어요.")
    try:
        return ask(body, ChatSearch(repo), api_key)
    except (httpx.TimeoutException, TimeoutError):
        raise HTTPException(504, "Gemini 응답이 늦어요. 잠시 뒤 다시 시도해 주세요.") from None
    except errors.APIError as error:
        if error.code == 429:
            raise HTTPException(429, "Gemini 사용량 제한에 도달했어요. 잠시 뒤 다시 시도해 주세요.") from None
        if user_key and (error.code in (401, 403) or error.status == "API_KEY_INVALID"):
            raise HTTPException(422, "Gemini API 키를 확인해 주세요.") from None
        if user_key and error.code == 400 and "API_KEY_INVALID" in str(error):
            raise HTTPException(422, "Gemini API 키를 확인해 주세요.") from None
        raise HTTPException(502, "Gemini에 연결할 수 없어요. 잠시 뒤 다시 시도해 주세요.") from None
    except Exception:
        raise HTTPException(502, "답변을 가져오지 못했어요. 잠시 뒤 다시 시도해 주세요.") from None
