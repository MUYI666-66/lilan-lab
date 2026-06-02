"""
Core detection service: orchestrates OCR, logo comparison, AIGC checks and
ad-law keyword scanning to classify brand violations.

Uses dual-threshold strategy and 5-tier violation classification from scoring_engine.
"""
import re
from pathlib import Path
from app.integrations.ocr_client import OcrClient
from app.integrations.aigc_client import AigcClient
from app.config import settings
from app.services.scoring_engine import (
    VIOLATION_TYPES,
    AD_LAW_KEYWORDS,
    LOGO_MATCH_AUTO_PASS,
    LOGO_MATCH_REVIEW_MIN,
    OCR_CONFIDENCE_AUTO,
    OCR_CONFIDENCE_REVIEW_MIN,
    TEXT_RISK_AUTO,
    TEXT_RISK_REVIEW_MIN,
    FINAL_RISK_AUTO_PASS,
    FINAL_RISK_REVIEW_MIN,
    compute_final_risk_score,
)


class DetectionService:
    """Runs the multi-stage brand violation detection pipeline."""

    def __init__(self):
        self.ocr = OcrClient()
        self.aigc = AigcClient()

    def detect(self, file_path: str, brand_keywords: list[str],
               official_logo_hash: str = None) -> dict:
        """
        Run full detection pipeline on an image/video file.

        Pipeline stages:
          1. OCR text extraction + ad-law keyword scan
          2. AIGC/deepfake check
          3. Logo similarity (via CLIP embedding)
          4. Final risk score + dual-threshold verdict
        """
        path = Path(file_path)
        result = {
            "file": str(path),
            "ocr_text": "",
            "ocr_confidence": 0.0,
            "brand_keywords_found": [],
            "ad_law_flags": [],
            "logo_detected": False,
            "logo_match_score": 0.0,
            "aigc_flag": False,
            "aigc_score": 0.0,
            "deepfake_score": 0.0,
            "text_risk_score": 0.0,
            "approved_material_diff": 0.0,
            "violation_flag": False,
            "violation_type": None,
            "violation_label": None,
            "severity": None,
            "verdict": "auto_pass",
            "verdict_reason": "",
            "details": {},
        }

        # ── Stage 1: OCR text extraction + ad-law keyword scan ──
        if path.suffix.lower() in (".png", ".jpg", ".jpeg", ".bmp", ".webp"):
            ocr_result = self.ocr.extract_text(str(path))
            result["ocr_text"] = ocr_result.get("text", "")
            result["ocr_confidence"] = ocr_result.get("confidence", 0.0)
            result["brand_keywords_found"] = self.ocr.find_brand_keywords(
                result["ocr_text"], brand_keywords
            )

        # ── Stage 1b: Ad-law keyword scan ──
        result["ad_law_flags"] = self._scan_ad_law_keywords(result["ocr_text"])
        if result["ad_law_flags"]:
            result["text_risk_score"] = self._compute_text_risk(result["ad_law_flags"])

        # ── Stage 2: AIGC/deepfake compliance check ──
        if settings.aigc_api_url:
            try:
                aigc_result = self.aigc.check_brand_compliance(
                    str(path), brand_keywords
                )
                result["aigc_score"] = aigc_result.get("aigc_score", 0)
                result["deepfake_score"] = aigc_result.get("deepfake_score", 0)
                result["aigc_flag"] = aigc_result.get("aigc_score", 0) > 0.65
                result["approved_material_diff"] = aigc_result.get("material_diff", 0.0)
                result["details"]["aigc"] = aigc_result
            except Exception:
                pass

        # ── Stage 3: Logo similarity assessment ──
        if result.get("details", {}).get("aigc", {}).get("logo_similarity"):
            result["logo_match_score"] = result["details"]["aigc"]["logo_similarity"]
            result["logo_detected"] = result["logo_match_score"] >= LOGO_MATCH_REVIEW_MIN

        # ── Stage 4: Final risk scoring (dual-threshold) ──
        result = self._apply_dual_threshold(result)

        return result

    # ── Ad-law keyword scanner ──
    def _scan_ad_law_keywords(self, text: str) -> list[dict]:
        """Scan text for ad-law compliance keywords."""
        if not text:
            return []
        flags = []
        for category, keywords in AD_LAW_KEYWORDS.items():
            for kw in keywords:
                if kw in text:
                    flags.append({"category": category, "keyword": kw})
        return flags

    def _compute_text_risk(self, ad_law_flags: list[dict]) -> float:
        """Compute text risk score from ad-law keyword matches."""
        if not ad_law_flags:
            return 0.0
        scores = {
            "false_misleading": 0.85,
            "absolute_claims": 0.70,
            "ad_identifiability": 0.40,
        }
        # Take the max risk score from matched categories
        max_score = 0.0
        for flag in ad_law_flags:
            cat_score = scores.get(flag["category"], 0.3)
            if cat_score > max_score:
                max_score = cat_score
        return max_score

    # ── Dual-threshold decision ──
    def _apply_dual_threshold(self, detection: dict) -> dict:
        """Apply dual-threshold strategy to produce final verdict."""
        logo_match = detection.get("logo_match_score", 0.0)
        approved_diff = detection.get("approved_material_diff", 0.0)
        text_risk = detection.get("text_risk_score", 0.0)
        aigc_score = detection.get("aigc_score", 0.0)
        deepfake_score = detection.get("deepfake_score", 0.0)
        has_keywords = len(detection.get("brand_keywords_found", [])) > 0
        has_adlaw = len(detection.get("ad_law_flags", [])) > 0

        # ── Classify violation type using 5-tier system ──
        violation_type, severity = self._classify_violation(
            logo_match, approved_diff, text_risk, deepfake_score, aigc_score, has_keywords
        )
        detection["violation_type"] = violation_type
        detection["severity"] = severity
        if violation_type:
            detection["violation_label"] = VIOLATION_TYPES.get(violation_type, {}).get("label", "")

        # Determine channel from detection details (default social)
        channel = detection.get("details", {}).get("aigc", {}).get("channel", "social")

        # Check recurrence (can't know here, default False)
        recurrence = False

        # Compute final risk score using weighted formula
        risk_result = compute_final_risk_score(
            logo_score=logo_match,
            approved_diff=approved_diff,
            text_risk=text_risk,
            channel=channel,
            recurrence=recurrence,
        )
        detection["final_risk_score"] = risk_result["final_risk_score"]
        detection["risk_components"] = risk_result["components"]

        # ── Dual-threshold verdict ──
        verdict = risk_result["verdict"]
        detection["verdict"] = verdict

        if verdict == "auto_violation":
            detection["violation_flag"] = True
            detection["verdict_reason"] = f"综合风险分{risk_result['final_risk_score']:.3f}超过自动判定线{FINAL_RISK_AUTO_PASS}"
        elif verdict == "needs_review":
            detection["violation_flag"] = True
            detection["verdict_reason"] = f"综合风险分{risk_result['final_risk_score']:.3f}介于{FINAL_RISK_REVIEW_MIN}-{FINAL_RISK_AUTO_PASS}，需人工复核"
        else:
            detection["violation_flag"] = False
            detection["verdict_reason"] = f"综合风险分{risk_result['final_risk_score']:.3f}低于审核线{FINAL_RISK_REVIEW_MIN}"

        return detection

    def _classify_violation(self, logo_match: float, approved_diff: float,
                            text_risk: float, deepfake_score: float,
                            aigc_score: float, has_keywords: bool) -> tuple:
        """
        Classify into 5 violation types per the technical proposal.

        Returns (violation_type, severity).
        """
        # 1. 标识冒用 (logo_impersonation): logo_match high BUT no authorization → impersonation
        if logo_match >= LOGO_MATCH_AUTO_PASS and approved_diff > 0.6:
            return "logo_impersonation", "critical"

        # 2. 伪造授权 (fake_authorization): deepfake + keywords + logo match
        if deepfake_score > 0.65 and has_keywords:
            return "fake_authorization", "critical"

        # 3. 标识变形/错用 (logo_distortion): logo present but distorted
        if LOGO_MATCH_REVIEW_MIN <= logo_match < LOGO_MATCH_AUTO_PASS and approved_diff > 0.3:
            return "logo_distortion", "high"

        # 4. 广告法风险 (ad_law_risk): ad-law keywords detected with high text risk
        if text_risk >= TEXT_RISK_AUTO:
            return "ad_law_risk", "high"
        elif text_risk >= TEXT_RISK_REVIEW_MIN:
            return "ad_law_risk", "medium"

        # 5. 线下标准执行偏差 (offline_deviation): moderate diff, no logo issue
        if approved_diff > 0.2 and logo_match < LOGO_MATCH_REVIEW_MIN:
            return "offline_deviation", "medium"

        # Catch-all: low-level unauthorized mention
        if has_keywords and aigc_score > 0.4:
            return "logo_distortion", "low"

        return None, None
