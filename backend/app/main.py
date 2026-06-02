from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.background import BackgroundScheduler
from app.database import init_db, SessionLocal
from app.services.monitor_service import MonitorService
from app.services.alert_service import AlertService
from app.common.logging import get_logger

logger = get_logger(__name__)
scheduler = BackgroundScheduler()


def run_daily_monitoring():
    """Daily cron: run all active monitoring tasks + regenerate alerts."""
    db = SessionLocal()
    try:
        svc = MonitorService(db)
        result = svc.run_all_active_tasks()
        logger.info(f"Daily monitoring: {result}")

        alerts = AlertService(db).generate_alerts()
        logger.info(f"Generated {len(alerts)} alerts")
    except Exception as e:
        logger.error(f"Daily monitoring failed: {e}")
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown lifecycle."""
    logger.info("Initializing database...")
    init_db()

    # Schedule daily monitoring at 9:00 AM
    scheduler.add_job(run_daily_monitoring, "cron", hour=9, minute=0, id="daily_monitor")
    scheduler.start()
    logger.info("Scheduler started (daily at 09:00)")

    yield

    scheduler.shutdown()
    logger.info("Scheduler stopped")


app = FastAPI(
    title="麦克利兰 品牌视觉监测系统",
    description="Brand Visual Monitoring System — 监测→通报→整改→复检 闭环管理",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
from app.api.brands import router as brands_router
from app.api.monitors import router as monitors_router
from app.api.violations import router as violations_router
from app.api.alerts import router as alerts_router
from app.api.logo import router as logo_router

app.include_router(brands_router)
app.include_router(monitors_router)
app.include_router(violations_router)
app.include_router(alerts_router)
app.include_router(logo_router)


@app.get("/health")
def health():
    return {"status": "ok", "service": "brand-monitor"}
