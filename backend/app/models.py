import uuid
from datetime import datetime, timezone

from sqlalchemy import JSON, DateTime, Float, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column


def utcnow():
    return datetime.now(timezone.utc)


class Base(DeclarativeBase):
    pass


class RecordMixin:
    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title: Mapped[str] = mapped_column(String(300), nullable=False, index=True)
    status: Mapped[str] = mapped_column(String(80), nullable=False, default="open", index=True)
    score: Mapped[float | None] = mapped_column(Float, nullable=True)
    body: Mapped[str] = mapped_column(Text, nullable=False, default="")
    payload: Mapped[dict] = mapped_column(JSON, nullable=False, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False
    )


class Audit(RecordMixin, Base):
    __tablename__ = "audits"


class LedgerEntry(RecordMixin, Base):
    __tablename__ = "ledger_entries"


class PaperAudit(RecordMixin, Base):
    __tablename__ = "paper_audits"


class Experiment(RecordMixin, Base):
    __tablename__ = "experiments"


class CourseProgress(RecordMixin, Base):
    __tablename__ = "course_progress"


class ExpertRequest(RecordMixin, Base):
    __tablename__ = "expert_requests"


class MonetisationRequest(RecordMixin, Base):
    __tablename__ = "monetisation_requests"


# route slug -> model (all 7 CRUD resources, incl. monetisation-requests)
RESOURCES = {
    "audits": Audit,
    "ledger": LedgerEntry,
    "paper-audits": PaperAudit,
    "experiments": Experiment,
    "course-progress": CourseProgress,
    "expert-requests": ExpertRequest,
    "monetisation-requests": MonetisationRequest,
}
