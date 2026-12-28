"""Initial tables (mirrors app.models; create_all also works for local dev)."""
from alembic import op
import sqlalchemy as sa

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

TABLES = ["audits", "ledger_entries", "paper_audits", "experiments",
          "course_progress", "expert_requests", "monetisation_requests"]


def upgrade() -> None:
    for name in TABLES:
        op.create_table(
            name,
            sa.Column("id", sa.String(36), primary_key=True),
            sa.Column("title", sa.String(300), nullable=False),
            sa.Column("status", sa.String(80), nullable=False),
            sa.Column("score", sa.Float(), nullable=True),
            sa.Column("body", sa.Text(), nullable=False),
            sa.Column("payload", sa.JSON(), nullable=False),
            sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
            sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        )
        op.create_index(f"ix_{name}_title", name, ["title"])
        op.create_index(f"ix_{name}_status", name, ["status"])


def downgrade() -> None:
    for name in reversed(TABLES):
        op.drop_table(name)
