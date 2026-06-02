"""
Alert service: generates tiered warnings per province based on the scoring formula.
Uses scoring_engine for formula-based risk calculation.
"""
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.violation import Violation
from app.models.alert import Alert, Rectification
from app.models.province import Province
from app.services.scoring_engine import (
    calculate_province_quarterly_score,
    calculate_case_score,
    PROVINCE_THRESHOLDS,
    OVERDUE_PENALTY,
    RECHECK_FAIL_PENALTY,
)


class AlertService:
    """Generates and manages tiered province alerts using the scoring formula."""

    ALERT_TIERS = {
        "red": {"label": "红色预警", "desc": "风险分≥300或存在严重违规"},
        "orange": {"label": "橙色预警", "desc": "风险分180-299或高风险案件≥3"},
        "yellow": {"label": "黄色预警", "desc": "风险分80-179"},
        "green": {"label": "绿色（正常）", "desc": "风险分<80"},
    }

    def __init__(self, db: Session):
        self.db = db

    def calculate_province_risk(self, province_id: str) -> dict:
        """Calculate risk score and tier for a province using the scoring formula."""
        # Use the scoring engine's quarterly calculation (no date filter = all active)
        score_result = calculate_province_quarterly_score(province_id, self.db)

        return {
            "province_id": province_id,
            "total_score": score_result["total_score"],
            "total_violations": score_result["case_count"],
            "high_critical_count": score_result["high_critical_count"],
            "has_critical": score_result["has_critical"],
            "pending_rectifications": 0,  # calculated below
            "current_tier": score_result["level"],
            "overdue_penalties": score_result["overdue_penalties"],
            "recheck_fail_penalties": score_result["recheck_fail_penalties"],
            "case_details": score_result["case_details"],
        }

    def generate_alerts(self) -> list[Alert]:
        """Generate alerts for all provinces that exceed thresholds."""
        provinces = self.db.query(Province).all()
        new_alerts = []

        for province in provinces:
            risk = self.calculate_province_risk(province.province_id)
            tier = risk["current_tier"]

            # Update province risk level
            if province.risk_level != tier:
                province.risk_level = tier

            # Skip green (no alert needed)
            if tier == "green" or tier is None:
                continue

            # Check if alert already exists for this level and is still active
            existing = (
                self.db.query(Alert)
                .filter(
                    Alert.province_id == province.province_id,
                    Alert.level == tier,
                    Alert.status == "active",
                )
                .first()
            )
            if existing:
                existing.violation_count = str(risk["total_violations"])
                existing.high_severity_count = str(risk["high_critical_count"])
                existing.triggered_by_json = {
                    "total_score": risk["total_score"],
                    "case_details": risk["case_details"],
                }
                continue

            alert = Alert(
                province_id=province.province_id,
                level=tier,
                title=f"[{self.ALERT_TIERS[tier]['label']}] {province.name} 品牌违规风险",
                description=f"风险分: {risk['total_score']}, 案件数: {risk['total_violations']}, "
                f"高危案件: {risk['high_critical_count']}",
                violation_count=str(risk["total_violations"]),
                high_severity_count=str(risk["high_critical_count"]),
                triggered_by_json={
                    "total_score": risk["total_score"],
                    "case_details": risk["case_details"],
                },
            )
            self.db.add(alert)
            new_alerts.append(alert)

        self.db.commit()
        return new_alerts

    def acknowledge_alert(self, alert_id: str) -> Alert:
        alert = self.db.query(Alert).filter(Alert.alert_id == alert_id).first()
        if alert:
            alert.status = "acknowledged"
            alert.acknowledged_at = datetime.utcnow()
            self.db.commit()
        return alert

    def resolve_alert(self, alert_id: str) -> Alert:
        alert = self.db.query(Alert).filter(Alert.alert_id == alert_id).first()
        if alert:
            alert.status = "resolved"
            alert.resolved_at = datetime.utcnow()
            self.db.commit()
        return alert
