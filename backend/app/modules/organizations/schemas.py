from datetime import datetime
from typing import List, Optional

from pydantic import BaseModel

# Member schemas
class OrganizationMemberBase(BaseModel):
    user_id: int
    role: str = "member"

class OrganizationMemberCreate(OrganizationMemberBase):
    pass

class OrganizationMemberInDB(OrganizationMemberBase):
    id: int
    org_id: int
    created_at: datetime

    model_config = {"from_attributes": True}

# Organization schemas
class OrganizationBase(BaseModel):
    name: str

class OrganizationCreate(OrganizationBase):
    pass

class OrganizationUpdate(BaseModel):
    name: Optional[str] = None
    status: Optional[str] = None
    plan: Optional[str] = None

class OrganizationInDB(OrganizationBase):
    id: int
    plan: str
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}

# Module schemas
class ModuleBase(BaseModel):
    name: str
    description: Optional[str] = None

class ModuleCreate(ModuleBase):
    pass

class ModuleInDB(ModuleBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}

class OrganizationModuleBase(BaseModel):
    org_id: int
    module_id: int
    is_enabled: bool = False
    usage_limit: int = 0
    usage_current: int = 0

class OrganizationModuleCreate(OrganizationModuleBase):
    pass

class OrganizationModuleUpdate(BaseModel):
    is_enabled: Optional[bool] = None
    usage_limit: Optional[int] = None
    usage_current: Optional[int] = None

class OrganizationModuleInDB(OrganizationModuleBase):
    id: int
    created_at: datetime

    model_config = {"from_attributes": True}

class OrganizationWithModules(OrganizationInDB):
    modules: List[OrganizationModuleInDB] = []
