from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional


class ViolationCreate(BaseModel):
    result_id: str
    brand_id: str
    province_id: str
    violation_type: str
    title: str
    description: Optional[str] = None
    severity: str  # low | medium | high | critical
    channel: str
    platform: Optional[str] = None
    evidence_path: Optional[str] = None
    source_url: Optional[str] = None


class ViolationUpdate(BaseModel):
    status: Optional[str] = None
    severity: Optional[str] = None
    rectification_status: Optional[str] = None
    rectification_deadline: Optional[datetime] = None
    rectification_notes: Optional[str] = None


class ViolationOut(BaseModel):
    violation_id: str
    result_id: str
    brand_id: str
    province_id: str
    violation_type: str
    title: str
    description: Optional[str] = None
    severity: str
    channel: str
    platform: Optional[str] = None
    evidence_path: Optional[str] = None
    source_url: Optional[str] = None
    status: str
    rectification_status: str
    rectification_deadline: Optional[datetime] = None
    detection_json: Optional[dict] = None
    reported_at: datetime
    created_at: datetime

    model_config = {"from_attributes": True}
