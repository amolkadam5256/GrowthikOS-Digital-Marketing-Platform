"""Groups, saved answers, keywords, deals and the contact file. Every function stays inside one organization."""

from __future__ import annotations

import csv
import io

from fastapi import HTTPException
from sqlalchemy import delete, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.client import normalize_phone
from app.modules.billing.entitlements import contact_room, lock_org
from app.modules.crm.models import ContactGroup, ContactGroupMember, Deal, KeywordReply, QuickReply
from app.modules.crm.schemas import ImportIn, KeywordIn
from app.modules.organizations.models import Organization, OrganizationMember
from app.modules.whatsapp.crud import opted_out
from app.modules.whatsapp.models import WhatsAppAccount, WhatsAppContact, WhatsAppTemplate

MOST = {ContactGroup: 100, QuickReply: 200, KeywordReply: 200, Deal: 2000}
MAX_ROWS = 5000
PHONE_COLUMNS = ("phone", "mobile", "number", "whatsapp", "phone number", "mobile number", "whatsapp number")


async def rows(db: AsyncSession, model, org_id: int) -> list:
    return list((await db.execute(select(model).where(model.org_id == org_id).order_by(model.id.desc()))).scalars())


async def own(db: AsyncSession, model, org_id: int, row_id: int):
    """The row, or 404 also when it belongs to somebody else."""
    row = (await db.execute(select(model).where(model.id == row_id, model.org_id == org_id))).scalar_one_or_none()
    if row is None:
        raise HTTPException(404, "Not found")
    return row


async def count(db: AsyncSession, model, org_id: int) -> int:
    return (await db.execute(select(func.count()).select_from(model).where(model.org_id == org_id))).scalar_one()


async def save(db: AsyncSession, model, org_id: int, values: dict, row_id: int | None = None):
    """Add a row, or change the one with ``row_id``."""
    if row_id is None:
        await lock_org(db, org_id)
        if await count(db, model, org_id) >= MOST[model]:
            raise HTTPException(409, f"You can keep up to {MOST[model]} here. Delete some first.")
        row = model(org_id=org_id, **values)
        db.add(row)
    else:
        row = await own(db, model, org_id, row_id)
        for key, value in values.items():
            setattr(row, key, value)
    try:
        await db.commit()
    except IntegrityError:
        await db.rollback()
        raise HTTPException(409, "This one already exists.") from None
    await db.refresh(row)
    return row


async def remove(db: AsyncSession, model, org_id: int, row_id: int) -> None:
    await db.delete(await own(db, model, org_id, row_id))
    await db.commit()


# ── Groups ──────────────────────────────────────────────────────────────────
async def groups(db: AsyncSession, org_id: int) -> list[dict]:
    found = await db.execute(
        select(ContactGroup.id, ContactGroup.name, func.count(ContactGroupMember.contact_id))
        .outerjoin(ContactGroupMember, ContactGroupMember.group_id == ContactGroup.id)
        .where(ContactGroup.org_id == org_id).group_by(ContactGroup.id).order_by(ContactGroup.name)
    )
    return [{"id": i, "name": name, "contacts": n} for i, name, n in found]


async def group_contacts(db: AsyncSession, org_id: int, group_id: int) -> list[int]:
    await own(db, ContactGroup, org_id, group_id)
    return list((await db.execute(
        select(ContactGroupMember.contact_id).where(ContactGroupMember.group_id == group_id)
    )).scalars())


async def change_group(db: AsyncSession, org_id: int, group_id: int, add: list[int], drop: list[int]) -> None:
    await lock_org(db, org_id)  # two changes at once must not add the same person twice
    present = set(await group_contacts(db, org_id, group_id))
    mine = set((await db.execute(
        select(WhatsAppContact.id).where(WhatsAppContact.org_id == org_id, WhatsAppContact.id.in_(add))
    )).scalars())
    if set(add) - mine:
        raise HTTPException(404, "Contact not found")
    db.add_all(ContactGroupMember(group_id=group_id, contact_id=i) for i in mine - present)
    if drop:
        await db.execute(delete(ContactGroupMember).where(
            ContactGroupMember.group_id == group_id, ContactGroupMember.contact_id.in_(set(drop) - set(add)),
        ))
    await db.commit()


# ── Contact file ────────────────────────────────────────────────────────────
def read_csv(text: str) -> list[dict[str, str]]:
    text = text.lstrip("\ufeff")
    first = text.splitlines()[0] if text.strip() else ""
    split = max(",;\t", key=first.count)
    try:
        lines = [line for line in csv.reader(io.StringIO(text), delimiter=split) if any(cell.strip() for cell in line)]
    except csv.Error:
        raise HTTPException(422, "This file could not be read. Save it as CSV and try again.") from None
    head = [cell.strip().lower() for cell in lines[0]] if lines else []
    phone = next((name for name in PHONE_COLUMNS if name in head), None)
    if phone is None:
        raise HTTPException(422, "The first row needs a column named phone.")
    if len(lines) - 1 > MAX_ROWS:
        raise HTTPException(422, f"One file can have up to {MAX_ROWS} contacts. Split it into parts.")
    out = []
    for line in lines[1:]:
        row = dict(zip(head, (cell.strip() for cell in line)))
        out.append({"phone": row.get(phone, ""), "name": row.get("name", "")[:200], "tags": row.get("tags", "")[:300]})
    return out


async def import_contacts(db: AsyncSession, org_id: int, data: ImportIn) -> dict:
    found = read_csv(data.csv)
    room = await contact_room(db, org_id)  # also locks the organization
    known = {
        normalize_phone(phone) or phone: contact_id for contact_id, phone in
        await db.execute(select(WhatsAppContact.id, WhatsAppContact.phone).where(WhatsAppContact.org_id == org_id))
    }
    fresh: dict[str, WhatsAppContact] = {}
    wrong, repeated, listed = [], 0, set()
    for number, row in enumerate(found, start=2):  # row 1 holds the column names
        phone = normalize_phone(row["phone"])
        if phone is None:
            wrong.append(number)
        elif phone in known or phone in fresh:
            repeated += 1
            listed.add(phone)
        else:
            fresh[phone] = WhatsAppContact(
                org_id=org_id, phone=phone, name=row["name"] or None, tags=row["tags"] or None, opt_in=True,
            )
    if len(fresh) > room:
        raise HTTPException(402, f"Your plan has room for {room} more contacts. This file has {len(fresh)} new ones.")
    for phone in await opted_out(db, org_id, list(fresh)):
        fresh[phone].opt_in = False  # only the person can undo a stop
    db.add_all(fresh.values())
    await db.flush()
    if data.group:
        group = (await db.execute(select(ContactGroup).where(
            ContactGroup.org_id == org_id, ContactGroup.name == data.group,
        ))).scalar_one_or_none()
        if group is None:
            if await count(db, ContactGroup, org_id) >= MOST[ContactGroup]:
                raise HTTPException(409, f"You can keep up to {MOST[ContactGroup]} here. Delete some first.")
            group = ContactGroup(org_id=org_id, name=data.group)
            db.add(group)
            await db.flush()
        wanted = {c.id for c in fresh.values()} | {known[p] for p in listed if p in known}
        present = set(await group_contacts(db, org_id, group.id))
        db.add_all(ContactGroupMember(group_id=group.id, contact_id=i) for i in wanted - present)
    return {"added": len(fresh), "already_there": repeated, "wrong": len(wrong), "wrong_rows": wrong[:20]}


def _cell(value: str | None) -> str:
    """A spreadsheet runs text that starts with these signs as a formula."""
    value = value or ""
    return "'" + value if value[:1] in ("=", "+", "-", "@", "\t", "\r") else value


async def export_contacts(db: AsyncSession, org_id: int) -> str:
    out = io.StringIO()
    write = csv.writer(out)
    write.writerow(["phone", "name", "tags", "consent"])
    for c in await rows(db, WhatsAppContact, org_id):
        write.writerow([normalize_phone(c.phone) or _cell(c.phone), _cell(c.name), _cell(c.tags), "yes" if c.opt_in else "no"])
    return "\ufeff" + out.getvalue()


# ── Keywords ────────────────────────────────────────────────────────────────
async def answer_for(db: AsyncSession, org_id: int, text: str) -> KeywordReply | None:
    """The rule that answers ``text``: exact first, then start, then anywhere; the longest word wins."""
    said = " ".join(text.lower().split())
    fits = {"exact": said.__eq__, "starts": said.startswith, "contains": lambda word: word in said}
    order = list(fits)
    hits = [k for k in await rows(db, KeywordReply, org_id) if k.active and fits[k.match](k.keyword)]
    return min(hits, key=lambda k: (order.index(k.match), -len(k.keyword)), default=None)


def keyword_values(data: KeywordIn) -> dict:
    return data.model_dump() | {"keyword": " ".join(data.keyword.split())}


# ── First steps ─────────────────────────────────────────────────────────────
async def setup(db: AsyncSession, org_id: int) -> dict[str, bool]:
    """Which first steps are done, from what is really saved."""
    org = await db.get(Organization, org_id)
    people = (await db.execute(select(func.count()).select_from(OrganizationMember).where(
        OrganizationMember.org_id == org_id, OrganizationMember.status == "active",
    ))).scalar_one()
    steps = {
        "contacts": WhatsAppContact, "groups": ContactGroup, "quick_replies": QuickReply,
        "templates": WhatsAppTemplate, "keywords": KeywordReply, "deals": Deal, "number": WhatsAppAccount,
    }
    done = {key: await count(db, model, org_id) > 0 for key, model in steps.items()}
    return {"company": bool(org and org.industry), "team": people > 1, **done}
