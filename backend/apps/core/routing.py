from django.urls import re_path

from .consumers import SmartDeskConsumer

websocket_urlpatterns = [
    re_path(r'ws/smartdesk/$', SmartDeskConsumer.as_asgi()),
]
