from django.shortcuts import render
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.incidents.models import IncidentCluster, MajorIncident
from apps.core.tenancy import get_request_organization


class IncidentClusterView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        organization = get_request_organization(request)
        if organization is None:
            return Response([])
        clusters = IncidentCluster.objects.filter(organization=organization).order_by('-detected_at')[:50]
        return Response([{
            'id': str(item.id),
            'title': item.title,
            'category': item.category,
            'ticket_count': item.ticket_count,
            'risk_level': item.risk_level,
            'status': item.status,
            'affected_services': item.affected_services,
        } for item in clusters])

    def post(self, request):
        organization = get_request_organization(request)
        if organization is None:
            return Response({'detail': 'A valid organization context is required.'}, status=status.HTTP_400_BAD_REQUEST)
        category = (request.data.get('category') or 'General').strip()
        tickets = list(__import__('apps.tickets.models', fromlist=['Ticket']).Ticket.objects.filter(organization=organization, is_deleted=False, category__iexact=category)[:500])
        if not tickets:
            return Response({'created': 0, 'clusters': []})
        cluster, _ = IncidentCluster.objects.update_or_create(
            organization=organization,
            title=f'Recurring {category} incidents',
            defaults={'category': category, 'ticket_count': len(tickets), 'risk_level': 'high' if len(tickets) >= 10 else 'medium', 'status': 'active'},
        )
        cluster.tickets.set(tickets)
        return Response({'created': 1, 'clusters': [{'id': str(cluster.id), 'title': cluster.title, 'ticket_count': cluster.ticket_count, 'risk_level': cluster.risk_level}]})


class MajorIncidentView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        organization = get_request_organization(request)
        if organization is None:
            return Response([])
        incidents = MajorIncident.objects.filter(organization=organization).order_by('-created_at')[:50]
        return Response([{
            'id': str(item.id), 'title': item.title, 'status': item.status,
            'summary': item.summary, 'post_mortem': item.post_mortem,
        } for item in incidents])

    def post(self, request):
        organization = get_request_organization(request)
        if organization is None:
            return Response({'detail': 'A valid organization context is required.'}, status=status.HTTP_400_BAD_REQUEST)
        title = (request.data.get('title') or '').strip()
        if not title:
            return Response({'detail': 'Title is required.'}, status=status.HTTP_400_BAD_REQUEST)
        incident = MajorIncident.objects.create(
            organization=organization,
            title=title,
            summary=request.data.get('summary', ''),
            status='proposed',
        )
        return Response({'id': str(incident.id), 'title': incident.title, 'status': incident.status}, status=status.HTTP_201_CREATED)

    def patch(self, request):
        organization = get_request_organization(request)
        incident_id = request.data.get('incident_id')
        incident = None
        try:
            incident = MajorIncident.objects.filter(id=incident_id, organization=organization).first()
        except (TypeError, ValueError):
            incident = None
        if incident is None:
            incident = MajorIncident.objects.filter(title=incident_id, organization=organization).first()
        if incident is None:
            return Response({'detail': 'Major incident not found.'}, status=status.HTTP_404_NOT_FOUND)
        if request.data.get('approve'):
            incident.status = 'approved'
            incident.approved_by = request.user
            incident.save(update_fields=['status', 'approved_by', 'updated_at'])
        if 'post_mortem' in request.data:
            incident.post_mortem = request.data['post_mortem']
            incident.save(update_fields=['post_mortem', 'updated_at'])
        if request.data.get('generate_post_mortem'):
            from django.conf import settings
            import json
            if not getattr(settings, 'GEMINI_API_KEY', ''):
                return Response({'detail': 'GEMINI_API_KEY is not configured.'}, status=503)
            try:
                from google import genai
                client = genai.Client(api_key=settings.GEMINI_API_KEY)
                prompt = f'''Return valid JSON with incident_summary, business_impact, timeline, root_cause_hypotheses, confirmed_cause, detection_method, resolution_steps, contributing_factors, preventive_actions, responsible_teams, lessons_learned. Major incident: {incident.title}. {incident.summary}.'''
                response = client.models.generate_content(model=settings.GEMINI_MODEL, contents=prompt)
                incident.post_mortem = json.loads(response.text)
                incident.save(update_fields=['post_mortem', 'updated_at'])
            except Exception as exc:
                return Response({'detail': 'Post-mortem generation failed.', 'error': str(exc)}, status=502)
        return Response({'id': str(incident.id), 'status': incident.status, 'post_mortem': incident.post_mortem})
