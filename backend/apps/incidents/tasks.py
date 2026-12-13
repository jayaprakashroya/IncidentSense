from celery import shared_task


@shared_task
def detect_recurring_incidents():
    import math
    from django.db.models import Count
    from apps.tenants.models import Organization
    from apps.tickets.models import Ticket
    from apps.incidents.models import IncidentCluster

    def cosine(left, right):
        if not left or not right or len(left) != len(right):
            return 0.0
        dot = sum(a * b for a, b in zip(left, right))
        ln = math.sqrt(sum(a * a for a in left))
        rn = math.sqrt(sum(b * b for b in right))
        return dot / (ln * rn) if ln and rn else 0.0

    created = 0
    for organization in Organization.objects.filter(is_deleted=False):
        categories = Ticket.objects.filter(organization=organization, is_deleted=False).exclude(category='').values('category').annotate(count=Count('id')).filter(count__gte=5)
        for item in categories:
            category = item['category']
            tickets = list(Ticket.objects.filter(organization=organization, category=category)[:500])
            embedded = [ticket for ticket in tickets if ticket.ai_embedding is not None]
            cluster_tickets = []
            if embedded:
                seed = embedded[0]
                seed_vector = list(seed.ai_embedding)
                cluster_tickets = [ticket for ticket in embedded if cosine(seed_vector, list(ticket.ai_embedding)) >= 0.82]
            if len(cluster_tickets) < 5:
                cluster_tickets = tickets[:item['count']]
            cluster, was_created = IncidentCluster.objects.update_or_create(
                organization=organization,
                title=f'Recurring {category} incidents',
                defaults={'category': category, 'ticket_count': len(cluster_tickets), 'risk_level': 'high' if len(cluster_tickets) >= 20 else 'medium', 'status': 'active'},
            )
            cluster.tickets.set(cluster_tickets)
            created += int(was_created)
    return created
