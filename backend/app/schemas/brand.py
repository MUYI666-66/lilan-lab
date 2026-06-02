from datetime import datetime
from pydantic import BaseModel, Field
from typing import Optional


class BrandAssetCreate(BaseModel):
    asset_type: str  # logo | wordmark | icon | packaging | poster
    file_path: str
    sha256: str
    embedding_json: Optional[str] = None
    width: Optional[float] = None
    height: Optional[float] = None


class BrandAssetOut(BaseModel):
    asset_id: str
    brand_id: str
    asset_type: str
    file_path: str
    sha256: str
    embedding_json: Optional[str] = None
    created_at: datetime

    model_config = {"from_attributes": True}


class BrandCreate(BaseModel):
    name: str
    name_cn: str
    logo_hash: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    font_family: Optional[str] = None
    vi_spec_url: Optional[str] = None


class BrandUpdate(BaseModel):
    name_cn: Optional[str] = None
    logo_hash: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    font_family: Optional[str] = None
    vi_spec_url: Optional[str] = None
    status: Optional[str] = None


class BrandOut(BaseModel):
    brand_id: str
    name: str
    name_cn: str
    logo_hash: Optional[str] = None
    primary_color: Optional[str] = None
    secondary_color: Optional[str] = None
    font_family: Optional[str] = None
    vi_spec_url: Optional[str] = None
    status: str
    asset_count: int = 0
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
