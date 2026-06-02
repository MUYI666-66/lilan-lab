"""
Monitor scheduler: runs periodic scans across e-commerce and social media platforms.
"""
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from app.models.monitor import MonitorTask, MonitorResult
from app.models.brand import Brand
from app.integrations.tikhub_client import TikHubClient
from app.integrations.agent_browser import AgentBrowser
from app.integrations.ocr_client import OcrClient


class MonitorService:
    """Orchestrates scheduled brand monitoring tasks."""

    def __init__(self, db: Session):
        self.db = db
        self.tikhub = TikHubClient()
        self.browser = AgentBrowser()
        self.ocr = OcrClient()

    def run_task(self, task_id: str) -> list[MonitorResult]:
        """Execute a single monitoring task, return new results."""
        task = self.db.query(MonitorTask).filter(MonitorTask.task_id == task_id).first()
        if not task or task.status != "active":
            return []

        brand = self.db.query(Brand).filter(Brand.brand_id == task.brand_id).first()
        if not brand:
            return []

        results = []
        keywords = task.keywords if isinstance(task.keywords, list) else []
        primary_kw = brand.name_cn or brand.name

        if task.channel == "social":
            results += self._scan_social(task, primary_kw)
        elif task.channel == "ecommerce":
            results += self._scan_ecommerce(task, primary_kw)

        # Update task stats
        task.last_run_at = datetime.utcnow()
        task.total_runs = (task.total_runs or 0) + 1
        task.total_findings = (task.total_findings or 0) + len(results)

        # Schedule next run
        freq_map = {"hourly": 3600, "daily": 86400, "weekly": 604800, "monthly": 2592000}
        task.next_run_at = datetime.utcnow() + timedelta(seconds=freq_map.get(task.frequency, 86400))

        self.db.commit()
        return results

    def _scan_social(self, task: MonitorTask, keyword: str) -> list[MonitorResult]:
        """Scan social media platforms for brand mentions."""
        results = []
        platform_methods = {
            "douyin": self.tikhub.search_douyin_videos,
            "xiaohongshu": self.tikhub.search_xiaohongshu_notes,
            "weibo": self.tikhub.search_weibo_posts,
            "bilibili": self.tikhub.search_bilibili_videos,
        }

        method = platform_methods.get(task.platform)
        if not method:
            return []

        try:
            posts = method(keyword, count=10)
            for post in posts[:10]:
                result = MonitorResult(
                    task_id=task.task_id,
                    source_platform=task.platform,
                    source_url=post.get("share_url", ""),
                    content_type="video" if task.platform in ("douyin", "bilibili") else "image",
                    raw_data_json=post,
                )
                self.db.add(result)
                results.append(result)
            self.db.flush()
        except Exception as e:
            pass  # log error in production

        return results

    def _scan_ecommerce(self, task: MonitorTask, keyword: str) -> list[MonitorResult]:
        """Scan e-commerce platforms for unauthorized product listings."""
        try:
            products = self.browser.search_ecommerce(task.platform, keyword)
            results = []
            for p in products:
                result = MonitorResult(
                    task_id=task.task_id,
                    source_platform=task.platform,
                    source_url=p.get("url", ""),
                    content_type="image",
                    raw_data_json=p,
                )
                self.db.add(result)
                results.append(result)
            self.db.flush()
            return results
        except Exception:
            return []

    def run_all_active_tasks(self) -> dict:
        """Run all active monitoring tasks. Called by scheduler."""
        tasks = self.db.query(MonitorTask).filter(MonitorTask.status == "active").all()
        total_new = 0
        for task in tasks:
            results = self.run_task(task.task_id)
            total_new += len(results)
        return {"tasks_run": len(tasks), "new_results": total_new}
