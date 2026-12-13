from celery import shared_task
from django.core.files.storage import default_storage


@shared_task(bind=True, autoretry_for=(Exception,), retry_backoff=True, max_retries=3)
def process_knowledge_document(self, document_id):
    from apps.knowledge.models import KnowledgeDocument, DocumentChunk
    from apps.knowledge.services import extract_document_text, chunk_text, checksum_text, MiniLMEmbeddingService

    document = KnowledgeDocument.objects.filter(id=document_id).first()
    if document is None:
        return {'status': 'missing'}

    document.processing_status = 'processing'
    document.save(update_fields=['processing_status'])

    try:
        if not document.s3_key:
            raise ValueError('Document has no source file')
        file_object = default_storage.open(document.s3_key, 'rb')
        suffix = document.source_name.lower()
        import tempfile
        from pathlib import Path
        suffix_name = Path(suffix).suffix or '.txt'
        with tempfile.NamedTemporaryFile(suffix=suffix_name, delete=False) as temp:
            temp.write(file_object.read())
            temp_path = temp.name

        text = extract_document_text(temp_path)
        chunks = chunk_text(text)
        embeddings = MiniLMEmbeddingService.embed_batch(chunks) if chunks else []

        seen = set()
        DocumentChunk.objects.filter(document=document).delete()
        for index, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
            checksum = checksum_text(chunk)
            if checksum in seen:
                continue
            seen.add(checksum)
            DocumentChunk.objects.create(
                organization=document.organization,
                document=document,
                chunk_index=index,
                content=chunk,
                metadata={'source_name': document.source_name, 'chunk_index': index},
                embedding=embedding,
                embedding_model=MiniLMEmbeddingService.model_name,
                checksum=checksum,
            )

        document.processing_status = 'completed'
        document.save(update_fields=['processing_status', 'updated_at'])
        return {'status': 'completed', 'chunks': len(seen)}
    except Exception as exc:
        document.processing_status = 'failed'
        document.save(update_fields=['processing_status'])
        raise
