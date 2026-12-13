import uuid
from django.contrib.auth.models import User
from django.db import models


class TicketAnalysis(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey('tenants.Organization', on_delete=models.CASCADE, related_name='ticket_analyses')
    ticket = models.ForeignKey('tickets.Ticket', on_delete=models.CASCADE, related_name='ai_analyses')
    analysis_type = models.CharField(max_length=50)
    payload = models.JSONField(default=dict)
    evidence = models.JSONField(default=list, blank=True)
    model_name = models.CharField(max_length=100, blank=True)
    prompt_version = models.CharField(max_length=50, blank=True)
    status = models.CharField(max_length=20, default='completed')
    validation_errors = models.JSONField(default=list, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class AIRecommendation(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    organization = models.ForeignKey('tenants.Organization', on_delete=models.CASCADE, related_name='ai_recommendations')
    ticket = models.ForeignKey('tickets.Ticket', on_delete=models.CASCADE, related_name='ai_recommendations')
    recommendation_type = models.CharField(max_length=50)
    payload = models.JSONField(default=dict)
    evidence = models.JSONField(default=list, blank=True)
    confidence_label = models.CharField(max_length=20, blank=True)
    model_name = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=20, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)


class AIRecommendationOutcome(models.Model):
    recommendation = models.OneToOneField(AIRecommendation, on_delete=models.CASCADE, related_name='outcome')
    actor = models.ForeignKey(User, on_delete=models.PROTECT)
    decision = models.CharField(max_length=20)
    edited_payload = models.JSONField(default=dict, blank=True)
    resolution_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
