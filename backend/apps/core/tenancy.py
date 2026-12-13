from apps.tenants.models import Membership, Organization


def get_request_organization(request):
    organization_id = request.headers.get('X-Organization-ID')
    user = getattr(request, 'user', None)
    if not organization_id or user is None or not user.is_authenticated:
        return None

    membership = Membership.objects.select_related('organization').filter(
        organization_id=organization_id,
        user=user,
        is_active=True,
        organization__is_deleted=False,
    ).first()

    return membership.organization if membership else None
