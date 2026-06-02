from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.models.brand import Brand, BrandAsset
from app.schemas.brand import BrandCreate, BrandUpdate, BrandOut, BrandAssetCreate, BrandAssetOut

router = APIRouter(prefix="/api/brands", tags=["brands"])


@router.get("/", response_model=list[BrandOut])
def list_brands(status: Optional[str] = Query(None), db: Session = Depends(get_db)):
    q = db.query(Brand)
    if status:
        q = q.filter(Brand.status == status)
    brands = q.all()
    result = []
    for b in brands:
        d = BrandOut.model_validate(b)
        d.asset_count = len(b.assets)
        result.append(d)
    return result


@router.get("/{brand_id}", response_model=BrandOut)
def get_brand(brand_id: str, db: Session = Depends(get_db)):
    b = db.query(Brand).filter(Brand.brand_id == brand_id).first()
    if not b:
        raise HTTPException(404, "Brand not found")
    d = BrandOut.model_validate(b)
    d.asset_count = len(b.assets)
    return d


@router.post("/", response_model=BrandOut, status_code=201)
def create_brand(data: BrandCreate, db: Session = Depends(get_db)):
    existing = db.query(Brand).filter(Brand.name == data.name).first()
    if existing:
        raise HTTPException(409, f"Brand '{data.name}' already exists")
    brand = Brand(**data.model_dump())
    db.add(brand)
    db.commit()
    db.refresh(brand)
    return brand


@router.put("/{brand_id}", response_model=BrandOut)
def update_brand(brand_id: str, data: BrandUpdate, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.brand_id == brand_id).first()
    if not brand:
        raise HTTPException(404, "Brand not found")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(brand, k, v)
    db.commit()
    db.refresh(brand)
    return brand


@router.delete("/{brand_id}", status_code=204)
def delete_brand(brand_id: str, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.brand_id == brand_id).first()
    if not brand:
        raise HTTPException(404, "Brand not found")
    db.delete(brand)
    db.commit()


@router.post("/{brand_id}/assets", response_model=BrandAssetOut, status_code=201)
def add_asset(brand_id: str, data: BrandAssetCreate, db: Session = Depends(get_db)):
    brand = db.query(Brand).filter(Brand.brand_id == brand_id).first()
    if not brand:
        raise HTTPException(404, "Brand not found")
    asset = BrandAsset(brand_id=brand_id, **data.model_dump())
    db.add(asset)
    db.commit()
    db.refresh(asset)
    return asset


@router.get("/{brand_id}/assets", response_model=list[BrandAssetOut])
def list_assets(brand_id: str, db: Session = Depends(get_db)):
    return db.query(BrandAsset).filter(BrandAsset.brand_id == brand_id).all()


@router.delete("/{brand_id}/assets/{asset_id}", status_code=204)
def delete_asset(brand_id: str, asset_id: str, db: Session = Depends(get_db)):
    asset = db.query(BrandAsset).filter(
        BrandAsset.asset_id == asset_id, BrandAsset.brand_id == brand_id
    ).first()
    if not asset:
        raise HTTPException(404, "Asset not found")
    db.delete(asset)
    db.commit()
