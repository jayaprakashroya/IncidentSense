from django.shortcuts import render
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.notifications.models import Notification
from apps.core.tenancy import get_request_organization


class NotificationListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        organization = get_request_organization(request)
        if organization is None:
            return Response([])
        notifications = Notification.objects.filter(
            organization=organization,
            recipient=request.user,
        ).order_by('-created_at')[:50]
        return Response([{
            'id': str(item.id),
            'event_type': item.event_type,
            'title': item.title,
            'body': item.body,
            'payload': item.payload,
            'is_read': item.is_read,
            'created_at': item.created_at,
        } for item in notifications])

    def post(self, request):
        organization = get_request_organization(request)
        if organization is None:
            return Response({'detail': 'A valid organization context is required.'}, status=400)
        Notification.objects.filter(organization=organization, recipient=request.user).update(is_read=True)
        return Response({'status': 'all_read'})
