import uuid
from datetime import datetime
from sqlalchemy import Column, String, Float, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.database import Base


def gen_id() -> str:
    return uuid.uuid4().hex[:12]


class Brand(Base):
    __tablename__ = "brands"

    brand_id = Column(String, primary_key=True, default=gen_id)
    name = Column(String, nullable=False, unique=True)
    name_cn = Column(String, nullable=False)
    logo_hash = Column(String)  # SHA256 of official logo
    primary_color = Column(String)  # hex
    secondary_color = Column(String)
    font_family = Column(String)
    vi_spec_url = Column(String)  # link to VI manual
    status = Column(String, default="active")  # active | inactive
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    assets = relationship("BrandAsset", back_populates="brand", cascade="all, delete-orphan")


class BrandAsset(Base):
    """Official brand visual assets for comparison."""
    __tablename__ = "brand_assets"

    asset_id = Column(String, primary_key=True, default=gen_id)
    brand_id = Column(String, ForeignKey("brands.brand_id"), nullable=False)
    asset_type = Column(String, nullable=False)  # logo | wordmark | icon | packaging | poster
    file_path = Column(String, nullable=False)
    sha256 = Column(String, nullable=False)
    embedding_json = Column(Text)  # CLIP embedding as JSON (512-dim)
    width = Column(Float)
    height = Column(Float)
    created_at = Column(DateTime, default=datetime.utcnow)

    brand = relationship("Brand", back_populates="assets")
