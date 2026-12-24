from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.modules.organizations.models import Organization, OrganizationMember, Module, OrganizationModule
from app.modules.organizations.schemas import OrganizationCreate

async def get_user_organizations(db: AsyncSession, user_id: int) -> list[Organization]:
    """Retrieve all organizations/workspaces a user belongs to."""
    result = await db.execute(
        select(Organization)
        .join(OrganizationMember)
        .where(OrganizationMember.user_id == user_id)
    )
    return list(result.scalars().all())

async def get_organization_by_id(db: AsyncSession, org_id: int) -> Organization | None:
    """Retrieve an organization by its ID."""
    result = await db.execute(
        select(Organization).where(Organization.id == org_id)
    )
    return result.scalars().first()

async def list_organizations(db: AsyncSession) -> list[Organization]:
    """Return all organizations in the system."""
    result = await db.execute(select(Organization).order_by(Organization.created_at.desc()))
    return list(result.scalars().all())

async def is_organization_member(db: AsyncSession, org_id: int, user_id: int) -> bool:
    """Check if a user is a member of an organization."""
    result = await db.execute(
        select(OrganizationMember)
        .where(OrganizationMember.org_id == org_id)
        .where(OrganizationMember.user_id == user_id)
    )
    return result.scalars().first() is not None

async def create_organization(db: AsyncSession, org_in: OrganizationCreate, creator_id: int) -> Organization:
    """Create a new organization and assign the creator as the 'owner'."""
    db_org = Organization(name=org_in.name)
    db.add(db_org)
    await db.flush()  # Generate db_org.id

    db_member = OrganizationMember(
        org_id=db_org.id,
        user_id=creator_id,
        role="owner"
    )
    db.add(db_member)
    await db.flush()
    return db_org

async def get_or_create_default_organization(db: AsyncSession, user_id: int, user_name: str | None) -> Organization:
    """Retrieve user's first workspace, or auto-create a default workspace if none exists."""
    user_orgs = await get_user_organizations(db, user_id)
    if user_orgs:
        return user_orgs[0]

    name = f"{user_name}'s Workspace" if user_name else "My Workspace"
    org_in = OrganizationCreate(name=name)
    return await create_organization(db, org_in, user_id)

async def list_modules(db: AsyncSession) -> list[Module]:
    """Return all available SaaS modules."""
    result = await db.execute(select(Module).order_by(Module.name))
    return list(result.scalars().all())

async def get_module_by_name(db: AsyncSession, name: str) -> Module | None:
    """Return a module by its unique name."""
    result = await db.execute(select(Module).where(Module.name == name))
    return result.scalars().first()

async def get_org_modules(db: AsyncSession, org_id: int) -> list[OrganizationModule]:
    """Return all entitlement records for the organization."""
    result = await db.execute(select(OrganizationModule).where(OrganizationModule.org_id == org_id))
    return list(result.scalars().all())

async def update_organization_module(
    db: AsyncSession,
    org_id: int,
    module_id: int,
    is_enabled: bool | None = None,
    usage_limit: int | None = None,
    usage_current: int | None = None,
) -> OrganizationModule | None:
    """Update module entitlement state for an organization."""
    stmt = update(OrganizationModule).where(
        OrganizationModule.org_id == org_id,
        OrganizationModule.module_id == module_id,
    )
    values = {}
    if is_enabled is not None:
        values["is_enabled"] = is_enabled
    if usage_limit is not None:
        values["usage_limit"] = usage_limit
    if usage_current is not None:
        values["usage_current"] = usage_current

    if not values:
        result = await db.execute(select(OrganizationModule).where(
            OrganizationModule.org_id == org_id,
            OrganizationModule.module_id == module_id,
        ))
        return result.scalars().first()

    await db.execute(stmt.values(**values))
    result = await db.execute(select(OrganizationModule).where(
        OrganizationModule.org_id == org_id,
        OrganizationModule.module_id == module_id,
    ))
    return result.scalars().first()
