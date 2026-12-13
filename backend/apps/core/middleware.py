from django.utils.deprecation import MiddlewareMixin


class TenantContextMiddleware(MiddlewareMixin):
    def process_request(self, request):
        request.organization = None
        request.membership = None

        if not getattr(request, 'user', None) or not request.user.is_authenticated:
            return

        organization_id = request.headers.get('X-Organization-ID')
        if not organization_id:
            return

        from apps.tenants.models import Organization, Membership

        try:
            organization = Organization.objects.get(id=organization_id, is_deleted=False)
            membership = Membership.objects.select_related('role').get(
                organization=organization,
                user=request.user,
                is_active=True,
            )
        except (Organization.DoesNotExist, Membership.DoesNotExist, ValueError):
            return

        request.organization = organization
        request.membership = membership
