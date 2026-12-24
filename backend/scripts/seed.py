import asyncio
import os

from dotenv import load_dotenv
from sqlalchemy.future import select
from app.core.config import get_settings
from app.database.session import async_session
from app.modules.users.models import User
from app.modules.organizations.crud import create_organization
from app.modules.organizations.schemas import OrganizationCreate
from app.core.security import hash_password

load_dotenv()
settings = get_settings()

ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@example.com").strip().lower()
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "")

async def seed_admin():
    if len(ADMIN_PASSWORD) < 12:
        raise SystemExit("Set ADMIN_PASSWORD (12+ characters) in backend/.env before seeding.")
    print("Seeding database...")
    async with async_session() as session:
        try:
            result = await session.execute(select(User).where(User.email == ADMIN_EMAIL))
            admin = result.scalars().first()

            if admin:
                print("Admin user already exists!")
            else:
                db_user = User(
                    email=ADMIN_EMAIL,
                    hashed_password=hash_password(ADMIN_PASSWORD),
                    name="Growthik Admin",
                    is_active=True,
                    is_superuser=True,
                    email_verified=True,
                )
                session.add(db_user)
                await session.flush()
                await create_organization(
                    session,
                    OrganizationCreate(name="Growthik Admin's Workspace"),
                    creator_id=db_user.id,
                )
                await session.commit()
                print(f"Successfully created admin superuser ({ADMIN_EMAIL}).")
        except Exception as e:
            await session.rollback()
            print(f"Error seeding database: {e}")
            raise

if __name__ == "__main__":
    asyncio.run(seed_admin())
