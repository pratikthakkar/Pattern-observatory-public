from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class RecordCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str = Field(min_length=1, max_length=300)
    status: str = Field(default="open", min_length=1, max_length=80)
    score: float | None = Field(default=None, ge=0, le=100)
    body: str = Field(default="", max_length=20000)
    payload: dict[str, Any] = Field(default_factory=dict)


class RecordPatch(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str | None = Field(default=None, min_length=1, max_length=300)
    status: str | None = Field(default=None, min_length=1, max_length=80)
    score: float | None = Field(default=None, ge=0, le=100)
    body: str | None = Field(default=None, max_length=20000)
    payload: dict[str, Any] | None = None


class RecordOut(RecordCreate):
    model_config = ConfigDict(from_attributes=True)
    id: str
    created_at: datetime
    updated_at: datetime


class RecordList(BaseModel):
    items: list[RecordOut]
    total: int
    limit: int
    offset: int
