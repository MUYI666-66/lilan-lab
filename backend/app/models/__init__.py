from app.database import Base

# Re-export all models so init_db can discover them
from app.models.brand import Brand, BrandAsset
from app.models.province import Province
from app.models.monitor import MonitorTask, MonitorResult
from app.models.violation import Violation
from app.models.alert import Alert
from app.models.alert import QuarterlyReport, Rectification

__all__ = [
    "Brand", "BrandAsset", "Province",
    "MonitorTask", "MonitorResult", "Violation",
    "Alert", "QuarterlyReport", "Rectification",
]
