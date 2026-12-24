import logging
import time

from fastapi import Request
from starlette.middleware.base import BaseHTTPMiddleware

logger = logging.getLogger("app.requests")


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """Middleware for logging requests processing times and details."""
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        response = await call_next(request)
        process_time = time.time() - start_time
        # Path only: query strings can hold tokens or personal data.
        logger.info("%s %s %s %.0fms", request.method, request.url.path, response.status_code, process_time * 1000)
        response.headers["X-Process-Time"] = str(process_time)
        return response
