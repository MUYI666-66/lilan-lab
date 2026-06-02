import httpx
from app.config import settings


class TikHubClient:
    """Wrapper for TikHub social media API."""

    def __init__(self):
        self.base_url = settings.tikhub_api_url.rstrip("/")
        self.token = settings.tikhub_api_token
        self.client = httpx.Client(timeout=30)

    def _headers(self):
        return {"Authorization": f"Bearer {self.token}"}

    def health_check(self) -> bool:
        try:
            r = self.client.get(f"{self.base_url}/api/v1/health/check")
            return r.status_code == 200
        except Exception:
            return False

    def search_douyin_videos(self, keyword: str, count: int = 20) -> list[dict]:
        """Search Douyin (抖音) for videos matching keyword."""
        try:
            r = self.client.get(
                f"{self.base_url}/api/v1/douyin/web/fetch_search_video",
                params={"keyword": keyword, "count": count},
                headers=self._headers(),
            )
            if r.status_code == 200:
                return r.json().get("data", {}).get("aweme_list", [])
            return []
        except Exception:
            return []

    def search_xiaohongshu_notes(self, keyword: str, count: int = 20) -> list[dict]:
        """Search Xiaohongshu (小红书) for notes matching keyword."""
        try:
            r = self.client.get(
                f"{self.base_url}/api/v1/xiaohongshu/web/fetch_search_notes",
                params={"keyword": keyword, "count": count},
                headers=self._headers(),
            )
            if r.status_code == 200:
                return r.json().get("data", {}).get("notes", [])
            return []
        except Exception:
            return []

    def search_weibo_posts(self, keyword: str, count: int = 20) -> list[dict]:
        """Search Weibo for posts matching keyword."""
        try:
            r = self.client.get(
                f"{self.base_url}/api/v1/weibo/web/fetch_search_posts",
                params={"keyword": keyword, "count": count},
                headers=self._headers(),
            )
            if r.status_code == 200:
                return r.json().get("data", {}).get("statuses", [])
            return []
        except Exception:
            return []

    def fetch_user_posts_douyin(self, user_id: str, count: int = 20) -> list[dict]:
        """Fetch all posts from a specific Douyin user."""
        try:
            r = self.client.get(
                f"{self.base_url}/api/v1/douyin/web/fetch_user_posts",
                params={"sec_user_id": user_id, "count": count},
                headers=self._headers(),
            )
            if r.status_code == 200:
                return r.json().get("data", {}).get("aweme_list", [])
            return []
        except Exception:
            return []

    def search_bilibili_videos(self, keyword: str, count: int = 20) -> list[dict]:
        """Search Bilibili for videos matching keyword."""
        try:
            r = self.client.get(
                f"{self.base_url}/api/v1/bilibili/web/fetch_search_video",
                params={"keyword": keyword, "count": count},
                headers=self._headers(),
            )
            if r.status_code == 200:
                return r.json().get("data", {}).get("result", [])
            return []
        except Exception:
            return []

    def download_media(self, url: str, save_path: str) -> bool:
        """Download image/video from URL."""
        try:
            with self.client.stream("GET", url, headers=self._headers()) as r:
                if r.status_code == 200:
                    with open(save_path, "wb") as f:
                        for chunk in r.iter_bytes():
                            f.write(chunk)
                    return True
            return False
        except Exception:
            return False
