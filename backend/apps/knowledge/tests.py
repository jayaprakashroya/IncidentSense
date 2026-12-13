from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APITestCase

from apps.tenants.models import Organization, Role, Membership


class KnowledgeTenantTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(username='knowledge@example.com', password='StrongPass123!')
        self.organization = Organization.objects.create(name='Knowledge Org', slug='knowledge-org')
        role, _ = Role.objects.get_or_create(name='Tenant Admin')
        Membership.objects.create(organization=self.organization, user=self.user, role=role)
        login = self.client.post('/api/v1/auth/login/', {'username': 'knowledge@example.com', 'password': 'StrongPass123!'})
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}", HTTP_X_ORGANIZATION_ID=str(self.organization.id))

    def test_search_requires_query_or_embedding(self):
        response = self.client.post('/api/v1/knowledge/search/', {})
        self.assertEqual(response.status_code, 400)

    def test_article_creation_is_tenant_scoped(self):
        response = self.client.post('/api/v1/knowledge/articles/', {'title': 'VPN Guide', 'content': 'Troubleshooting steps'})
        self.assertEqual(response.status_code, 201)
        self.assertFalse(response.data['is_published'])

# Create your tests here.
