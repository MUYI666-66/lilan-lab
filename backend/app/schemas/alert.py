from datetime import datetime
from pydantic import BaseModel
from typing import Optional


class AlertOut(BaseModel):
    alert_id: str
    province_id: str
    level: str  # blue | yellow | orange | red
    title: str
    description: Optional[str] = None
    violation_count: str
    high_severity_count: str
    triggered_by_json: Optional[dict] = None
    status: str  # active | acknowledged | resolved
    created_at: datetime
    resolved_at: Optional[datetime] = None

    model_config = {"from_attributes": True}


class QuarterlyReportOut(BaseModel):
    report_id: str
    quarter: str
    year: str
    title: str
    summary: Optional[str] = None
    total_violations: str
    resolved_count: str
    pending_count: str
    province_stats_json: Optional[dict] = None
    channel_stats_json: Optional[dict] = None
    file_path: Optional[str] = None
    status: str
    published_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class RectificationCreate(BaseModel):
    violation_id: str
    action_required: str
    deadline: datetime
    assigned_to: str


class RectificationOut(BaseModel):
    rect_id: str
    violation_id: str
    action_required: str
    deadline: datetime
    assigned_to: str
    status: str
    evidence_before_path: Optional[str] = None
    evidence_after_path: Optional[str] = None
    verified_at: Optional[datetime] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class DashboardStatsOut(BaseModel):
    total_violations: int
    pending_rectifications: int
    active_alerts: int
    monitored_platforms: int
    province_breakdown: list[dict]
    channel_breakdown: list[dict]
    severity_breakdown: list[dict]
    recent_violations: list[dict]
    trend_data: list[dict]


class ProvinceOut(BaseModel):
    province_id: str
    name: str
    code: str
    region: Optional[str] = None
    risk_level: str
    active_violations: str
    last_report_date: Optional[datetime] = None

    model_config = {"from_attributes": True}
