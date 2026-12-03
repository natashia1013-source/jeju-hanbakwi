from typing import Literal

from pydantic import BaseModel, Field, StringConstraints, model_validator
from typing_extensions import Annotated


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    text: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=9)

    @model_validator(mode="after")
    def check_order(self):
        if len(self.messages) % 2 == 0 or any(
            message.role != ("user" if index % 2 == 0 else "assistant")
            for index, message in enumerate(self.messages)
        ):
            raise ValueError("사용자 질문으로 시작하고 끝나는 대화를 보내 주세요.")
        return self


class ChatCard(BaseModel):
    kind: Literal["myth", "spot", "package"]
    id: str
    title: str
    summary: str
    url: str


class ChatDay(BaseModel):
    day: int
    spots: list[ChatCard]


class ChatPackage(ChatCard):
    theme: str
    itinerary: list[ChatDay]


class ChatReply(BaseModel):
    answer: str
    cards: list[ChatCard]
    itinerary: list[ChatDay]
