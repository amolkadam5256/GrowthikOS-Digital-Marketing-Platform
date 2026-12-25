from typing import Annotated, Literal

from pydantic import AfterValidator, BaseModel, Field, StringConstraints

from app.core.client import normalize_phone


def _text(longest: int):
    return Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=longest)]


def valid_phone(value: str) -> str:
    phone = normalize_phone(value)
    if phone is None:
        raise ValueError("Enter a valid mobile number, for example +91 98765 43210.")
    return phone


ContactPhone = Annotated[str, AfterValidator(valid_phone)]
Match = Literal["exact", "starts", "contains"]
Stage = Literal["new", "contacted", "qualified", "proposal", "won", "lost"]
RowId = Annotated[int, Field(ge=1, le=2_147_483_647)]


class GroupIn(BaseModel):
    name: _text(80)


class GroupChange(BaseModel):
    add: list[RowId] = Field(default=[], max_length=5000)
    remove: list[RowId] = Field(default=[], max_length=5000)


class QuickReplyIn(BaseModel):
    shortcut: Annotated[str, StringConstraints(strip_whitespace=True, to_lower=True, pattern=r"^/?[\w-]{1,39}$")]
    message: _text(1000)


class KeywordIn(BaseModel):
    keyword: Annotated[str, StringConstraints(strip_whitespace=True, to_lower=True, min_length=1, max_length=80)]
    match: Match = "contains"
    reply: _text(1000)
    active: bool = True


class KeywordTry(BaseModel):
    text: _text(1000)


class DealIn(BaseModel):
    title: _text(160)
    contact_id: RowId | None = None
    stage: Stage = "new"
    value: float = Field(default=0, ge=0, le=9_999_999_999)


class StageIn(BaseModel):
    stage: Stage


class ImportIn(BaseModel):
    csv: _text(900_000)
    group: Annotated[str, StringConstraints(strip_whitespace=True, max_length=80)] = ""
    consent: Literal[True]  # the person confirms that these people agreed to be messaged
