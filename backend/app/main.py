import asyncio
from contextlib import asynccontextmanager, suppress

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy.exc import DBAPIError
from app.core.config import get_settings
from app.api.v1.api import api_router
from app.middleware.logging import RequestLoggingMiddleware
from app.middleware.protection import ProtectionMiddleware
from app.modules.whatsapp.channel import configured
from app.workers.whatsapp_sender import run_forever

settings = get_settings()


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Send waiting WhatsApp messages from here, unless a program of its own does it."""
    sender = asyncio.create_task(run_forever()) if configured() and settings.WHATSAPP_SENDER_IN_API else None
    yield
    if sender:
        sender.cancel()
        with suppress(asyncio.CancelledError):
            await sender


app = FastAPI(
    lifespan=lifespan,
    title=settings.APP_NAME,
    description="FastAPI Backend for Digital Marketing Platform.",
    version="0.1.0",
    # The API map helps attackers, so it is only shown while developing.
    docs_url="/docs" if settings.is_development else None,
    redoc_url=None,
    openapi_url="/openapi.json" if settings.is_development else None,
)

app.add_middleware(ProtectionMiddleware)

# Apply CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Content-Type", "Authorization", "X-Org-Id", "X-Client-Type"],
)

# Apply Logging Middleware
app.add_middleware(RequestLoggingMiddleware)


@app.exception_handler(DBAPIError)
async def unusable_value(request: Request, exc: DBAPIError) -> JSONResponse:
    """Text or numbers the database cannot hold are the caller's mistake, not a crash."""
    state = getattr(exc.orig, "sqlstate", None) or ""
    if state == "23505":
        return JSONResponse({"detail": "This already exists."}, status_code=409)
    if not state.startswith(("22", "23")):
        raise exc
    return JSONResponse({"detail": "Some of this information cannot be saved. Please check it."}, status_code=422)


# Include API Router
app.include_router(api_router, prefix="/api/v1")

@app.get("/health", tags=["health"])
def health_check():
    """Liveness probe / health check."""
    return {
        "status": "ok",
        "service": "dmp-backend",
    }
