from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APITestCase

from apps.tenants.models import Organization, Role, Membership


class AIEndpointTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='ai@example.com', password='StrongPass123!')
        self.organization = Organization.objects.create(name='AI Org', slug='ai-org')
        role, _ = Role.objects.get_or_create(name='Support Agent')
        Membership.objects.create(organization=self.organization, user=self.user, role=role)
        login = self.client.post('/api/v1/auth/login/', {'username': 'ai@example.com', 'password': 'StrongPass123!'})
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}", HTTP_X_ORGANIZATION_ID=str(self.organization.id))

    def test_classification_requires_description(self):
        response = self.client.post('/api/v1/ai/classify/', {})
        self.assertEqual(response.status_code, 400)

    def test_sentiment_requires_text(self):
        response = self.client.post('/api/v1/ai/sentiment/', {})
        self.assertEqual(response.status_code, 400)


# Create your tests here.
