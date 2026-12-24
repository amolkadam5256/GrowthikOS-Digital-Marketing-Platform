"""Add the plans from the pricing page (frontend/lib/pricing.ts). Safe to run again: existing plans keep their
prices and limits, unless you add --update.

    python -m scripts.seed_plans
    python -m scripts.seed_plans --update
"""

import asyncio
import sys

from app.database.session import async_session
from app.modules.billing.crud import create_plan, get_plan_by_slug
from app.modules.billing.schemas import PlanCreate

# The website promises 14 free days on every paid plan.
TRIAL = {"is_trial": True, "trial_days": 14}

# Nothing is unlimited: every plan says how many people, devices and workspaces it covers.
# Enterprise has no fixed price, so it is sold by contact only.
PLANS = [
    PlanCreate(
        name="Free", slug="free", description="For individuals exploring the platform",
        max_users=1, max_devices_per_user=1, max_organizations=1,
        max_workspaces=1, whatsapp_limit=500, email_limit=1_000, ai_credits_limit=0, sort_order=0,
    ),
    PlanCreate(
        name="Starter", slug="starter", description="For small businesses getting started",
        price_monthly=1999, price_yearly=19990, **TRIAL,
        max_users=3, max_devices_per_user=2, max_organizations=1,
        max_workspaces=3, whatsapp_limit=5_000, email_limit=25_000, ai_credits_limit=0, sort_order=1,
    ),
    PlanCreate(
        name="Professional", slug="professional", description="For growing businesses scaling marketing",
        price_monthly=4999, price_yearly=49990, **TRIAL,
        priority_support=True,
        max_users=10, max_devices_per_user=2, max_organizations=3,
        max_workspaces=10, whatsapp_limit=25_000, email_limit=100_000, ai_credits_limit=500, sort_order=2,
    ),
    PlanCreate(
        name="Business", slug="business", description="For agencies and larger teams",
        price_monthly=9999, price_yearly=99990, **TRIAL,
        priority_support=True,
        max_users=25, max_devices_per_user=3, max_organizations=10,
        max_workspaces=50, whatsapp_limit=100_000, email_limit=500_000, ai_credits_limit=2_000, sort_order=3,
    ),
]


async def main() -> None:
    async with async_session() as db:
        for plan in PLANS:
            stored = await get_plan_by_slug(db, plan.slug)
            if stored:
                if "--update" in sys.argv:
                    for key, value in plan.model_dump(exclude_unset=True).items():
                        setattr(stored, key, value)
                print(f"{plan.name}: {'updated' if '--update' in sys.argv else 'already there'}")
                continue
            await create_plan(db, plan)
            print(f"{plan.name}: added")
        await db.commit()


if __name__ == "__main__":
    asyncio.run(main())
