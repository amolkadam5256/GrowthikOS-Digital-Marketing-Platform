// ── Enterprise Module Framework – Module Generator ──────────────────────────
// Developer experience tool for generating new module scaffolding.
// Generates all required files for a new module following the framework.
//
// Usage: npx ts-node scripts/generate-module.ts <slug> <name> <category>
//
// This generates:
//   - Frontend: module manifest, page routes, store, services, hooks
//   - Backend: models, schemas, crud, router, __init__
//   - Alembic migration stub

import * as fs from "fs";
import * as path from "path";

// ── Configuration ───────────────────────────────────────────────────────────
const FRONTEND_ROOT = path.resolve(__dirname, "../../frontend");
const BACKEND_ROOT = path.resolve(__dirname, "../../backend");

const CATEGORIES = [
  "communication",
  "marketing",
  "sales",
  "analytics",
  "productivity",
  "ai",
  "content",
  "finance",
] as const;

type Category = (typeof CATEGORIES)[number];

// ── Templates ───────────────────────────────────────────────────────────────

function generateFrontendManifest(slug: string, name: string, category: Category): string {
  const constName = toCamelCase(slug);
  return `import {
  LayoutDashboard,
  BarChart3,
  Settings2,
  Bell,
  FileText,
  Users,
  Shield,
  ScrollText,
  HelpCircle,
  type LucideIcon,
} from "lucide-react";
import type { ModuleManifest } from "@/lib/framework";
import { registerModule } from "@/lib/framework";

// ── ${name} Module Manifest ──────────────────────────────────────────────
const ${constName}Manifest: ModuleManifest = {
  slug: "${slug}",
  name: "${name}",
  shortName: "${name.split(" ")[0]}",
  description: "${name} module for GrowthikOS.",
  longDescription: "Complete ${name.toLowerCase()} management with dashboard, reports, settings, and integrations.",
  version: "1.0.0",
  icon: LayoutDashboard as LucideIcon,
  category: "${category}",
  status: "active",
  health: "unknown",
  requiredPlan: "starter",
  permissions: ["read", "write", "delete", "export"],
  dependencies: [],
  route: "/tools/${slug}",
  defaultRoute: "/tools/${slug}/overview",
  settingsRoute: "/tools/${slug}/settings",
  navigation: [
    { slug: "overview", label: "Overview", icon: LayoutDashboard, description: "${name} dashboard overview" },
    { slug: "reports", label: "Reports", icon: BarChart3, description: "Analytics and reports" },
    { slug: "notifications", label: "Notifications", icon: Bell, description: "Module notifications" },
    { slug: "documentation", label: "Documentation", icon: FileText, description: "API docs and guides" },
    { slug: "users", label: "Users", icon: Users, description: "User management" },
    { slug: "permissions", label: "Permissions", icon: Shield, description: "Role-based access" },
    { slug: "logs", label: "Logs", icon: ScrollText, description: "Activity logs" },
    { slug: "settings", label: "Settings", icon: Settings2, description: "Module configuration" },
  ],
  widgets: [],
  quickActions: [],
  searchKeywords: [
    { term: "${slug}", category: "module", href: "/tools/${slug}" },
  ],
  theme: {
    accent: "primary",
    iconBg: "bg-primary-500/15",
    iconText: "text-primary-400",
  },
  api: {
    baseUrl: "/api/v1/${slug}",
    endpoints: [
      { name: "list", path: "/", method: "GET" },
      { name: "create", path: "/", method: "POST" },
      { name: "get", path: "/{id}", method: "GET" },
      { name: "update", path: "/{id}", method: "PUT" },
      { name: "delete", path: "/{id}", method: "DELETE" },
    ],
  },
  owner: "GrowthikOS",
};

export function register${toPascalCase(slug)}Module(): void {
  registerModule(${constName}Manifest);
}

export default ${constName}Manifest;
`;
}

function generateBackendModels(slug: string, name: string): string {
  const className = toPascalCase(slug);
  return `"""${name} Module – Database Models."""

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text, JSON, Index
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func

from app.database import Base


class ${className}Record(Base):
    """${name} module primary entity."""

    __tablename__ = "${slug.replace(/-/g, "_")}_records"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(500), nullable=False)
    description = Column(Text, nullable=True)
    status = Column(String(20), nullable=False, default="active")
    metadata_json = Column(JSON, nullable=True)
    created_by = Column(Integer, ForeignKey("user.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    __table_args__ = (
        Index("ix_${slug.replace(/-/g, "_")}_org", "org_id", "created_at"),
    )
`;
}

function generateBackendSchemas(slug: string, name: string): string {
  const className = toPascalCase(slug);
  return `"""${name} Module – Pydantic Schemas."""

from datetime import datetime
from typing import Any, Optional
from pydantic import BaseModel


class ${className}Base(BaseModel):
    name: str
    description: Optional[str] = None
    status: str = "active"
    metadata_json: Optional[dict[str, Any]] = None


class ${className}Create(${className}Base):
    pass


class ${className}Update(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    metadata_json: Optional[dict[str, Any]] = None


class ${className}Response(${className}Base):
    id: int
    org_id: int
    created_by: Optional[int] = None
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
`;
}

function generateBackendCrud(slug: string, name: string): string {
  const className = toPascalCase(slug);
  const tableName = `${slug.replace(/-/g, "_")}_records`;
  return `"""${name} Module – CRUD Operations."""

from typing import Optional, Sequence
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from .models import ${className}Record
from .schemas import ${className}Create, ${className}Update


async def create(db: AsyncSession, data: ${className}Create, org_id: int, user_id: Optional[int] = None) -> ${className}Record:
    record = ${className}Record(**data.model_dump(), org_id=org_id, created_by=user_id)
    db.add(record)
    await db.commit()
    await db.refresh(record)
    return record


async def get(db: AsyncSession, record_id: int) -> Optional[${className}Record]:
    result = await db.execute(select(${className}Record).where(${className}Record.id == record_id))
    return result.scalar_one_or_none()


async def list_records(db: AsyncSession, org_id: int, skip: int = 0, limit: int = 100) -> Sequence[${className}Record]:
    result = await db.execute(
        select(${className}Record).where(${className}Record.org_id == org_id).offset(skip).limit(limit).order_by(${className}Record.created_at.desc())
    )
    return result.scalars().all()


async def update(db: AsyncSession, record_id: int, data: ${className}Update) -> Optional[${className}Record]:
    record = await get(db, record_id)
    if not record:
        return None
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(record, key, value)
    await db.commit()
    await db.refresh(record)
    return record


async def delete(db: AsyncSession, record_id: int) -> bool:
    from sqlalchemy import delete as sql_delete
    result = await db.execute(sql_delete(${className}Record).where(${className}Record.id == record_id))
    await db.commit()
    return result.rowcount > 0


async def count(db: AsyncSession, org_id: int) -> int:
    result = await db.execute(
        select(func.count(${className}Record.id)).where(${className}Record.org_id == org_id)
    )
    return result.scalar_one()
`;
}

function generateBackendRouter(slug: string, name: string): string {
  const className = toPascalCase(slug);
  return `"""${name} Module – API Endpoints."""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from . import crud, schemas

router = APIRouter()


@router.post("/", response_model=schemas.${className}Response, status_code=201)
async def create(
    data: schemas.${className}Create,
    org_id: int = Query(...),
    db: AsyncSession = Depends(get_db),
):
    return await crud.create(db, data, org_id)


@router.get("/", response_model=list[schemas.${className}Response])
async def list_records(
    org_id: int = Query(...),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: AsyncSession = Depends(get_db),
):
    return await crud.list_records(db, org_id, skip=skip, limit=limit)


@router.get("/{record_id}", response_model=schemas.${className}Response)
async def get(record_id: int, db: AsyncSession = Depends(get_db)):
    record = await crud.get(db, record_id)
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    return record


@router.patch("/{record_id}", response_model=schemas.${className}Response)
async def update(record_id: int, data: schemas.${className}Update, db: AsyncSession = Depends(get_db)):
    record = await crud.update(db, record_id, data)
    if not record:
        raise HTTPException(status_code=404, detail="Record not found")
    return record


@router.delete("/{record_id}", status_code=204)
async def delete(record_id: int, db: AsyncSession = Depends(get_db)):
    deleted = await crud.delete(db, record_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Record not found")
`;
}

function generateBackendInit(name: string): string {
  return `# ${name} Module
from .router import router

__all__ = ["router"]
`;
}

// ── Helpers ─────────────────────────────────────────────────────────────────
function toCamelCase(str: string): string {
  return str.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function toPascalCase(str: string): string {
  return str
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join("");
}

function mkdirSafe(dir: string): void {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

// ── Generator ───────────────────────────────────────────────────────────────
export function generateModule(slug: string, name: string, category: Category): void {
  if (!CATEGORIES.includes(category)) {
    throw new Error(`Invalid category "${category}". Must be one of: ${CATEGORIES.join(", ")}`);
  }

  console.log(`\n🔧 Generating module: ${name} (${slug})`);
  console.log(`   Category: ${category}\n`);

  // ── Frontend ────────────────────────────────────────────────────────────
  const feModuleDir = path.join(FRONTEND_ROOT, "app", "(dashboard)", "tools", slug);
  mkdirSafe(feModuleDir);

  // Manifest
  const manifestPath = path.join(FRONTEND_ROOT, "features", "tools", `${slug}-manifest.ts`);
  fs.writeFileSync(manifestPath, generateFrontendManifest(slug, name, category));
  console.log(`  ✅ ${manifestPath}`);

  // Overview page
  const overviewDir = path.join(feModuleDir, "overview");
  mkdirSafe(overviewDir);
  fs.writeFileSync(
    path.join(overviewDir, "page.tsx"),
    `"use client";

import { ModuleOverview } from "@/components/framework";
import ${toCamelCase(slug)}Manifest from "@/features/tools/${slug}-manifest";

export default function ${toPascalCase(slug)}OverviewPage() {
  return <ModuleOverview manifest={${toCamelCase(slug)}Manifest} />;
}
`
  );
  console.log(`  ✅ ${path.join(overviewDir, "page.tsx")}`);

  // Settings page
  const settingsDir = path.join(feModuleDir, "settings");
  mkdirSafe(settingsDir);
  fs.writeFileSync(
    path.join(settingsDir, "page.tsx"),
    `"use client";

import { ModuleSettings } from "@/components/framework";
import ${toCamelCase(slug)}Manifest from "@/features/tools/${slug}-manifest";

export default function ${toPascalCase(slug)}SettingsPage() {
  return <ModuleSettings manifest={${toCamelCase(slug)}Manifest} />;
}
`
  );
  console.log(`  ✅ ${path.join(settingsDir, "page.tsx")}`);

  // ── Backend ─────────────────────────────────────────────────────────────
  const beModuleDir = path.join(BACKEND_ROOT, "app", "modules", slug);
  mkdirSafe(beModuleDir);

  const files: [string, string][] = [
    ["models.py", generateBackendModels(slug, name)],
    ["schemas.py", generateBackendSchemas(slug, name)],
    ["crud.py", generateBackendCrud(slug, name)],
    ["router.py", generateBackendRouter(slug, name)],
    ["__init__.py", generateBackendInit(name)],
  ];

  for (const [filename, content] of files) {
    const filePath = path.join(beModuleDir, filename);
    fs.writeFileSync(filePath, content);
    console.log(`  ✅ ${filePath}`);
  }

  console.log(`\n✅ Module "${name}" generated successfully!`);
  console.log(`\nNext steps:`);
  console.log(`  1. Import and register the frontend manifest in features/tools/modules.ts`);
  console.log(`  2. Import and register the backend router in app/api/v1/api.py`);
  console.log(`  3. Run: alembic revision --autogenerate -m "add ${slug} tables"`);
  console.log(`  4. Run: alembic upgrade head`);
}

// ── CLI Entry Point ─────────────────────────────────────────────────────────
if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.error("Usage: npx ts-node scripts/generate-module.ts <slug> <name> <category>");
    console.error(`Categories: ${CATEGORIES.join(", ")}`);
    process.exit(1);
  }
  generateModule(args[0], args[1], args[2] as Category);
}
