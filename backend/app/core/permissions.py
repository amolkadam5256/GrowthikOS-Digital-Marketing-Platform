"""Who may do what. This file is the only place where permissions are defined.

Organization permissions come from the member's built-in role, plus any custom
roles an admin gave them. Platform permissions belong to Growthik staff.
"""

ORG_PERMISSIONS: dict[str, str] = {
    "organization.manage": "Change organization details",
    "team.read": "See team members",
    "team.manage": "Invite, change and remove team members",
    "roles.manage": "Create custom roles and give them to people",
    "workspaces.manage": "Create and change workspaces",
    "billing.read": "See plan, invoices and usage",
    "billing.manage": "Change the plan and pay invoices",
    "audit.read": "See the activity log of the organization",
    "contacts.read": "See contacts and leads",
    "contacts.write": "Add and change contacts and leads",
    "campaigns.read": "See campaigns, templates and messages",
    "campaigns.write": "Create and change campaigns, templates and messages",
    "analytics.read": "See reports and dashboards",
    "modules.manage": "Turn modules on or off and change their settings",
}

_WORK = {"contacts.read", "contacts.write", "campaigns.read", "campaigns.write", "analytics.read", "team.read"}
_VIEW = {"contacts.read", "campaigns.read", "analytics.read", "team.read"}

ROLE_PERMISSIONS: dict[str, frozenset[str]] = {
    "owner": frozenset(ORG_PERMISSIONS),
    "admin": frozenset(ORG_PERMISSIONS),
    "sub_admin": frozenset(_WORK | {"team.manage", "workspaces.manage", "audit.read", "billing.read"}),
    "member": frozenset(_WORK),
    "finance": frozenset({"team.read", "analytics.read", "billing.read", "billing.manage"}),
    "viewer": frozenset(_VIEW),
}

ROLE_LABELS: dict[str, tuple[str, str]] = {
    "owner": ("Owner", "Full control, including deleting the organization"),
    "admin": ("Admin", "Everything except deleting or transferring the organization"),
    "sub_admin": ("Sub-admin", "Runs the team and daily work. Cannot change billing or roles"),
    "member": ("Member", "Works on contacts and campaigns"),
    "finance": ("Finance", "Plan, invoices and payments only"),
    "viewer": ("Viewer", "Can look, cannot change anything"),
}

# People may only manage roles below their own.
ROLE_RANK = {"owner": 100, "admin": 80, "sub_admin": 60, "member": 20, "finance": 20, "viewer": 10}

PLATFORM_PERMISSIONS: dict[str, str] = {
    "users.read": "See all customers",
    "users.manage": "Suspend and restore customers",
    "organizations.read": "See all organizations and their plans",
    "organizations.manage": "Suspend organizations and change their modules",
    "billing.read": "See platform revenue and subscriptions",
    "audit.read": "See the platform activity log",
}


def can_manage(actor_role: str, target_role: str) -> bool:
    return ROLE_RANK.get(actor_role, 0) > ROLE_RANK.get(target_role, 0)
