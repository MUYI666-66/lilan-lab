import subprocess
import json
from pathlib import Path
from app.config import settings


class OcrClient:
    """Wrapper for PaddleOCR text detection."""

    @staticmethod
    def extract_text(image_path: str) -> dict:
        """Extract text from image using PaddleOCR."""
        script = settings.paddle_ocr_script
        if not script or not Path(script).exists():
            return {"text": "", "blocks": [], "error": "OCR script not found"}

        try:
            result = subprocess.run(
                ["python", script, image_path],
                capture_output=True, text=True, timeout=60,
                cwd=str(Path(script).parent),
            )
            if result.returncode == 0:
                return {"text": result.stdout.strip(), "blocks": [], "success": True}
            return {"text": "", "blocks": [], "error": result.stderr}
        except Exception as e:
            return {"text": "", "blocks": [], "error": str(e)}

    @staticmethod
    def find_brand_keywords(text: str, keywords: list[str]) -> list[dict]:
        """Search for brand-related keywords in OCR results."""
        found = []
        for kw in keywords:
            if kw.lower() in text.lower():
                # find all occurrences
                idx = text.lower().index(kw.lower())
                found.append({"keyword": kw, "position": idx, "context": text[max(0, idx - 20):idx + len(kw) + 20]})
        return found
