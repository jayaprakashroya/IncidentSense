from pathlib import Path
import hashlib


class MiniLMEmbeddingService:
    model_name = 'sentence-transformers/all-MiniLM-L6-v2'
    _model = None

    @classmethod
    def get_model(cls):
        if cls._model is None:
            from sentence_transformers import SentenceTransformer
            cls._model = SentenceTransformer(cls.model_name)
        return cls._model

    @classmethod
    def embed_text(cls, text):
        vector = cls.get_model().encode(text, normalize_embeddings=True)
        return vector.tolist()

    @classmethod
    def embed_batch(cls, texts):
        vectors = cls.get_model().encode(texts, normalize_embeddings=True)
        return [vector.tolist() for vector in vectors]


def extract_document_text(file_path, mime_type=None):
    path = Path(file_path)
    suffix = path.suffix.lower()

    if suffix == '.pdf':
        from pypdf import PdfReader
        reader = PdfReader(str(path))
        pages = []
        for index, page in enumerate(reader.pages, start=1):
            text = page.extract_text() or ''
            if text.strip():
                pages.append(f'\n[Page {index}]\n{text.strip()}')
        return '\n'.join(pages)

    if suffix == '.docx':
        from docx import Document
        document = Document(str(path))
        return '\n'.join(paragraph.text for paragraph in document.paragraphs)

    if suffix in {'.txt', '.md', '.csv'}:
        return path.read_text(encoding='utf-8', errors='replace')

    if mime_type and mime_type.startswith('text/'):
        return path.read_text(encoding='utf-8', errors='replace')

    raise ValueError(f'Unsupported document type: {suffix or mime_type}')


def chunk_text(text, chunk_size=900, overlap=150):
    words = text.split()
    if not words:
        return []
    chunks = []
    start = 0
    while start < len(words):
        end = min(start + chunk_size, len(words))
        chunk = ' '.join(words[start:end]).strip()
        if chunk:
            chunks.append(chunk)
        if end == len(words):
            break
        start = max(0, end - overlap)
    return chunks


def checksum_text(text):
    return hashlib.sha256(text.encode('utf-8')).hexdigest()
