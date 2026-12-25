"""Encrypts secrets of customers before they reach the database."""

import base64
import hashlib

from cryptography.fernet import Fernet, InvalidToken

from app.core.config import get_settings


def _box(purpose: str) -> Fernet:
    """A key of its own for each purpose. Changing SECRET_KEY makes everything unreadable: people connect again."""
    key = hashlib.sha256(f"{purpose}:{get_settings().SECRET_KEY}".encode()).digest()
    return Fernet(base64.urlsafe_b64encode(key))


def seal(purpose: str, secret: str) -> str:
    return _box(purpose).encrypt(secret.encode()).decode()


def unseal(purpose: str, sealed: str) -> str | None:
    try:
        return _box(purpose).decrypt(sealed.encode()).decode()
    except InvalidToken:
        return None
