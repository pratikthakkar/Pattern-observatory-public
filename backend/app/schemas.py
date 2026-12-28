from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

from .guards import MAX_BODY, MAX_STATUS, MAX_TITLE, validate_payload


def _clean_text(value, field: str):
    if value is None:
        return value
    value = value.strip()
    if not value:
        raise ValueError(f"{field} must not be blank")
    return value


class RecordCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")
    title: str = Field(min_length=1, max_length=MAX_TITLE)
    status: str = Field(default="open", min_length=1, max_length=MAX_STATUS)
    score: float | None = Field(default=None, ge=0, le=100, allow_inf_nan=False)
    body: str = Field(default="", max_length=MAX_BODY)
    payload: dict[str, Any] = Field(default_factory=dict)

    @field_validator("title", "status")
    @classmethod
    def _strip(cls, v, info):
        return _clean_text(v, info.field_name)

    @field_validator("payload")
    @classmethod
    def _payload_guard(cls, v):
        return validate_payload(v)


class RecordPatch(BaseModel):
    """Partial update. Omit a field to leave it unchanged. Explicit null
    clears `score` only; null for any other field is a 422, not a silent no-op."""
    model_config = ConfigDict(extra="forbid")
    title: str | None = Field(default=None, min_length=1, max_length=MAX_TITLE)
    status: str | None = Field(default=None, min_length=1, max_length=MAX_STATUS)
    score: float | None = Field(default=None, ge=0, le=100, allow_inf_nan=False)
    body: str | None = Field(default=None, max_length=MAX_BODY)
    payload: dict[str, Any] | None = None

    @field_validator("title", "status")
    @classmethod
    def _strip(cls, v, info):
        return _clean_text(v, info.field_name)

    @field_validator("payload")
    @classmethod
    def _payload_guard(cls, v):
        return None if v is None else validate_payload(v)

    @model_validator(mode="after")
    def _reject_nulls(self):
        for field in self.model_fields_set:
            if field != "score" and getattr(self, field) is None:
                raise ValueError(
                    f"{field} must not be null; omit it to leave it unchanged "
                    "(only score can be cleared with null)")
        return self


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
