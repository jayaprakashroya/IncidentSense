import math
from django.shortcuts import render
from rest_framework import serializers, status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from pgvector.django import CosineDistance

from apps.knowledge.models import KnowledgeDocument, DocumentChunk, KnowledgeArticle
from apps.core.tenancy import get_request_organization


class KnowledgeDocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = KnowledgeDocument
        fields = '__all__'
        read_only_fields = ('id', 'organization', 'processing_status', 'created_at', 'updated_at')


class KnowledgeDocumentViewSet(viewsets.ModelViewSet):
    serializer_class = KnowledgeDocumentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        organization = get_request_organization(self.request)
        if organization is None:
            return KnowledgeDocument.objects.none()
        return KnowledgeDocument.objects.filter(organization=organization, is_deleted=False)

    def perform_create(self, serializer):
        organization = get_request_organization(self.request)
        if organization is None:
            raise serializers.ValidationError('A valid organization context is required.')
        serializer.save(organization=organization)

    @action(detail=False, methods=['post'])
    def upload(self, request):
        organization = get_request_organization(request)
        if organization is None:
            return Response({'detail': 'A valid organization context is required.'}, status=status.HTTP_400_BAD_REQUEST)
        uploaded = request.FILES.get('file')
        if uploaded is None:
            return Response({'detail': 'File is required.'}, status=status.HTTP_400_BAD_REQUEST)
        from pathlib import Path
        allowed_suffixes = {'.pdf', '.docx', '.txt', '.md'}
        if Path(uploaded.name).suffix.lower() not in allowed_suffixes:
            return Response({'detail': 'Only PDF, DOCX, TXT and MD documents are supported.'}, status=status.HTTP_415_UNSUPPORTED_MEDIA_TYPE)
        from django.core.files.storage import default_storage
        key = f"organizations/{organization.id}/knowledge/{uploaded.name}"
        saved_name = default_storage.save(key, uploaded)
        document = KnowledgeDocument.objects.create(
            organization=organization,
            title=request.data.get('title') or Path(uploaded.name).stem,
            description=request.data.get('description', ''),
            category=request.data.get('category', ''),
            source_name=uploaded.name,
            s3_key=saved_name,
            processing_status='queued',
            published=bool(request.data.get('published', False)),
        )
        from apps.knowledge.tasks import process_knowledge_document
        try:
            process_knowledge_document.delay(str(document.id))
        except Exception:
            document.processing_status = 'queued'
            document.save(update_fields=['processing_status'])
        return Response(KnowledgeDocumentSerializer(document).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def reprocess(self, request, pk=None):
        document = self.get_object()
        document.processing_status = 'queued'
        document.save(update_fields=['processing_status'])
        from apps.knowledge.tasks import process_knowledge_document
        try:
            process_knowledge_document.delay(str(document.id))
        except Exception:
            pass
        return Response({'id': str(document.id), 'processing_status': 'queued'})


def cosine_similarity(left, right):
    if not left or not right or len(left) != len(right):
        return 0.0
    dot = sum(a * b for a, b in zip(left, right))
    left_norm = math.sqrt(sum(a * a for a in left))
    right_norm = math.sqrt(sum(b * b for b in right))
    if not left_norm or not right_norm:
        return 0.0
    return dot / (left_norm * right_norm)


class KnowledgeSearchView(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]
    throttle_scope = 'search'

    @action(detail=False, methods=['post'])
    def search(self, request):
        organization = get_request_organization(request)
        if organization is None:
            return Response({'detail': 'A valid organization context is required.'}, status=status.HTTP_400_BAD_REQUEST)

        query_embedding = request.data.get('embedding')
        if not isinstance(query_embedding, list):
            query_text = (request.data.get('query') or '').strip()
            if not query_text:
                return Response({'detail': 'A query or embedding is required.', 'results': [], 'insufficient_evidence': True}, status=status.HTTP_400_BAD_REQUEST)
            try:
                from apps.knowledge.services import MiniLMEmbeddingService
                query_embedding = MiniLMEmbeddingService.embed_text(query_text)
            except Exception as exc:
                return Response({'detail': 'Embedding service unavailable.', 'error': str(exc), 'results': [], 'insufficient_evidence': True}, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        chunks = DocumentChunk.objects.filter(organization=organization, document__published=True).select_related('document')
        from django.db import connection
        if connection.vendor == 'postgresql':
            chunks = chunks.exclude(embedding=None).annotate(
                distance=CosineDistance('embedding', query_embedding)
            ).order_by('distance')[:50]
        ranked = []
        threshold = float(request.data.get('threshold', 0.35))
        for chunk in chunks:
            if connection.vendor == 'postgresql':
                score = 1.0 - float(chunk.distance)
            else:
                score = cosine_similarity(query_embedding, list(chunk.embedding) if chunk.embedding is not None else [])
            if score >= threshold:
                ranked.append({'document_name': chunk.document.title, 'chunk': chunk.content[:1000], 'score': round(score, 4), 'metadata': chunk.metadata})
        ranked.sort(key=lambda item: item['score'], reverse=True)
        return Response({'results': ranked[:10], 'insufficient_evidence': not ranked})


class KnowledgeArticleSerializer(serializers.ModelSerializer):
    class Meta:
        model = KnowledgeArticle
        fields = '__all__'
        read_only_fields = ('id', 'organization', 'created_at', 'updated_at')


class KnowledgeArticleViewSet(viewsets.ModelViewSet):
    serializer_class = KnowledgeArticleSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        organization = get_request_organization(self.request)
        if organization is None:
            return KnowledgeArticle.objects.none()
        return KnowledgeArticle.objects.filter(organization=organization)

    def perform_create(self, serializer):
        organization = get_request_organization(self.request)
        if organization is None:
            raise serializers.ValidationError('A valid organization context is required.')
        serializer.save(organization=organization, is_published=False)

    @action(detail=True, methods=['post'])
    def publish(self, request, pk=None):
        article = self.get_object()
        article.is_published = True
        article.save(update_fields=['is_published', 'updated_at'])
        return Response(KnowledgeArticleSerializer(article).data)
