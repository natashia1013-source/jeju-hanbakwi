from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from schemas import MythArea, MythKind


class MythAiInstruction(BaseModel):
    instruction: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=2000)]


class ModelStoryPatch(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str | None = None
    kind: MythKind | None = None
    hero: str | None = None
    place: str | None = None
    region: Literal["제주시", "서귀포시"] | None = None
    area: MythArea | None = None
    summary: str | None = None
    story: str | None = None
    keywords: list[str] | None = None
    caution: str | None = None


class ModelStoryAction(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: Literal["add", "update", "hide", "merge"]
    id: str
    fields: ModelStoryPatch | None = None
    keep_id: str | None = None


class ModelMythPlan(BaseModel):
    model_config = ConfigDict(extra="forbid")

    summary: str
    actions: list[ModelStoryAction]
    order: Literal["unchanged", "title", "kind_title"]


class MythAiChange(BaseModel):
    id: str
    before: dict | None
    after: dict
    keep_id: str | None = None


class MythAiApply(BaseModel):
    model_config = ConfigDict(extra="forbid")

    changes: list[MythAiChange] = Field(min_length=1, max_length=200)
    ticket: str = Field(max_length=96)


class MythAiPreview(BaseModel):
    summary: str
    changes: list[MythAiChange]
    ticket: str | None
