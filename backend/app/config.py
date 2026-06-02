from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    database_url: str = "sqlite:///./data/brand_monitor.db"
    aigc_api_url: str = "http://localhost:8001"
    tikhub_api_url: str = "https://api.tikhub.dev"
    tikhub_api_token: str = ""
    agent_browser_path: str = "agent-browser"
    ffmpeg_path: str = "ffmpeg"
    ffprobe_path: str = "ffprobe"
    paddle_ocr_script: str = ""
    evidence_dir: str = "./data/evidence"
    log_level: str = "INFO"

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
Path(settings.evidence_dir).mkdir(parents=True, exist_ok=True)
