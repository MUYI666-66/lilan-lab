from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File
from sqlalchemy.orm import Session
from typing import Optional
from pathlib import Path
import shutil
from app.database import get_db
from app.models.violation import Violation
from app.models.brand import Brand
from app.schemas.violation import ViolationCreate, ViolationUpdate, ViolationOut
from app.services.detection_service import DetectionService
from app.services.alert_service import AlertService
from app.config import settings

router = APIRouter(prefix="/api/violations", tags=["violations"])


@router.get("/", response_model=list[ViolationOut])
def list_violations(
    province_id: Optional[str] = Query(None),
    severity: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    rectification_status: Optional[str] = Query(None),
    limit: int = Query(50, le=200),
    db: Session = Depends(get_db),
):
    q = db.query(Violation)
    if province_id:
        q = q.filter(Violation.province_id == province_id)
    if severity:
        q = q.filter(Violation.severity == severity)
    if status:
        q = q.filter(Violation.status == status)
    if rectification_status:
        q = q.filter(Violation.rectification_status == rectification_status)
    return q.order_by(Violation.reported_at.desc()).limit(limit).all()


@router.get("/{violation_id}", response_model=ViolationOut)
def get_violation(violation_id: str, db: Session = Depends(get_db)):
    v = db.query(Violation).filter(Violation.violation_id == violation_id).first()
    if not v:
        raise HTTPException(404, "Violation not found")
    return v


@router.post("/", response_model=ViolationOut, status_code=201)
def create_violation(data: ViolationCreate, db: Session = Depends(get_db)):
    v = Violation(**data.model_dump())
    db.add(v)
    db.commit()
    db.refresh(v)
    return v


@router.put("/{violation_id}", response_model=ViolationOut)
def update_violation(violation_id: str, data: ViolationUpdate, db: Session = Depends(get_db)):
    v = db.query(Violation).filter(Violation.violation_id == violation_id).first()
    if not v:
        raise HTTPException(404, "Violation not found")
    for k, val in data.model_dump(exclude_unset=True).items():
        setattr(v, k, val)
    db.commit()
    db.refresh(v)
    return v


@router.post("/detect")
async def detect_violation(
    file: UploadFile = File(...),
    brand_id: str = Query(...),
    province_id: str = Query(...),
    db: Session = Depends(get_db),
):
    """Upload an image/video and run brand violation detection pipeline."""
    brand = db.query(Brand).filter(Brand.brand_id == brand_id).first()
    if not brand:
        raise HTTPException(404, "Brand not found")

    # Save uploaded file
    ext = Path(file.filename).suffix if file.filename else ".png"
    save_path = Path(settings.evidence_dir) / f"upload_{brand_id}_{province_id}{ext}"
    with open(save_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Run detection
    detector = DetectionService()
    keywords = [brand.name, brand.name_cn]
    result = detector.detect(str(save_path), keywords, brand.logo_hash)

    # Create violation if flagged
    if result.get("violation_flag"):
        violation = Violation(
            result_id="manual",
            brand_id=brand_id,
            province_id=province_id,
            violation_type=result.get("violation_type", "unknown"),
            title=f"{brand.name_cn} 品牌违规 - {result.get('violation_type', '未知类型')}",
            severity=result.get("severity", "low"),
            channel="offline",
            evidence_path=str(save_path),
            detection_json=result,
        )
        db.add(violation)
        db.commit()
        db.refresh(violation)

        # Regenerate alerts
        AlertService(db).generate_alerts()
        return {"violation": ViolationOut.model_validate(violation), "detection": result}

    return {"violation": None, "detection": result}
