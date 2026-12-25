"""The address Meta calls. Nobody signs in here: the signature of the request is the proof."""

import hmac
import json

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import PlainTextResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.database import get_db
from app.integrations.meta import signed_by_meta
from app.modules.whatsapp.incoming import receive

router = APIRouter()


@router.get("/webhook", response_class=PlainTextResponse)
async def confirm(
    mode: str = Query("", alias="hub.mode"), token: str = Query("", alias="hub.verify_token"),
    challenge: str = Query("", alias="hub.challenge", max_length=200),
):
    """Meta asks this once, when the address is entered in the Meta app."""
    wanted = get_settings().WHATSAPP_VERIFY_TOKEN
    if not wanted or mode != "subscribe" or not hmac.compare_digest(token.encode(), wanted.encode()):
        raise HTTPException(403, "Forbidden")
    return challenge


@router.post("/webhook")
async def notice(request: Request, db: AsyncSession = Depends(get_db)):
    body = await request.body()
    if not signed_by_meta(body, request.headers.get("x-hub-signature-256")):
        raise HTTPException(403, "Forbidden")
    try:
        data = json.loads(body)
    except ValueError:
        raise HTTPException(400, "Not JSON") from None
    if isinstance(data, dict) and data.get("object") == "whatsapp_business_account":
        await receive(db, data)
    return {"ok": True}
