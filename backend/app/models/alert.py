import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, Text, ForeignKey, JSON
from app.database import Base


def gen_id() -> str:
    return uuid.uuid4().hex[:12]


class Alert(Base):
    __tablename__ = "alerts"

    alert_id = Column(String, primary_key=True, default=gen_id)
    province_id = Column(String, ForeignKey("provinces.province_id"), nullable=False)
    level = Column(String, nullable=False)  # blue | yellow | orange | red (4-tier)
    title = Column(String, nullable=False)
    description = Column(Text)
    violation_count = Column(String, default="0")
    high_severity_count = Column(String, default="0")
    triggered_by_json = Column(JSON)  # list of violation_ids
    status = Column(String, default="active")  # active | acknowledged | resolved
    acknowledged_at = Column(DateTime)
    resolved_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)


class QuarterlyReport(Base):
    __tablename__ = "quarterly_reports"

    report_id = Column(String, primary_key=True, default=gen_id)
    quarter = Column(String, nullable=False)  # 2026-Q3
    year = Column(String, nullable=False)
    title = Column(String, nullable=False)
    summary = Column(Text)
    total_violations = Column(String, default="0")
    resolved_count = Column(String, default="0")
    pending_count = Column(String, default="0")
    province_stats_json = Column(JSON)  # per-province breakdown
    channel_stats_json = Column(JSON)  # per-channel breakdown
    file_path = Column(String)  # generated PDF path
    status = Column(String, default="draft")  # draft | published | archived
    published_at = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)


class Rectification(Base):
    __tablename__ = "rectifications"

    rect_id = Column(String, primary_key=True, default=gen_id)
    violation_id = Column(String, ForeignKey("violations.violation_id"), nullable=False)
    action_required = Column(Text, nullable=False)
    deadline = Column(DateTime, nullable=False)
    assigned_to = Column(String, nullable=False)  # province_id
    status = Column(String, default="pending")  # pending | in_progress | submitted | verified | overdue
    evidence_before_path = Column(String)  # screenshot before fix
    evidence_after_path = Column(String)  # screenshot after fix
    verified_by = Column(String)
    verified_at = Column(DateTime)
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
