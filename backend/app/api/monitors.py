from fastapi import APIRouter, Depends, HTTPException, Query, BackgroundTasks
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.models.monitor import MonitorTask, MonitorResult
from app.schemas.monitor import MonitorTaskCreate, MonitorTaskUpdate, MonitorTaskOut, MonitorResultOut
from app.services.monitor_service import MonitorService

router = APIRouter(prefix="/api/monitors", tags=["monitors"])


@router.get("/tasks", response_model=list[MonitorTaskOut])
def list_tasks(
    status: Optional[str] = Query(None),
    channel: Optional[str] = Query(None),
    brand_id: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(MonitorTask)
    if status:
        q = q.filter(MonitorTask.status == status)
    if channel:
        q = q.filter(MonitorTask.channel == channel)
    if brand_id:
        q = q.filter(MonitorTask.brand_id == brand_id)
    return q.all()


@router.get("/tasks/{task_id}", response_model=MonitorTaskOut)
def get_task(task_id: str, db: Session = Depends(get_db)):
    task = db.query(MonitorTask).filter(MonitorTask.task_id == task_id).first()
    if not task:
        raise HTTPException(404, "Monitor task not found")
    return task


@router.post("/tasks", response_model=MonitorTaskOut, status_code=201)
def create_task(data: MonitorTaskCreate, db: Session = Depends(get_db)):
    task = MonitorTask(**data.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


@router.put("/tasks/{task_id}", response_model=MonitorTaskOut)
def update_task(task_id: str, data: MonitorTaskUpdate, db: Session = Depends(get_db)):
    task = db.query(MonitorTask).filter(MonitorTask.task_id == task_id).first()
    if not task:
        raise HTTPException(404, "Monitor task not found")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(task, k, v)
    db.commit()
    db.refresh(task)
    return task


@router.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: str, db: Session = Depends(get_db)):
    task = db.query(MonitorTask).filter(MonitorTask.task_id == task_id).first()
    if not task:
        raise HTTPException(404, "Monitor task not found")
    db.delete(task)
    db.commit()


@router.post("/tasks/{task_id}/run")
def run_task(task_id: str, db: Session = Depends(get_db)):
    """Manually trigger a monitoring task run."""
    svc = MonitorService(db)
    results = svc.run_task(task_id)
    return {"task_id": task_id, "new_results": len(results), "results": [r.result_id for r in results]}


@router.post("/run-all")
def run_all_tasks(background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    """Run all active monitoring tasks (background)."""
    svc = MonitorService(db)
    result = svc.run_all_active_tasks()
    return result


@router.get("/results", response_model=list[MonitorResultOut])
def list_results(
    task_id: Optional[str] = Query(None),
    violation_flag: Optional[str] = Query(None),
    limit: int = Query(50, le=200),
    db: Session = Depends(get_db),
):
    q = db.query(MonitorResult)
    if task_id:
        q = q.filter(MonitorResult.task_id == task_id)
    if violation_flag:
        q = q.filter(MonitorResult.violation_flag == "true")
    return q.order_by(MonitorResult.captured_at.desc()).limit(limit).all()
