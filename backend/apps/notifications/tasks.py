from celery import shared_task
from django.core.mail import send_mail


@shared_task(bind=True, autoretry_for=(Exception,), retry_backoff=True, max_retries=3)
def send_notification_email(self, notification_id):
    from apps.notifications.models import Notification
    notification = Notification.objects.select_related('recipient').filter(id=notification_id).first()
    if notification is None:
        return {'status': 'missing'}
    send_mail(
        notification.title,
        notification.body,
        None,
        [notification.recipient.email],
        fail_silently=False,
    )
    return {'status': 'sent'}
