from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework.test import APITestCase

# Create your tests here.

class AccountLifecycleTests(APITestCase):
    def test_password_reset_request_does_not_reveal_account_presence(self):
        response = self.client.post('/api/v1/auth/password-reset/request/', {'email': 'missing@example.com'})
        self.assertEqual(response.status_code, 200)
        self.assertIn('If the account exists', response.data['detail'])

    def test_organization_registration_and_login(self):
        response = self.client.post('/api/v1/auth/register/', {
            'name': 'Test Admin',
            'organization_name': 'Test Organization',
            'email': 'admin@example.com',
            'password': 'StrongPass123!',
        })
        self.assertEqual(response.status_code, 201)
        login = self.client.post('/api/v1/auth/login/', {'username': 'admin@example.com', 'password': 'StrongPass123!'})
        self.assertEqual(login.status_code, 200)
        self.assertIn('access', login.data)

    def test_password_reset_confirm_rejects_short_password(self):
        User.objects.create_user(username='reset@example.com', email='reset@example.com', password='OldPassword123!')
        response = self.client.post('/api/v1/auth/password-reset/confirm/', {'token': 'invalid', 'password': 'short'})
        self.assertEqual(response.status_code, 400)
