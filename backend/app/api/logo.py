"""Logo comparison and brand visual verification API."""
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query
from sqlalchemy.orm import Session
from pathlib import Path
import shutil
import json
from app.database import get_db
from app.models.brand import Brand, BrandAsset
from app.services.logo_service import (
    compare_logos, compute_embedding, compute_image_hash,
    check_color_compliance, compute_color_histogram,
)
from app.config import settings

router = APIRouter(prefix="/api/logo", tags=["logo"])


@router.post("/compare/{brand_id}")
async def compare_with_brand(
    brand_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Upload an image and compare its logo against official brand assets."""
    brand = db.query(Brand).filter(Brand.brand_id == brand_id).first()
    if not brand:
        raise HTTPException(404, "Brand not found")

    # Get official assets with embeddings
    assets = db.query(BrandAsset).filter(
        BrandAsset.brand_id == brand_id,
        BrandAsset.asset_type == "logo",
    ).all()

    if not assets:
        return {
            "verdict": "no_reference",
            "message": f"No official logo assets registered for {brand.name_cn}",
            "brand_name": brand.name_cn,
        }

    # Save uploaded file
    ext = Path(file.filename).suffix if file.filename else ".png"
    save_path = Path(settings.evidence_dir) / f"logo_compare_{brand_id}{ext}"
    with open(save_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Compute candidate embedding
    cand_emb = compute_embedding(str(save_path))
    cand_hash = compute_image_hash(str(save_path))

    # Load official embeddings (compute on-the-fly if not cached)
    official_embs = []
    for asset in assets:
        emb = None
        if asset.embedding_json:
            try:
                emb = json.loads(asset.embedding_json)
            except json.JSONDecodeError:
                pass
        if emb is None:
            emb = compute_embedding(asset.file_path)
            if emb:
                asset.embedding_json = json.dumps(emb)
                db.commit()
        if emb:
            official_embs.append({"asset_id": asset.asset_id, "embedding": emb})

    if not official_embs:
        return {"verdict": "no_embedding", "message": "Could not compute embeddings for official assets"}

    # Compare
    result = compare_logos(str(save_path), official_embs)

    # Also check color compliance
    color_result = None
    if brand.primary_color:
        color_result = check_color_compliance(
            str(save_path),
            brand.primary_color,
            brand.secondary_color,
        )

    return {
        "brand_name": brand.name_cn,
        "candidate_hash": cand_hash,
        "candidate_embedding_computed": cand_emb is not None,
        "logo_comparison": result,
        "color_compliance": color_result,
        "evidence_path": str(save_path),
    }


@router.post("/register-asset/{brand_id}")
async def register_logo_asset(
    brand_id: str,
    file: UploadFile = File(...),
    asset_type: str = Query("logo"),
    db: Session = Depends(get_db),
):
    """Register an official brand logo asset and pre-compute its CLIP embedding."""
    brand = db.query(Brand).filter(Brand.brand_id == brand_id).first()
    if not brand:
        raise HTTPException(404, "Brand not found")

    # Save file
    ext = Path(file.filename).suffix if file.filename else ".png"
    save_path = Path(settings.evidence_dir) / f"official_logo_{brand_id}{ext}"
    with open(save_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    # Compute hash and embedding
    file_hash = compute_image_hash(str(save_path))
    embedding = compute_embedding(str(save_path))

    # Create asset record
    from PIL import Image
    img = Image.open(save_path)
    w, h = img.size

    asset = BrandAsset(
        brand_id=brand_id,
        asset_type=asset_type,
        file_path=str(save_path),
        sha256=file_hash,
        embedding_json=json.dumps(embedding) if embedding else None,
        width=w,
        height=h,
    )
    db.add(asset)
    db.commit()
    db.refresh(asset)

    return {
        "asset_id": asset.asset_id,
        "brand_name": brand.name_cn,
        "sha256": file_hash,
        "embedding_computed": embedding is not None,
        "dimensions": f"{w}x{h}",
        "file_path": str(save_path),
    }


@router.post("/color-check/{brand_id}")
async def color_check(
    brand_id: str,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
):
    """Check if an image's dominant colors match the brand's official colors."""
    brand = db.query(Brand).filter(Brand.brand_id == brand_id).first()
    if not brand:
        raise HTTPException(404, "Brand not found")
    if not brand.primary_color:
        raise HTTPException(400, "Brand has no primary color defined")

    ext = Path(file.filename).suffix if file.filename else ".png"
    save_path = Path(settings.evidence_dir) / f"color_check_{brand_id}{ext}"
    with open(save_path, "wb") as f:
        shutil.copyfileobj(file.file, f)

    return check_color_compliance(
        str(save_path),
        brand.primary_color,
        brand.secondary_color,
    )
