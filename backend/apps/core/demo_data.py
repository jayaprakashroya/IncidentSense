from datetime import timedelta

from django.utils import timezone

from apps.incidents.models import IncidentCluster, MajorIncident
from apps.knowledge.models import KnowledgeArticle
from apps.notifications.models import Notification
from apps.tenants.models import TenantSubscription
from apps.tickets.models import Team, Ticket


def seed_tenant_demo_data(organization, requester):
    """Idempotently seed a realistic baseline for a tenant and its features."""

    roles = {name: None for name in ('Tenant Admin', 'Support Agent', 'Manager / Team Lead', 'End User / Requester')}

    subscription, _ = TenantSubscription.objects.get_or_create(
        organization=organization,
        defaults={
            'plan': 'enterprise',
            'status': 'active',
            'billing_cycle': 'monthly',
            'usage_limit': 10000,
            'usage_count': 184,
        },
    )

    teams = {}
    for name, description in (
        ('Network Operations', 'VPN, firewall, DNS, and connectivity support'),
        ('Infrastructure', 'Database, server, cloud, and platform operations'),
        ('Service Desk', 'Endpoint, identity, email, and general support'),
    ):
        teams[name], _ = Team.objects.get_or_create(
            organization=organization,
            name=name,
            defaults={'description': description, 'is_active': True},
        )

    now = timezone.now()
    tickets = (
        ('SD-00001', 'Company VPN connection fails for remote users', 'Multiple remote employees receive an authentication timeout when connecting to the company VPN.', 'Network', 'high', 'high', 'open', teams['Network Operations'], 4),
        ('SD-00002', 'Database timeout on finance reporting system', 'The monthly finance report intermittently times out and reports connection pool exhaustion.', 'Database', 'urgent', 'critical', 'in_progress', teams['Infrastructure'], 2),
        ('SD-00003', 'Laptop cannot access shared drive', 'A Windows laptop cannot map the finance shared drive after a credential change.', 'Endpoint', 'medium', 'medium', 'resolved', teams['Service Desk'], -24),
        ('SD-00004', 'Email delay affecting the finance team', 'Finance users are receiving messages 20 to 30 minutes later than normal.', 'Email', 'medium', 'medium', 'pending', teams['Service Desk'], 8),
        ('SD-00005', 'Printer unavailable on the third floor', 'Employees cannot print or detect the shared third-floor printer.', 'Endpoint', 'low', 'low', 'new', teams['Service Desk'], 12),
        ('SD-00006', 'Password reset for retired account', 'A requester needed an account reset after a security lockout.', 'Identity', 'low', 'low', 'closed', teams['Service Desk'], -18),
    )

    seeded_tickets = []
    for display_id, title, description, category, priority, severity, status, team, deadline_hours in tickets:
        ticket, _ = Ticket.objects.update_or_create(
            organization=organization,
            display_id=display_id,
            defaults={
                'title': title,
                'description': description,
                'category': category,
                'priority': priority,
                'severity': severity,
                'status': status,
                'requester': requester,
                'assigned_team': team,
                'sla_deadline': now + timedelta(hours=deadline_hours),
                'resolved_at': now - timedelta(hours=1) if status in ('resolved', 'closed') else None,
                'custom_fields': {'affected_service': category, 'business_impact': priority.title()},
            },
        )
        seeded_tickets.append(ticket)

    articles = (
        ('VPN authentication troubleshooting', 'Confirm gateway connectivity, certificates, authentication policy, and recent network changes. Review failed authentication logs.', 'Network'),
        ('Database connection pool diagnostics', 'Check active connections, pool size, long-running queries, and database saturation during report generation.', 'Database'),
        ('Microsoft 365 email delay diagnosis', 'Verify message trace, mail flow rules, delivery queues, DNS records, and Microsoft service health.', 'Email'),
    )
    for title, content, category in articles:
        KnowledgeArticle.objects.update_or_create(
            organization=organization,
            title=title,
            defaults={'content': content, 'category': category, 'tags': [category.lower()], 'is_published': True, 'is_ai_draft': False},
        )

    Notification.objects.update_or_create(
        organization=organization,
        recipient=requester,
        title='Database incident requires attention',
        defaults={'event_type': 'sla_warning', 'body': 'SD-00002 has elevated priority and requires timely review.', 'payload': {'ticket_id': str(seeded_tickets[1].id)}, 'is_read': False},
    )

    network_cluster, _ = IncidentCluster.objects.get_or_create(
        organization=organization,
        title='VPN authentication timeouts',
        defaults={'category': 'Network', 'affected_services': ['Company VPN', 'Remote access'], 'ticket_count': 1, 'risk_level': 'high', 'status': 'active'},
    )
    network_cluster.tickets.set([seeded_tickets[0]])

    database_cluster, _ = IncidentCluster.objects.get_or_create(
        organization=organization,
        title='Database connection pool exhaustion',
        defaults={'category': 'Database', 'affected_services': ['Finance Reporting', 'Payroll'], 'ticket_count': 1, 'risk_level': 'critical', 'status': 'active'},
    )
    database_cluster.tickets.set([seeded_tickets[1]])

    MajorIncident.objects.get_or_create(
        organization=organization,
        title='Finance reporting database degradation',
        defaults={'summary': 'Intermittent database timeouts are affecting finance reporting. Human review is required.', 'status': 'proposed'},
    )

    return subscription
