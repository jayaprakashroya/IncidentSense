from django.contrib.auth.models import User
from rest_framework.test import APITestCase

from apps.tenants.models import Organization, Role, Membership


class TicketTenantIsolationTests(APITestCase):
    def setUp(self):
        self.role, _ = Role.objects.get_or_create(name='Tenant Admin')
        self.user = User.objects.create_user(username='agent@example.com', email='agent@example.com', password='StrongPass123!')
        self.org_a = Organization.objects.create(name='Organization A', slug='organization-a')
        self.org_b = Organization.objects.create(name='Organization B', slug='organization-b')
        Membership.objects.create(organization=self.org_a, user=self.user, role=self.role)
        Membership.objects.create(organization=self.org_b, user=User.objects.create_user(username='b@example.com', password='StrongPass123!'), role=self.role)

    def authenticated(self):
        response = self.client.post('/api/v1/auth/login/', {'username': self.user.username, 'password': 'StrongPass123!'})
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}", HTTP_X_ORGANIZATION_ID=str(self.org_a.id))

    def test_ticket_creation_is_tenant_scoped(self):
        self.authenticated()
        response = self.client.post('/api/v1/tickets/', {'title': 'VPN failure', 'description': 'VPN cannot connect', 'priority': 'high'})
        self.assertEqual(response.status_code, 201, response.data)
        self.assertEqual(str(response.data['organization']), str(self.org_a.id))

    def test_user_cannot_list_another_tenant_ticket(self):
        from apps.tickets.models import Ticket
        Ticket.objects.create(organization=self.org_b, display_id='SD-00001', title='Private issue', description='private', requester_id=User.objects.get(username='b@example.com').id)
        self.authenticated()
        response = self.client.get('/api/v1/tickets/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['count'], 0)

    def test_missing_organization_context_is_rejected(self):
        response = self.client.post('/api/v1/auth/login/', {'username': self.user.username, 'password': 'StrongPass123!'})
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {response.data['access']}")
        ticket_response = self.client.post('/api/v1/tickets/', {'title': 'VPN failure', 'description': 'VPN cannot connect'})
        self.assertEqual(ticket_response.status_code, 400)
