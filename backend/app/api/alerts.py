import os
from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.models.alert import Alert, QuarterlyReport, Rectification
from app.models.province import Province
from app.models.violation import Violation
from app.schemas.alert import (
    AlertOut, QuarterlyReportOut, RectificationCreate, RectificationOut,
    DashboardStatsOut, ProvinceOut,
)
from app.services.alert_service import AlertService
from app.services.report_service import ReportService
from app.services.kpi_service import KpiService
from app.services.pdf_report import save_html_report, try_generate_pdf

router = APIRouter(tags=["alerts & reports"])


# ===== Alerts =====
@router.get("/api/alerts", response_model=list[AlertOut])
def list_alerts(
    level: Optional[str] = Query(None),
    status: Optional[str] = Query("active"),
    province_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Alert)
    if level:
        q = q.filter(Alert.level == level)
    if status:
        q = q.filter(Alert.status == status)
    if province_id:
        q = q.filter(Alert.province_id == province_id)
    return q.order_by(Alert.created_at.desc()).all()


@router.post("/api/alerts/generate", response_model=list[AlertOut])
def generate_alerts(db: Session = Depends(get_db)):
    """Regenerate all province alerts."""
    alerts = AlertService(db).generate_alerts()
    return alerts


@router.put("/api/alerts/{alert_id}/acknowledge", response_model=AlertOut)
def acknowledge_alert(alert_id: str, db: Session = Depends(get_db)):
    alert = AlertService(db).acknowledge_alert(alert_id)
    if not alert:
        raise HTTPException(404, "Alert not found")
    return alert


@router.put("/api/alerts/{alert_id}/resolve", response_model=AlertOut)
def resolve_alert(alert_id: str, db: Session = Depends(get_db)):
    alert = AlertService(db).resolve_alert(alert_id)
    if not alert:
        raise HTTPException(404, "Alert not found")
    return alert


# ===== Provinces =====
@router.get("/api/provinces", response_model=list[ProvinceOut])
def list_provinces(risk_level: Optional[str] = Query(None), db: Session = Depends(get_db)):
    q = db.query(Province)
    if risk_level:
        q = q.filter(Province.risk_level == risk_level)
    return q.all()


# ===== Quarterly Reports =====
@router.get("/api/reports", response_model=list[QuarterlyReportOut])
def list_reports(
    year: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(QuarterlyReport)
    if year:
        q = q.filter(QuarterlyReport.year == year)
    if status:
        q = q.filter(QuarterlyReport.status == status)
    return q.order_by(QuarterlyReport.created_at.desc()).all()


@router.post("/api/reports/generate", response_model=QuarterlyReportOut, status_code=201)
def generate_report(
    year: str = Query(...),
    quarter: str = Query(...),  # Q1/Q2/Q3/Q4
    db: Session = Depends(get_db),
):
    report = ReportService(db).generate_quarterly_report(year, quarter)

    # Also generate HTML report
    try:
        data = {
            "title": report.title,
            "quarter": report.quarter,
            "summary": report.summary,
            "total_violations": report.total_violations,
            "resolved_count": report.resolved_count,
            "pending_count": report.pending_count,
            "province_stats_json": report.province_stats_json,
            "channel_stats_json": report.channel_stats_json,
        }
        html_path = save_html_report(data)
        report.file_path = html_path
        db.commit()
    except Exception as e:
        pass  # Don't fail report creation if HTML generation fails

    return report


@router.put("/api/reports/{report_id}/publish", response_model=QuarterlyReportOut)
def publish_report(report_id: str, db: Session = Depends(get_db)):
    report = ReportService(db).publish_report(report_id)
    if not report:
        raise HTTPException(404, "Report not found")

    # Try to generate PDF
    if report.file_path:
        try:
            pdf_path = try_generate_pdf(report.file_path)
            if pdf_path:
                report.file_path = pdf_path
                db.commit()
        except Exception:
            pass

    return report


# ===== Rectifications =====
@router.post("/api/rectifications", response_model=RectificationOut, status_code=201)
def create_rectification(data: RectificationCreate, db: Session = Depends(get_db)):
    r = Rectification(**data.model_dump())
    db.add(r)
    db.commit()
    db.refresh(r)
    return r


@router.get("/api/rectifications", response_model=list[RectificationOut])
def list_rectifications(
    status: Optional[str] = Query(None),
    assigned_to: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Rectification)
    if status:
        q = q.filter(Rectification.status == status)
    if assigned_to:
        q = q.filter(Rectification.assigned_to == assigned_to)
    return q.order_by(Rectification.deadline).all()


@router.put("/api/rectifications/{rect_id}/verify", response_model=RectificationOut)
def verify_rectification(rect_id: str, verified_by: str = Query(...), db: Session = Depends(get_db)):
    r = db.query(Rectification).filter(Rectification.rect_id == rect_id).first()
    if not r:
        raise HTTPException(404, "Rectification not found")
    r.status = "verified"
    r.verified_by = verified_by
    from datetime import datetime
    r.verified_at = datetime.utcnow()
    db.commit()
    db.refresh(r)

    # Also update linked violation
    v = db.query(Violation).filter(Violation.violation_id == r.violation_id).first()
    if v:
        v.rectification_status = "verified"
        db.commit()

    return r


@router.get("/api/reports/{report_id}/download")
def download_report(report_id: str, db: Session = Depends(get_db)):
    """Download the generated PDF report file."""
    report = db.query(QuarterlyReport).filter(QuarterlyReport.report_id == report_id).first()
    if not report:
        raise HTTPException(404, "Report not found")
    if not report.file_path or not os.path.exists(report.file_path):
        raise HTTPException(404, "PDF file not found — please publish the report first")
    filename = f"{report.title}_{report.quarter}.pdf"
    return FileResponse(report.file_path, media_type="application/pdf", filename=filename)


# ===== KPIs =====
@router.get("/api/kpis")
def get_kpis(db: Session = Depends(get_db)):
    """Return all 9 operational KPIs."""
    return KpiService(db).get_all_kpis()


# ===== Dashboard =====
@router.get("/api/dashboard", response_model=DashboardStatsOut)
def get_dashboard(db: Session = Depends(get_db)):
    return ReportService(db).get_dashboard_stats()
