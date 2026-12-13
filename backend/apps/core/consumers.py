from urllib.parse import parse_qs
from channels.generic.websocket import AsyncJsonWebsocketConsumer


class SmartDeskConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        raw_query = self.scope.get('query_string', b'')
        params = parse_qs(raw_query.decode() if isinstance(raw_query, bytes) else str(raw_query))
        organization_id = params.get('organization', [None])[0]
        token = params.get('token', [None])[0]
        if not organization_id or not token:
            await self.close(code=4403)
            return

        try:
            from rest_framework_simplejwt.tokens import UntypedToken
            UntypedToken(token)
            from rest_framework_simplejwt.authentication import JWTAuthentication
            validated = JWTAuthentication().get_validated_token(token)
            user = await self.get_user(validated['user_id'])
            allowed = await self.user_belongs_to_organization(user, organization_id)
        except Exception:
            await self.close(code=4401)
            return

        if not allowed:
            await self.close(code=4403)
            return

        self.organization_id = organization_id
        normalized_group = f"org_{organization_id.replace('-', '_')}"
        await self.channel_layer.group_add(normalized_group, self.channel_name)
        await self.accept()

    async def disconnect(self, code):
        organization_id = getattr(self, 'organization_id', None)
        if organization_id:
            await self.channel_layer.group_discard(f"org_{organization_id.replace('-', '_')}", self.channel_name)

    async def smartdesk_event(self, event):
        await self.send_json(event['payload'])

    async def get_user(self, user_id):
        from django.contrib.auth.models import User
        from asgiref.sync import sync_to_async
        return await sync_to_async(User.objects.filter(id=user_id, is_active=True).first)()

    async def user_belongs_to_organization(self, user, organization_id):
        if user is None:
            return False
        from apps.tenants.models import Membership
        from asgiref.sync import sync_to_async
        return await sync_to_async(Membership.objects.filter(organization_id=organization_id, user=user, is_active=True).exists)()
