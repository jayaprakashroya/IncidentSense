import uuid
from django.db import models


class SLAConfiguration(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey('tenants.Organization', on_delete=models.CASCADE, related_name='sla_configs')
    priority = models.CharField(max_length=20)
    response_target_minutes = models.PositiveIntegerField()
    resolution_target_minutes = models.PositiveIntegerField()
    working_hours = models.JSONField(default=dict, blank=True)

    class Meta:
        unique_together = ('organization', 'priority')


class SLAEvent(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey('tenants.Organization', on_delete=models.CASCADE, related_name='sla_events')
    ticket = models.ForeignKey('tickets.Ticket', on_delete=models.CASCADE, related_name='sla_events')
    response_deadline = models.DateTimeField(null=True, blank=True)
    resolution_deadline = models.DateTimeField(null=True, blank=True)
    response_breached = models.BooleanField(default=False)
    resolution_breached = models.BooleanField(default=False)
    paused_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)
