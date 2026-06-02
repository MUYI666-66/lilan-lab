"""
Report service: generates quarterly reports with violation statistics.
"""
from datetime import datetime
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.violation import Violation
from app.models.alert import Alert, QuarterlyReport
from app.models.province import Province


class ReportService:
    """Generates quarterly brand violation reports."""

    def __init__(self, db: Session):
        self.db = db

    def generate_quarterly_report(self, year: str, quarter: str) -> QuarterlyReport:
        """Generate a quarterly report with full statistics."""
        q_map = {"Q1": (1, 3), "Q2": (4, 6), "Q3": (7, 9), "Q4": (10, 12)}
        start_month, end_month = q_map.get(quarter, (1, 12))

        start_date = datetime(int(year), start_month, 1)
        end_month_date = min(datetime(int(year), end_month + 1, 1) if end_month < 12
                             else datetime(int(year) + 1, 1, 1),
                             datetime.utcnow())

        # Violations in quarter
        violations = (
            self.db.query(Violation)
            .filter(Violation.reported_at >= start_date, Violation.reported_at < end_month_date)
            .all()
        )

        total = len(violations)
        resolved = sum(1 for v in violations if v.rectification_status in ("completed", "verified"))
        pending = sum(1 for v in violations if v.rectification_status in ("pending", "in_progress"))

        # Per-province breakdown (enrich with province name and tier)
        province_map = {p.province_id: p for p in self.db.query(Province).all()}
        province_stats = {}
        for v in violations:
            prov = province_stats.setdefault(v.province_id, {
                "total": 0, "high": 0, "critical": 0, "resolved": 0,
                "name": "", "code": "", "tier": "",
            })
            prov["total"] += 1
            if v.severity == "high":
                prov["high"] += 1
            elif v.severity == "critical":
                prov["critical"] += 1
            if v.rectification_status in ("completed", "verified"):
                prov["resolved"] += 1

        # Fill in province names and tiers
        for pid, ps in province_stats.items():
            p = province_map.get(pid)
            if p:
                ps["name"] = p.name
                ps["code"] = p.code
                ps["tier"] = p.risk_level

        # Per-channel breakdown
        channel_stats = {}
        for v in violations:
            ch = channel_stats.setdefault(v.channel, {"total": 0, "high_critical": 0})
            ch["total"] += 1
            if v.severity in ("high", "critical"):
                ch["high_critical"] += 1

        report = QuarterlyReport(
            quarter=f"{year}-{quarter}",
            year=year,
            title=f"品牌违规使用情况通报 — {year}年第{quarter.replace('Q', '')}季度",
            summary=f"本季度共发现{total}起品牌违规使用事件，已整改{resolved}起，待整改{pending}起。",
            total_violations=str(total),
            resolved_count=str(resolved),
            pending_count=str(pending),
            province_stats_json=province_stats,
            channel_stats_json=channel_stats,
            status="draft",
        )
        self.db.add(report)
        self.db.commit()
        return report

    def publish_report(self, report_id: str) -> QuarterlyReport:
        """Publish a quarterly report."""
        report = self.db.query(QuarterlyReport).filter(
            QuarterlyReport.report_id == report_id
        ).first()
        if report:
            report.status = "published"
            report.published_at = datetime.utcnow()

            # Update all provinces' last_report_date
            self.db.query(Province).update({"last_report_date": datetime.utcnow()})
            self.db.commit()
        return report

    def get_dashboard_stats(self) -> dict:
        """Get real-time dashboard statistics."""
        total_violations = self.db.query(func.count(Violation.violation_id)).scalar() or 0
        pending_rect = (
            self.db.query(func.count(Violation.violation_id))
            .filter(Violation.rectification_status.in_(["pending", "in_progress"]))
            .scalar() or 0
        )
        active_alerts = (
            self.db.query(func.count(Alert.alert_id))
            .filter(Alert.status == "active")
            .scalar() or 0
        )

        # Province breakdown
        province_results = (
            self.db.query(
                Province.name,
                Province.code,
                Province.risk_level,
                func.count(Violation.violation_id).label("cnt"),
            )
            .outerjoin(Violation, Province.province_id == Violation.province_id)
            .group_by(Province.province_id)
            .all()
        )
        province_breakdown = [
            {"name": r.name, "code": r.code, "risk": r.risk_level, "violations": r.cnt}
            for r in province_results
        ]

        # Severity breakdown
        sev_results = (
            self.db.query(Violation.severity, func.count(Violation.violation_id))
            .group_by(Violation.severity)
            .all()
        )
        severity_breakdown = [
            {"severity": s, "count": c} for s, c in sev_results
        ]

        # Channel breakdown with real data
        ch_results = (
            self.db.query(Violation.channel, func.count(Violation.violation_id))
            .group_by(Violation.channel)
            .all()
        )
        channel_map = dict(ch_results)
        channel_breakdown = [
            {"channel": ch, "count": channel_map.get(ch, 0)}
            for ch in ["ecommerce", "social", "offline", "live", "tv"]
        ]

        # Recent violations (last 10)
        recent = (
            self.db.query(Violation)
            .order_by(Violation.created_at.desc())
            .limit(10)
            .all()
        )
        recent_list = [
            {
                "id": v.violation_id,
                "title": v.title,
                "severity": v.severity,
                "channel": v.channel,
                "status": v.rectification_status,
                "date": v.created_at.isoformat() if v.created_at else None,
            }
            for v in recent
        ]

        # Active platforms count
        active_platforms = (
            self.db.query(func.count(func.distinct(Violation.platform)))
            .filter(Violation.platform.isnot(None))
            .scalar() or 0
        )

        return {
            "total_violations": total_violations,
            "pending_rectifications": pending_rect,
            "active_alerts": active_alerts,
            "monitored_platforms": max(active_platforms, 1),
            "province_breakdown": province_breakdown,
            "severity_breakdown": severity_breakdown,
            "channel_breakdown": channel_breakdown,
            "recent_violations": recent_list,
            "trend_data": [],
        }
