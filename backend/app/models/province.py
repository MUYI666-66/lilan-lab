import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime
from app.database import Base


def gen_id() -> str:
    return uuid.uuid4().hex[:12]


class Province(Base):
    __tablename__ = "provinces"

    province_id = Column(String, primary_key=True, default=gen_id)
    name = Column(String, nullable=False, unique=True)
    code = Column(String, nullable=False, unique=True)  # e.g. BJ/SH/GD
    region = Column(String)  # 华东/华南/华北/华中/西南/西北/东北
    risk_level = Column(String, default="low")  # low | medium | high | critical
    contact_name = Column(String)
    contact_phone = Column(String)
    contact_email = Column(String)
    active_violations = Column(String, default="0")  # cached count
    last_report_date = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
