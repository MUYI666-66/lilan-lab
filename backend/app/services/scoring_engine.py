"""
Province quarterly risk scoring engine.
Implements the formula from the technical proposal:
  省级季度风险分 = Σ(案件基础分 × 渠道系数 × 传播系数 × 复发系数) + 超期罚分
"""
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.violation import Violation
from app.models.alert import Rectification
from app.common.logging import get_logger

logger = get_logger(__name__)

# Case base scores
CASE_BASE_SCORES = {"critical": 100, "high": 60, "medium": 30, "low": 10}

# Channel coefficients (线下 > 电商 > 社媒)
CHANNEL_COEFFICIENTS = {
    "ecommerce": 1.2, "social": 1.0, "offline": 1.3, "live": 1.4, "tv": 1.1,
}

# Spread coefficients (based on exposure/interaction scale)
SPREAD_COEFFICIENTS = {1: 1.0, 2: 1.2, 3: 1.5}  # default=1.0 if unknown

# Recurrence coefficient: 1.5 if same violation within 60 days
RECURRENCE_COEFFICIENT = 1.5
RECURRENCE_WINDOW_DAYS = 60

# Penalty scores
OVERDUE_PENALTY = 20       # per overdue rectification
RECHECK_FAIL_PENALTY = 15  # per failed recheck

# Province quarterly risk level thresholds
PROVINCE_THRESHOLDS = {
    "red": 300,     # ≥ 300 or any critical case
    "orange": 180,  # 180-299 or high cases ≥ 3
    "yellow": 80,   # 80-179
    # below 80 = green
}

# Dual-threshold strategy for detection
LOGO_MATCH_AUTO_PASS = 0.92
LOGO_MATCH_REVIEW_MIN = 0.82
OCR_CONFIDENCE_AUTO = 0.85
OCR_CONFIDENCE_REVIEW_MIN = 0.70
TEXT_RISK_AUTO = 0.80
TEXT_RISK_REVIEW_MIN = 0.60
FINAL_RISK_AUTO_PASS = 0.85
FINAL_RISK_REVIEW_MIN = 0.65

# Final risk score formula weights
# final_risk = 0.35*logo + 0.20*approved_diff + 0.20*text_risk + 0.15*channel + 0.10*recurrence
RISK_WEIGHTS = {
    "logo_match": 0.35,
    "approved_diff": 0.20,
    "text_risk": 0.20,
    "channel_weight": 0.15,
    "recurrence": 0.10,
}

# Five violation types from the proposal
VIOLATION_TYPES = {
    "logo_impersonation": {"label": "标识冒用", "base_severity": "critical"},
    "logo_distortion": {"label": "标识变形或错用", "base_severity": "high"},
    "fake_authorization": {"label": "伪造授权/官方身份", "base_severity": "critical"},
    "ad_law_risk": {"label": "广告法风险表述", "base_severity": "high"},
    "offline_deviation": {"label": "线下标准执行偏差", "base_severity": "medium"},
}

# Ad Law compliance keyword dictionary (3 categories)
AD_LAW_KEYWORDS = {
    "false_misleading": [
        "虚假", "误导", "欺骗", "伪造数据", "虚构", "不实",
        "假冒", "冒充", "山寨", "高仿",
    ],
    "absolute_claims": [
        "国家级", "最高级", "最佳", "最好", "第一", "唯一",
        "绝对", "顶级", "极品", "万能", "100%", "百分百",
        "全网第一", "全球第一", "全国第一",
    ],
    "ad_identifiability": [
        "种草", "安利", "亲测", "推荐", "必买", "必入",
        "限时抢购", "手慢无", "最后一波",
        # These aren't violations per se, but trigger ad identifiability review
    ],
}


def calculate_case_score(severity: str, channel: str, spread_level: int = 1,
                         is_recurrence: bool = False) -> float:
    """Calculate single case score using the formula."""
    base = CASE_BASE_SCORES.get(severity, 10)
    channel_coef = CHANNEL_COEFFICIENTS.get(channel, 1.0)
    spread_coef = SPREAD_COEFFICIENTS.get(spread_level, 1.0)
    recurrence_coef = RECURRENCE_COEFFICIENT if is_recurrence else 1.0
    return base * channel_coef * spread_coef * recurrence_coef


def check_recurrence(violation: Violation, db: Session) -> bool:
    """Check if same violation type on same channel occurred within 60 days."""
    cutoff = violation.reported_at - timedelta(days=RECURRENCE_WINDOW_DAYS)
    count = db.query(func.count(Violation.violation_id)).filter(
        Violation.brand_id == violation.brand_id,
        Violation.violation_type == violation.violation_type,
        Violation.channel == violation.channel,
        Violation.reported_at >= cutoff,
        Violation.violation_id != violation.violation_id,
    ).scalar()
    return (count or 0) > 0


def calculate_province_quarterly_score(province_id: str, db: Session,
                                       quarter_start: datetime = None,
                                       quarter_end: datetime = None) -> dict:
    """Calculate province quarterly risk score with full formula."""
    violations = db.query(Violation).filter(
        Violation.province_id == province_id,
        Violation.status.in_(["confirmed", "under_review"]),
    )
    if quarter_start:
        violations = violations.filter(Violation.reported_at >= quarter_start)
    if quarter_end:
        violations = violations.filter(Violation.reported_at < quarter_end)

    violations = violations.all()

    total_score = 0.0
    case_details = []
    high_critical_count = 0
    has_critical = False

    for v in violations:
        is_recur = check_recurrence(v, db)
        case_score = calculate_case_score(v.severity, v.channel, 1, is_recur)
        total_score += case_score
        case_details.append({
            "violation_id": v.violation_id,
            "severity": v.severity,
            "channel": v.channel,
            "case_score": round(case_score, 1),
            "recurrence": is_recur,
        })
        if v.severity in ("high", "critical"):
            high_critical_count += 1
        if v.severity == "critical":
            has_critical = True

    # Add overdue penalties
    overdues = db.query(Rectification).filter(
        Rectification.assigned_to == province_id,
        Rectification.status == "overdue",
    ).count()
    total_score += overdues * OVERDUE_PENALTY

    # Add recheck fail penalties
    fail_count = db.query(Rectification).filter(
        Rectification.assigned_to == province_id,
        Rectification.status == "pending",
        Rectification.deadline < datetime.utcnow(),
    ).count()
    total_score += fail_count * RECHECK_FAIL_PENALTY

    # Determine level
    if has_critical or total_score >= PROVINCE_THRESHOLDS["red"]:
        level = "red"
    elif total_score >= PROVINCE_THRESHOLDS["orange"] or high_critical_count >= 3:
        level = "orange"
    elif total_score >= PROVINCE_THRESHOLDS["yellow"]:
        level = "yellow"
    else:
        level = "green" if total_score < 80 or (total_score == 0 and len(violations) == 0) else "yellow"

    return {
        "province_id": province_id,
        "total_score": round(total_score, 1),
        "level": level,
        "case_count": len(violations),
        "high_critical_count": high_critical_count,
        "has_critical": has_critical,
        "overdue_penalties": overdues * OVERDUE_PENALTY,
        "recheck_fail_penalties": fail_count * RECHECK_FAIL_PENALTY,
        "case_details": case_details,
    }


def compute_final_risk_score(logo_score: float, approved_diff: float,
                             text_risk: float, channel: str,
                             recurrence: bool) -> dict:
    """Compute final risk score using the weighted formula."""
    channel_weight = CHANNEL_COEFFICIENTS.get(channel, 1.0) / 1.5  # normalize to [0,1]
    recurrence_val = 1.0 if recurrence else 0.0

    final = (
        RISK_WEIGHTS["logo_match"] * (1.0 - logo_score) +  # invert: low match = high risk
        RISK_WEIGHTS["approved_diff"] * approved_diff +
        RISK_WEIGHTS["text_risk"] * text_risk +
        RISK_WEIGHTS["channel_weight"] * channel_weight +
        RISK_WEIGHTS["recurrence"] * recurrence_val
    )

    if final >= FINAL_RISK_AUTO_PASS:
        verdict = "auto_violation"
    elif final >= FINAL_RISK_REVIEW_MIN:
        verdict = "needs_review"
    else:
        verdict = "auto_pass"

    return {
        "final_risk_score": round(final, 4),
        "verdict": verdict,
        "components": {
            "logo_match_contribution": round(RISK_WEIGHTS["logo_match"] * (1.0 - logo_score), 4),
            "approved_diff_contribution": round(RISK_WEIGHTS["approved_diff"] * approved_diff, 4),
            "text_risk_contribution": round(RISK_WEIGHTS["text_risk"] * text_risk, 4),
            "channel_contribution": round(RISK_WEIGHTS["channel_weight"] * channel_weight, 4),
            "recurrence_contribution": round(RISK_WEIGHTS["recurrence"] * recurrence_val, 4),
        },
    }
