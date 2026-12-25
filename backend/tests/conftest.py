import os

os.environ["RATE_LIMIT_ENABLED"] = "false"  # test_security.py switches it on where it matters

# The real mail account and Meta app in backend/.env must never be used by a test.
for name in ("SMTP_HOST", "SMTP_USERNAME", "SMTP_PASSWORD", "EMAIL_REPLY_TO", "ADMIN_EMAILS",
             "META_APP_ID", "META_APP_SECRET", "WHATSAPP_CONFIG_ID", "WHATSAPP_VERIFY_TOKEN"):
    os.environ[name] = ""

import pytest
from typing import AsyncGenerator
from httpx import AsyncClient, ASGITransport
from sqlalchemy.pool import NullPool
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from app.core import mail_log
from app.main import app
from app.database import Base, get_db
from app.workers import whatsapp_sender

# In-memory SQLite by default. Set TEST_DATABASE_URL to test against a real,
# EMPTY Postgres database: every table in it is dropped when the run ends.
TEST_DATABASE_URL = os.environ.get("TEST_DATABASE_URL", "sqlite+aiosqlite:///:memory:")

engine = create_async_engine(
    TEST_DATABASE_URL,
    echo=False,
    **({} if TEST_DATABASE_URL.startswith("sqlite") else {"poolclass": NullPool}),
)
TestingSessionLocal = async_sessionmaker(
    bind=engine,
    autocommit=False,
    autoflush=False,
    expire_on_commit=False,
    class_=AsyncSession,
)

mail_log.async_session = TestingSessionLocal  # emails are noted in a session of their own
whatsapp_sender.async_session = TestingSessionLocal

@pytest.fixture(scope="session", autouse=True)
async def initialize_test_db():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
    await engine.dispose()

@pytest.fixture
async def db_session() -> AsyncGenerator[AsyncSession, None]:
    async with TestingSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()

@pytest.fixture
async def client(db_session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    # Override the get_db dependency
    async def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    async with AsyncClient(transport=ASGITransport(app=app), base_url="http://testserver") as ac:
        yield ac
    app.dependency_overrides.clear()
