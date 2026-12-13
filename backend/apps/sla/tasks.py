from celery import shared_task


@shared_task
def detect_sla_risk_breaches():
    from django.utils import timezone
    from apps.sla.models import SLAEvent
    from apps.notifications.models import Notification

    now = timezone.now()
    events = SLAEvent.objects.filter(completed_at=None, resolution_deadline__lte=now, resolution_breached=False).select_related('organization', 'ticket')
    for event in events:
        event.resolution_breached = True
        event.save(update_fields=['resolution_breached', 'updated_at'])
        if event.ticket.assigned_agent:
            Notification.objects.create(
                organization=event.organization,
                recipient=event.ticket.assigned_agent,
                event_type='sla.breach',
                title='SLA breach detected',
                body=f'{event.ticket.display_id} has breached its resolution deadline.',
                payload={'ticket_id': str(event.ticket_id)},
            )
    return events.count()
