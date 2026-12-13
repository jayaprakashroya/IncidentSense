from django.shortcuts import render
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.tenancy import get_request_organization
from apps.tenants.models import TenantSubscription, TenantCustomField


class TenantSubscriptionView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        organization = get_request_organization(request)
        subscription, _ = TenantSubscription.objects.get_or_create(organization=organization) if organization else (None, False)
        if subscription is None:
            return Response({'detail': 'Organization context is required.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'plan': subscription.plan, 'status': subscription.status, 'billing_cycle': subscription.billing_cycle, 'usage_limit': subscription.usage_limit, 'usage_count': subscription.usage_count})


class TenantCustomFieldView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        organization = get_request_organization(request)
        if organization is None:
            return Response([])
        fields = TenantCustomField.objects.filter(organization=organization, is_active=True)
        return Response([{'id': str(item.id), 'name': item.name, 'key': item.key, 'field_type': item.field_type, 'required': item.required, 'choices': item.choices} for item in fields])

    def post(self, request):
        organization = get_request_organization(request)
        name = (request.data.get('name') or '').strip()
        key = (request.data.get('key') or '').strip().lower().replace(' ', '_')
        if organization is None or not name or not key:
            return Response({'detail': 'Organization, name and key are required.'}, status=status.HTTP_400_BAD_REQUEST)
        field, created = TenantCustomField.objects.update_or_create(organization=organization, key=key, defaults={'name': name, 'field_type': request.data.get('field_type', 'text'), 'required': bool(request.data.get('required', False)), 'choices': request.data.get('choices', [])})
        return Response({'id': str(field.id), 'name': field.name, 'key': field.key}, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
