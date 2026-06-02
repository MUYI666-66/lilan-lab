from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional


class MonitorTaskCreate(BaseModel):
    brand_id: str
    channel: str  # ecommerce | social | offline | live | tv
    platform: str  # taobao | douyin | xiaohongshu | weibo | jd | offline_photo | iptv
    keywords: list[str]
    frequency: str = "daily"  # hourly | daily | weekly | monthly
    config_json: Optional[dict] = None


class MonitorTaskUpdate(BaseModel):
    keywords: Optional[list[str]] = None
    frequency: Optional[str] = None
    status: Optional[str] = None
    config_json: Optional[dict] = None


class MonitorTaskOut(BaseModel):
    task_id: str
    brand_id: str
    channel: str
    platform: str
    keywords: list
    frequency: str
    status: str
    last_run_at: Optional[datetime] = None
    next_run_at: Optional[datetime] = None
    total_runs: int
    total_findings: int
    created_at: datetime

    model_config = {"from_attributes": True}


class MonitorResultOut(BaseModel):
    result_id: str
    task_id: str
    source_url: Optional[str] = None
    source_platform: Optional[str] = None
    content_type: Optional[str] = None
    ocr_text: Optional[str] = None
    logo_detected: str = "false"
    logo_match_score: Optional[float] = None
    aigc_flag: str = "false"
    aigc_score: Optional[float] = None
    violation_flag: str = "false"
    violation_type: Optional[str] = None
    severity: Optional[str] = None
    captured_at: datetime

    model_config = {"from_attributes": True}
