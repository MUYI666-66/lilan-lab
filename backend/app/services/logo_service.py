"""
Logo comparison service using CLIP embeddings for brand visual similarity detection.
Uses OpenCLIP ViT-B-32 from the AIGC compliance system (already installed).
"""
import json
import hashlib
from pathlib import Path
from typing import Optional
import numpy as np
from PIL import Image
from app.common.logging import get_logger

logger = get_logger(__name__)

# Lazy-loaded CLIP model
_clip_model = None
_clip_preprocess = None


def _get_clip():
    """Lazy-load OpenCLIP model (shared across calls)."""
    global _clip_model, _clip_preprocess
    if _clip_model is None:
        try:
            import open_clip
            _clip_model, _, _clip_preprocess = open_clip.create_model_and_transforms(
                "ViT-B-32", pretrained="laion2b_s34b_b79k"
            )
            _clip_model.eval()
            logger.info("OpenCLIP ViT-B-32 loaded for logo comparison")
        except ImportError:
            logger.warning("open_clip not installed, logo comparison will use fallback")
            return None, None
        except Exception as e:
            logger.warning(f"Failed to load CLIP: {e}")
            return None, None
    return _clip_model, _clip_preprocess


def compute_embedding(image_path: str) -> Optional[list[float]]:
    """Compute CLIP image embedding for an image file. Returns 512-dim vector."""
    model, preprocess = _get_clip()
    if model is None:
        return None

    try:
        img = Image.open(image_path).convert("RGB")
        img_tensor = preprocess(img).unsqueeze(0)
        with _torch_no_grad():
            embedding = model.encode_image(img_tensor)
            embedding = embedding / embedding.norm(dim=-1, keepdim=True)
        return embedding.squeeze(0).tolist()
    except Exception as e:
        logger.error(f"CLIP embedding failed for {image_path}: {e}")
        return None


def _torch_no_grad():
    import torch
    return torch.no_grad()


def cosine_similarity(a: list[float], b: list[float]) -> float:
    """Compute cosine similarity between two embeddings."""
    if not a or not b:
        return 0.0
    a_arr = np.array(a)
    b_arr = np.array(b)
    dot = np.dot(a_arr, b_arr)
    norm_a = np.linalg.norm(a_arr)
    norm_b = np.linalg.norm(b_arr)
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return float(dot / (norm_a * norm_b))


def compute_image_hash(file_path: str) -> str:
    """Compute SHA256 hash of image file content."""
    with open(file_path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def compare_logos(
    candidate_path: str,
    official_embeddings: list[dict],  # [{"asset_id": ..., "embedding": [...]}, ...]
    threshold_high: float = 0.85,
    threshold_medium: float = 0.65,
) -> dict:
    """
    Compare a candidate logo image against official brand logo embeddings.

    Returns:
        {
            "best_match_asset_id": str,
            "similarity": float (0-1),
            "verdict": "match" | "suspicious" | "no_match",
            "all_scores": [...],
        }
    """
    candidate_emb = compute_embedding(candidate_path)
    if candidate_emb is None:
        return {
            "best_match_asset_id": None,
            "similarity": 0.0,
            "verdict": "error",
            "error": "Failed to compute candidate embedding",
        }

    all_scores = []
    best_score = 0.0
    best_asset = None

    for asset in official_embeddings:
        emb = asset.get("embedding")
        if not emb:
            continue
        score = cosine_similarity(candidate_emb, emb)
        all_scores.append({"asset_id": asset["asset_id"], "similarity": round(score, 4)})
        if score > best_score:
            best_score = score
            best_asset = asset["asset_id"]

    if best_score >= threshold_high:
        verdict = "match"
    elif best_score >= threshold_medium:
        verdict = "suspicious"
    else:
        verdict = "no_match"

    return {
        "best_match_asset_id": best_asset,
        "similarity": round(best_score, 4),
        "verdict": verdict,
        "all_scores": sorted(all_scores, key=lambda x: x["similarity"], reverse=True),
    }


def compute_color_histogram(image_path: str, bins: int = 32) -> dict:
    """Compute RGB color histogram for brand color verification."""
    try:
        img = Image.open(image_path).convert("RGB")
        arr = np.array(img)
        hist = {}
        for ch, name in enumerate(["r", "g", "b"]):
            ch_data = arr[:, :, ch].ravel()
            counts, _ = np.histogram(ch_data, bins=bins, range=(0, 256))
            hist[name] = counts.tolist()
        return {"histogram": hist, "bins": bins}
    except Exception as e:
        return {"error": str(e)}


def check_color_compliance(
    image_path: str,
    official_primary_hex: str,
    official_secondary_hex: Optional[str] = None,
    tolerance: float = 0.15,
) -> dict:
    """Check if dominant colors in image match official brand colors."""
    try:
        img = Image.open(image_path).convert("RGB")
        img_small = img.resize((100, 100))
        arr = np.array(img_small).reshape(-1, 3)

        # Get dominant colors (top 3 clusters by simple binning)
        dominant = []
        for _ in range(3):
            if len(arr) == 0:
                break
            center = arr.mean(axis=0)
            dominant.append(tuple(center.astype(int).tolist()))
            dists = np.linalg.norm(arr - center, axis=1)
            arr = arr[dists > 30]

        def hex_to_rgb(h: str) -> tuple:
            h = h.lstrip("#")
            return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))

        primary_rgb = hex_to_rgb(official_primary_hex)
        primary_dist = min(
            np.linalg.norm(np.array(d) - np.array(primary_rgb)) / 441.67
            for d in dominant
        ) if dominant else 1.0

        result = {
            "primary_color_compliant": primary_dist < tolerance,
            "primary_distance": round(primary_dist, 3),
            "detected_dominants": [f"#{d[0]:02x}{d[1]:02x}{d[2]:02x}" for d in dominant],
            "official_primary": official_primary_hex,
        }

        if official_secondary_hex:
            secondary_rgb = hex_to_rgb(official_secondary_hex)
            secondary_dist = min(
                np.linalg.norm(np.array(d) - np.array(secondary_rgb)) / 441.67
                for d in dominant
            ) if dominant else 1.0
            result["secondary_color_compliant"] = secondary_dist < tolerance
            result["secondary_distance"] = round(secondary_dist, 3)
            result["official_secondary"] = official_secondary_hex

        return result
    except Exception as e:
        return {"error": str(e)}
