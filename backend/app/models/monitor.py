import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, Text, ForeignKey, Integer, JSON
from sqlalchemy.orm import relationship
from app.database import Base


def gen_id() -> str:
    return uuid.uuid4().hex[:12]


class MonitorTask(Base):
    __tablename__ = "monitor_tasks"

    task_id = Column(String, primary_key=True, default=gen_id)
    brand_id = Column(String, ForeignKey("brands.brand_id"), nullable=False)
    channel = Column(String, nullable=False)  # ecommerce | social | offline | live | tv
    platform = Column(String, nullable=False)  # taobao | douyin | xiaohongshu | weibo | jd | offline_photo
    keywords = Column(JSON, nullable=False)  # ["品牌名", "变体1", ...]
    frequency = Column(String, default="daily")  # hourly | daily | weekly | monthly
    status = Column(String, default="active")  # active | paused | completed
    last_run_at = Column(DateTime)
    next_run_at = Column(DateTime)
    total_runs = Column(Integer, default=0)
    total_findings = Column(Integer, default=0)
    config_json = Column(JSON)  # platform-specific config
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    results = relationship("MonitorResult", back_populates="task", cascade="all, delete-orphan")


class MonitorResult(Base):
    __tablename__ = "monitor_results"

    result_id = Column(String, primary_key=True, default=gen_id)
    task_id = Column(String, ForeignKey("monitor_tasks.task_id"), nullable=False)
    source_url = Column(String)
    source_platform = Column(String)
    content_type = Column(String)  # image | video | text | live_stream
    raw_file_path = Column(String)  # downloaded screenshot/video
    ocr_text = Column(Text)  # extracted text via OCR
    logo_detected = Column(String, default="false")
    logo_match_score = Column(Float)  # 0-1 similarity to official logo
    aigc_flag = Column(String, default="false")
    aigc_score = Column(Float)
    violation_flag = Column(String, default="false")
    violation_type = Column(String)  # logo_misuse | color_distortion | font_wrong | unauthorized_use | aigc_fake
    severity = Column(String)  # low | medium | high | critical
    raw_data_json = Column(JSON)  # full detection output
    captured_at = Column(DateTime, default=datetime.utcnow)

    task = relationship("MonitorTask", back_populates="results")
