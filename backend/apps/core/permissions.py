from rest_framework.permissions import BasePermission

ROLE_PERMISSIONS = {
    'Super Admin': {'*'},
    'Tenant Admin': {'users.manage', 'settings.manage', 'knowledge.manage', 'tickets.manage', 'incidents.manage', 'analytics.view'},
    'Manager / Team Lead': {'tickets.manage', 'incidents.manage', 'analytics.view', 'knowledge.view'},
    'Support Agent': {'tickets.manage', 'tickets.view', 'knowledge.view', 'ai.use'},
    'Agent / Support Staff': {'tickets.manage', 'tickets.view', 'knowledge.view', 'ai.use'},
    'End User / Requester': {'tickets.create', 'tickets.view-own', 'knowledge.view'},
}


def membership_has_permission(request, permission):
    membership = getattr(request, 'membership', None)
    if membership is None:
        organization_id = request.headers.get('X-Organization-ID')
        if organization_id:
            from apps.tenants.models import Membership
            membership = Membership.objects.select_related('role', 'organization').filter(
                organization_id=organization_id,
                user=request.user,
                is_active=True,
            ).first()
        if membership is None:
            return False
    role_name = membership.role.name
    return '*' in ROLE_PERMISSIONS.get(role_name, set()) or permission in ROLE_PERMISSIONS.get(role_name, set())


class TenantPermission(BasePermission):
    required_permission = 'tickets.view'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        required = getattr(view, 'required_permission', self.required_permission)
        return membership_has_permission(request, required)


class TenantAdminPermission(BasePermission):
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        membership = getattr(request, 'membership', None)
        return membership is not None and membership.role.name in {'Tenant Admin', 'Super Admin'}
