import httpx
from typing import Optional, Dict, Any, List
from core.config import settings
import logging

logger = logging.getLogger(__name__)


class N8NClient:
    """Client for communicating with n8n workflow automation."""
    
    def __init__(self, base_url: str = None):
        self.base_url = (base_url or settings.N8N_URL).rstrip("/")
        self.timeout = 120.0
        self._client: Optional[httpx.AsyncClient] = None
    
    async def _get_client(self) -> httpx.AsyncClient:
        if self._client is None or self._client.is_closed:
            self._client = httpx.AsyncClient(timeout=self.timeout)
        return self._client
    
    async def close(self):
        if self._client and not self._client.is_closed:
            await self._client.aclose()
    
    async def trigger_webhook(self, workflow_name: str, data: Dict[str, Any]) -> Dict[str, Any]:
        """Trigger an n8n webhook workflow."""
        client = await self._get_client()
        url = f"{self.base_url}/webhook/{workflow_name}"
        
        try:
            response = await client.post(url, json=data)
            response.raise_for_status()
            return response.json()
        except httpx.HTTPError as e:
            logger.error(f"n8n webhook error: {e}")
            raise
    
    async def process_cv(self, file_path: str, file_name: str) -> Dict[str, Any]:
        """Send CV to n8n for AI parsing."""
        result = await self.trigger_webhook("cv-processing", {
            "file_path": file_path,
            "file_name": file_name,
            "action": "parse"
        })
        return result.get("data", {})
    
    async def chat_query(
        self, 
        message: str, 
        cv_id: Optional[int] = None,
        conversation_history: List[Dict] = None
    ) -> str:
        """Send chat message to n8n for AI response."""
        result = await self.trigger_webhook("chat-query", {
            "message": message,
            "cv_id": cv_id,
            "conversation_history": conversation_history or []
        })
        return result.get("response", "")
    
    async def search_jobs(
        self,
        query: Optional[str] = None,
        location: Optional[str] = None,
        cv_id: Optional[int] = None,
        filters: Optional[Dict] = None
    ) -> List[Dict[str, Any]]:
        """Search jobs via n8n (LinkedIn integration)."""
        result = await self.trigger_webhook("job-search", {
            "query": query,
            "location": location,
            "cv_id": cv_id,
            "filters": filters or {}
        })
        return result.get("jobs", [])
    
    async def generate_cover_letter(
        self,
        cv_data: Dict[str, Any],
        job_description: str,
        company_name: str = "",
        job_title: str = ""
    ) -> str:
        """Generate cover letter via n8n + Gemini AI."""
        result = await self.trigger_webhook("cover-letter", {
            "cv_data": cv_data,
            "job_description": job_description,
            "company_name": company_name,
            "job_title": job_title
        })
        return result.get("cover_letter", "")
    
    async def get_job_alerts(self, cv_id: int) -> List[Dict[str, Any]]:
        """Get job alerts from n8n scheduled workflow."""
        result = await self.trigger_webhook("job-alerts", {
            "cv_id": cv_id,
            "action": "get_alerts"
        })
        return result.get("alerts", [])
