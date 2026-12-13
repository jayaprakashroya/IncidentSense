import uuid
from django.contrib.auth.models import User
from django.db import models


class IncidentCluster(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey('tenants.Organization', on_delete=models.CASCADE, related_name='incident_clusters')
    title = models.CharField(max_length=300)
    category = models.CharField(max_length=100, blank=True)
    affected_services = models.JSONField(default=list, blank=True)
    tickets = models.ManyToManyField('tickets.Ticket', related_name='incident_clusters', blank=True)
    ticket_count = models.PositiveIntegerField(default=0)
    risk_level = models.CharField(max_length=20, default='low')
    status = models.CharField(max_length=20, default='active')
    detected_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class MajorIncident(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey('tenants.Organization', on_delete=models.CASCADE, related_name='major_incidents')
    cluster = models.ForeignKey(IncidentCluster, null=True, blank=True, on_delete=models.SET_NULL, related_name='major_incidents')
    title = models.CharField(max_length=300)
    summary = models.TextField(blank=True)
    status = models.CharField(max_length=20, default='proposed')
    approved_by = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL)
    post_mortem = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
