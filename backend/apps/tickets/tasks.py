from celery import shared_task


@shared_task(bind=True, autoretry_for=(Exception,), retry_backoff=True, max_retries=3)
def generate_ticket_embedding(self, ticket_id):
    from apps.tickets.models import Ticket
    from apps.knowledge.services import MiniLMEmbeddingService

    ticket = Ticket.objects.filter(id=ticket_id).first()
    if ticket is None:
        return {'status': 'missing'}
    embedding = MiniLMEmbeddingService.embed_text(f'{ticket.title}\n{ticket.description}\n{ticket.category}')
    ticket.ai_embedding = embedding
    ticket.embedding_model = MiniLMEmbeddingService.model_name
    ticket.save(update_fields=['ai_embedding', 'embedding_model', 'updated_at'])
    return {'status': 'completed', 'dimensions': len(embedding)}
