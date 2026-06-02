import httpx
from app.config import settings


class AigcClient:
    """Wrapper for AIGC Compliance Detection System."""

    def __init__(self):
        self.base_url = settings.aigc_api_url.rstrip("/")
        self.client = httpx.Client(timeout=120)

    def health_check(self) -> bool:
        try:
            r = self.client.get(f"{self.base_url}/health")
            return r.status_code == 200
        except Exception:
            return False

    def analyze_image(self, file_path: str, rule_packs: str = "cn_general") -> dict:
        """Analyze an image for AIGC/deepfake and compliance violations."""
        try:
            with open(file_path, "rb") as f:
                r = self.client.post(
                    f"{self.base_url}/ingest/upload",
                    files={"file": f},
                    params={"rule_packs": rule_packs},
                )
            if r.status_code == 200:
                return r.json()
            return {"error": f"Status {r.status_code}"}
        except Exception as e:
            return {"error": str(e)}

    def analyze_from_path(self, path: str, rule_packs: str = "cn_general") -> dict:
        """Analyze a local file using its path."""
        try:
            r = self.client.post(
                f"{self.base_url}/ingest/from-path",
                params={"path": path, "rule_packs": rule_packs},
            )
            if r.status_code == 200:
                return r.json()
            return {"error": f"Status {r.status_code}"}
        except Exception as e:
            return {"error": str(e)}

    def check_brand_compliance(self, file_path: str, brand_keywords: list[str]) -> dict:
        """
        Run AIGC pipeline with brand-specific rule packs.
        Returns: { deepfake_score, aigc_score, promo_score, compliance_risk, hit_rules }
        """
        result = self.analyze_image(file_path, "cn_general,cn_medical,cn_finance")
        if "error" in result:
            return result

        # extract relevant fields
        decision = result.get("decision", {})
        return {
            "deepfake_score": decision.get("deepfake_score", 0),
            "aigc_score": decision.get("aigc_score", 0),
            "promo_score": decision.get("promo_score", 0),
            "compliance_risk": decision.get("compliance_risk", "unknown"),
            "hit_rules": decision.get("hit_rules", []),
            "reviewer_required": decision.get("reviewer_required", False),
            "full_report": result,
        }
