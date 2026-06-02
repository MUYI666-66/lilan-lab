import subprocess
import json
from app.config import settings


class AgentBrowser:
    """Wrapper for agent-browser CLI for e-commerce platform monitoring."""

    @staticmethod
    def navigate(url: str) -> dict:
        """Navigate to a URL and get page snapshot."""
        try:
            result = subprocess.run(
                [settings.agent_browser_path, "navigate", url],
                capture_output=True, text=True, timeout=30
            )
            return {"success": result.returncode == 0, "output": result.stdout}
        except Exception as e:
            return {"success": False, "error": str(e)}

    @staticmethod
    def screenshot(selector: str = None, output_path: str = None) -> dict:
        """Take screenshot of current page or element."""
        cmd = [settings.agent_browser_path, "screenshot"]
        if selector:
            cmd += ["--selector", selector]
        if output_path:
            cmd += ["--output", output_path]
        try:
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
            return {"success": result.returncode == 0, "output": result.stdout}
        except Exception as e:
            return {"success": False, "error": str(e)}

    @staticmethod
    def extract_data(selector: str, attribute: str = "text") -> dict:
        """Extract data from page elements."""
        try:
            result = subprocess.run(
                [settings.agent_browser_path, "extract", "--selector", selector, "--attr", attribute],
                capture_output=True, text=True, timeout=30
            )
            return {"success": result.returncode == 0, "data": result.stdout}
        except Exception as e:
            return {"success": False, "error": str(e)}

    @staticmethod
    def search_ecommerce(platform: str, keyword: str) -> list[dict]:
        """Search e-commerce platform for products. Returns list of product info."""
        urls = {
            "taobao": f"https://s.taobao.com/search?q={keyword}",
            "jd": f"https://search.jd.com/Search?keyword={keyword}",
            "pdd": f"https://mobile.yangkeduo.com/search_result.html?search_key={keyword}",
        }
        url = urls.get(platform)
        if not url:
            return []

        nav = AgentBrowser.navigate(url)
        if not nav["success"]:
            return []

        AgentBrowser.screenshot(output_path=f"data/evidence/search_{platform}_{keyword}.png")
        return [{"platform": platform, "keyword": keyword, "url": url, "status": "captured"}]
