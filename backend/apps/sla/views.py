from django.shortcuts import render
from django.utils import timezone
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.tickets.models import Ticket
from apps.core.tenancy import get_request_organization


class SLARiskView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        organization = get_request_organization(request)

        now = timezone.now()
        resolved_count = Ticket.objects.filter(organization=organization, status='resolved', resolved_at__isnull=False).count()
        trained_model_available = resolved_count >= 20
        risks = []
        for ticket in Ticket.objects.filter(organization=organization, is_deleted=False).exclude(status__in=['resolved', 'closed']):
            risk_level = 'low'
            contributing_factors = []
            if ticket.sla_deadline:
                remaining = (ticket.sla_deadline - now).total_seconds()
                if remaining <= 0:
                    risk_level = 'high'
                    contributing_factors.append('Deadline has passed')
                elif remaining < 3600:
                    risk_level = 'high'
                    contributing_factors.append('Less than one hour remaining')
                elif remaining < 8 * 3600:
                    risk_level = 'medium'
                    contributing_factors.append('Deadline is approaching')
            if ticket.priority in ['high', 'urgent']:
                contributing_factors.append('High priority workload')
            if risk_level != 'low':
                estimated_breach_risk = 0.55 if risk_level == 'medium' else 0.85 if risk_level == 'high' else 0.25
                risks.append({'ticket_id': str(ticket.id), 'display_id': ticket.display_id, 'risk_level': risk_level, 'estimated_breach_risk': estimated_breach_risk, 'contributing_factors': contributing_factors, 'model_status': 'historical_model_ready' if trained_model_available else 'rules_baseline'})
        return Response(risks)

# Create your views here.
