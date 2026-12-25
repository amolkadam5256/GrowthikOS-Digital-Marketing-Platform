from __future__ import annotations

from functools import lru_cache
from typing import Literal

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """All application settings — loaded from .env automatically."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── Application ───────────────────────────────────────────────────────────
    APP_NAME: str = "Digital Marketing Platform"
    ENVIRONMENT: Literal["development", "staging", "production"] = "development"
    DEBUG: bool = True

    # ── Security ──────────────────────────────────────────────────────────────
    SECRET_KEY: str = ""
    ALLOWED_ORIGINS: str | list[str] = ["http://localhost:3000"]
    # How many of our own proxies (load balancer, CDN) add to X-Forwarded-For.
    TRUSTED_PROXY_COUNT: int = 0
    RATE_LIMIT_ENABLED: bool = True

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def assemble_origins(cls, v: str | list[str]) -> list[str]:
        if isinstance(v, str):
            if v.startswith("[") and v.endswith("]"):
                import json
                return json.loads(v)
            return [i.strip() for i in v.split(",") if i.strip()]
        return v

    # City database for login places (GeoLite2-City or DB-IP City Lite, .mmdb). Empty: no guess from the address.
    GEOIP_DATABASE: str = ""

    # ── Database ──────────────────────────────────────────────────────────────
    DATABASE_URL: str = ""
    DATABASE_URL_SYNC: str = ""

    # ── Redis / Celery ────────────────────────────────────────────────────────
    REDIS_URL: str = ""
    CELERY_BROKER_URL: str = ""
    CELERY_RESULT_BACKEND: str = ""

    # ── Auth ──────────────────────────────────────────────────────────────────
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    JWT_ALGORITHM: str = "HS256"

    # ── Billing: Stripe ───────────────────────────────────────────────────────
    STRIPE_SECRET_KEY: str = ""
    STRIPE_PUBLISHABLE_KEY: str = ""
    STRIPE_WEBHOOK_SECRET: str = ""

    # ── Billing: Razorpay ─────────────────────────────────────────────────────
    RAZORPAY_KEY_ID: str = ""
    RAZORPAY_KEY_SECRET: str = ""
    RAZORPAY_WEBHOOK_SECRET: str = ""

    # ── Billing: General ──────────────────────────────────────────────────────
    DEFAULT_CURRENCY: str = "inr"
    GST_RATE: float = 18.0
    TRIAL_DAYS: int = 14

    # ── Email (SMTP) ──────────────────────────────────────────────────────────
    SMTP_HOST: str = ""
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""
    SMTP_PASSWORD: str = ""
    SMTP_SECURITY: Literal["starttls", "ssl", "none"] = "starttls"
    EMAIL_FROM: str = ""
    EMAIL_FROM_NAME: str = "GrowthikOS"
    EMAIL_REPLY_TO: str = ""
    ADMIN_EMAILS: str = ""  # who hears about new customers and attacks, separated by commas

    # ── Frontend ──────────────────────────────────────────────────────────────
    FRONTEND_URL: str = ""

    # ── Social login ──────────────────────────────────────────────────────────
    # Public address of this API, e.g. https://os.growthikmedia.com
    API_PUBLIC_URL: str = "http://localhost:8000"
    GOOGLE_CLIENT_ID: str = ""
    GOOGLE_CLIENT_SECRET: str = ""
    MICROSOFT_CLIENT_ID: str = ""
    MICROSOFT_CLIENT_SECRET: str = ""
    FACEBOOK_CLIENT_ID: str = ""
    FACEBOOK_CLIENT_SECRET: str = ""
    GITHUB_CLIENT_ID: str = ""
    GITHUB_CLIENT_SECRET: str = ""

    # ── WhatsApp (Meta app of Growthik) ───────────────────────────────────────
    META_APP_ID: str = ""
    META_APP_SECRET: str = ""
    WHATSAPP_CONFIG_ID: str = ""  # Facebook Login for Business configuration; empty hides the one-click button
    WHATSAPP_VERIFY_TOKEN: str = ""  # any long random text, the same one goes in the Meta app
    META_GRAPH_URL: str = "https://graph.facebook.com"
    META_GRAPH_VERSION: str = "v27.0"
    # Send waiting messages from the API process. Set false when `python -m app.workers.whatsapp_sender` runs apart.
    WHATSAPP_SENDER_IN_API: bool = True

    @model_validator(mode="after")
    def require_secret_key(self) -> "Settings":
        """An empty or short key would let anyone forge login tokens."""
        if not self.SECRET_KEY:
            raise ValueError("SECRET_KEY is not set. Add a long random value to backend/.env.")
        if self.ENVIRONMENT != "development" and len(self.SECRET_KEY) < 32:
            raise ValueError("SECRET_KEY must be at least 32 characters outside development.")
        if self.ENVIRONMENT != "development" and self.SMTP_HOST and self.SMTP_SECURITY == "none":
            raise ValueError("SMTP_SECURITY must be starttls or ssl outside development.")
        if self.ENVIRONMENT != "development" and (self.DEBUG or "*" in self.ALLOWED_ORIGINS):
            raise ValueError("Outside development, set DEBUG=false and list exact ALLOWED_ORIGINS.")
        if self.ENVIRONMENT != "development" and self.META_GRAPH_URL != "https://graph.facebook.com":
            raise ValueError("META_GRAPH_URL may only be changed in development: customer tokens are sent there.")
        return self

    @property
    def is_production(self) -> bool:
        return self.ENVIRONMENT == "production"

    @property
    def is_development(self) -> bool:
        return self.ENVIRONMENT == "development"


@lru_cache
def get_settings() -> Settings:
    """Return cached settings instance — call this everywhere."""
    return Settings()
