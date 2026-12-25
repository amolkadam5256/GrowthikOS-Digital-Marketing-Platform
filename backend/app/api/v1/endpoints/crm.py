"""Contact groups, contact file, saved answers, keywords, deals and the first steps."""

from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_active_user, org_with
from app.database import get_db
from app.modules.crm import crud
from app.modules.crm.models import ContactGroup, Deal, KeywordReply, QuickReply
from app.modules.crm.schemas import DealIn, GroupChange, GroupIn, ImportIn, KeywordIn, KeywordTry, QuickReplyIn, StageIn
from app.modules.identity.crud import create_audit_log
from app.modules.whatsapp.models import WhatsAppContact

router = APIRouter()

SeePeople, ChangePeople = Depends(org_with("contacts.read")), Depends(org_with("contacts.write"))
SeeWork, ChangeWork = Depends(org_with("campaigns.read")), Depends(org_with("campaigns.write"))
Db = Depends(get_db)


@router.get("/setup")
async def setup(org_id: int = SeePeople, db: AsyncSession = Db):
    return await crud.setup(db, org_id)


# ── Contacts and groups ─────────────────────────────────────────────────────
@router.post("/contacts/import")
async def import_contacts(
    data: ImportIn, org_id: int = ChangePeople, user=Depends(get_current_active_user), db: AsyncSession = Db,
):
    result = await crud.import_contacts(db, org_id, data)
    await create_audit_log(
        db, user_id=user.id, org_id=org_id, action="contacts.import", resource_type="contacts",
        description=f"Imported {result['added']} contacts",
    )
    await db.commit()
    return result


# POST, not GET: it hands out personal data, so it needs the right to change and is written down.
@router.post("/contacts/export")
async def export_contacts(org_id: int = ChangePeople, user=Depends(get_current_active_user), db: AsyncSession = Db):
    text = await crud.export_contacts(db, org_id)
    await create_audit_log(
        db, user_id=user.id, org_id=org_id, action="contacts.export", resource_type="contacts", description="Downloaded all contacts",
    )
    await db.commit()
    return {"csv": text}


@router.get("/groups")
async def list_groups(org_id: int = SeePeople, db: AsyncSession = Db):
    return await crud.groups(db, org_id)


@router.post("/groups", status_code=status.HTTP_201_CREATED)
async def add_group(data: GroupIn, org_id: int = ChangePeople, db: AsyncSession = Db):
    row = await crud.save(db, ContactGroup, org_id, data.model_dump())
    return {"id": row.id, "name": row.name, "contacts": 0}


@router.delete("/groups/{row_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_group(row_id: int, org_id: int = ChangePeople, db: AsyncSession = Db):
    await crud.remove(db, ContactGroup, org_id, row_id)


@router.get("/groups/{row_id}/contacts")
async def group_contacts(row_id: int, org_id: int = SeePeople, db: AsyncSession = Db):
    return await crud.group_contacts(db, org_id, row_id)


@router.post("/groups/{row_id}/contacts", status_code=status.HTTP_204_NO_CONTENT)
async def change_group(row_id: int, data: GroupChange, org_id: int = ChangePeople, db: AsyncSession = Db):
    await crud.change_group(db, org_id, row_id, data.add, data.remove)


# ── Saved answers ───────────────────────────────────────────────────────────
def _reply(row: QuickReply) -> dict:
    return {"id": row.id, "shortcut": row.shortcut, "message": row.message}


def _reply_values(data: QuickReplyIn) -> dict:
    return {"shortcut": "/" + data.shortcut.lstrip("/"), "message": data.message}


@router.get("/quick-replies")
async def list_quick_replies(org_id: int = SeeWork, db: AsyncSession = Db):
    return [_reply(row) for row in await crud.rows(db, QuickReply, org_id)]


@router.post("/quick-replies", status_code=status.HTTP_201_CREATED)
async def add_quick_reply(data: QuickReplyIn, org_id: int = ChangeWork, db: AsyncSession = Db):
    return _reply(await crud.save(db, QuickReply, org_id, _reply_values(data)))


@router.put("/quick-replies/{row_id}")
async def change_quick_reply(row_id: int, data: QuickReplyIn, org_id: int = ChangeWork, db: AsyncSession = Db):
    return _reply(await crud.save(db, QuickReply, org_id, _reply_values(data), row_id))


@router.delete("/quick-replies/{row_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_quick_reply(row_id: int, org_id: int = ChangeWork, db: AsyncSession = Db):
    await crud.remove(db, QuickReply, org_id, row_id)


# ── Keywords ────────────────────────────────────────────────────────────────
def _keyword(row: KeywordReply) -> dict:
    return {"id": row.id, "keyword": row.keyword, "match": row.match, "reply": row.reply, "active": row.active}


@router.get("/keywords")
async def list_keywords(org_id: int = SeeWork, db: AsyncSession = Db):
    return [_keyword(row) for row in await crud.rows(db, KeywordReply, org_id)]


@router.post("/keywords", status_code=status.HTTP_201_CREATED)
async def add_keyword(data: KeywordIn, org_id: int = ChangeWork, db: AsyncSession = Db):
    return _keyword(await crud.save(db, KeywordReply, org_id, crud.keyword_values(data)))


@router.post("/keywords/try")
async def try_keyword(data: KeywordTry, org_id: int = SeeWork, db: AsyncSession = Db):
    row = await crud.answer_for(db, org_id, data.text)
    return {"answer": _keyword(row) if row else None}


@router.put("/keywords/{row_id}")
async def change_keyword(row_id: int, data: KeywordIn, org_id: int = ChangeWork, db: AsyncSession = Db):
    return _keyword(await crud.save(db, KeywordReply, org_id, crud.keyword_values(data), row_id))


@router.delete("/keywords/{row_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_keyword(row_id: int, org_id: int = ChangeWork, db: AsyncSession = Db):
    await crud.remove(db, KeywordReply, org_id, row_id)


# ── Deals ───────────────────────────────────────────────────────────────────
def _deal(row: Deal) -> dict:
    return {"id": row.id, "title": row.title, "contact_id": row.contact_id, "stage": row.stage, "value": float(row.value)}


@router.get("/deals")
async def list_deals(org_id: int = SeePeople, db: AsyncSession = Db):
    return [_deal(row) for row in await crud.rows(db, Deal, org_id)]


@router.post("/deals", status_code=status.HTTP_201_CREATED)
async def add_deal(data: DealIn, org_id: int = ChangePeople, db: AsyncSession = Db):
    if data.contact_id:
        await crud.own(db, WhatsAppContact, org_id, data.contact_id)
    return _deal(await crud.save(db, Deal, org_id, data.model_dump()))


@router.patch("/deals/{row_id}")
async def move_deal(row_id: int, data: StageIn, org_id: int = ChangePeople, db: AsyncSession = Db):
    return _deal(await crud.save(db, Deal, org_id, data.model_dump(), row_id))


@router.delete("/deals/{row_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_deal(row_id: int, org_id: int = ChangePeople, db: AsyncSession = Db):
    await crud.remove(db, Deal, org_id, row_id)
