import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, Text, ForeignKey, JSON
from app.database import Base


def gen_id() -> str:
    return uuid.uuid4().hex[:12]


class Violation(Base):
    __tablename__ = "violations"

    violation_id = Column(String, primary_key=True, default=gen_id)
    result_id = Column(String, nullable=False)  # FK to monitor_results or "manual"
    brand_id = Column(String, ForeignKey("brands.brand_id"), nullable=False)
    province_id = Column(String, ForeignKey("provinces.province_id"), nullable=False)
    violation_type = Column(String, nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text)
    severity = Column(String, nullable=False)  # low | medium | high | critical
    channel = Column(String, nullable=False)  # ecommerce | social | offline | live | tv
    platform = Column(String)
    evidence_path = Column(String)  # screenshot path
    source_url = Column(String)
    status = Column(String, default="confirmed")  # detected | under_review | confirmed | dismissed
    detection_json = Column(JSON)  # detection details

    # Rectification tracking
    rectification_status = Column(String, default="pending")  # pending | in_progress | completed | verified
    rectification_deadline = Column(DateTime)
    rectification_notes = Column(Text)

    reported_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
