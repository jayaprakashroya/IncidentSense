# Installation and Activation Guide

## Windows prerequisites

- Python 3.12
- Node.js 24 and npm
- Git
- Docker Desktop with WSL 2
- VS Code

## Install Python dependencies

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r backend\requirements\development.txt
```

## Install frontend dependencies

```powershell
cd frontend
npm install
```

## Activate external services

### Gemini

1. Open Google AI Studio.
2. Create an API key.
3. Set `GEMINI_API_KEY` in `.env`.
4. Keep the key server-side only.

### AWS S3

1. Create a private S3 bucket.
2. Create least-privilege IAM credentials.
3. Set `AWS_STORAGE_BUCKET_NAME`, `AWS_S3_REGION_NAME`, `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`.
4. Use signed URLs for downloads and uploads.

### Docker infrastructure

```powershell
docker compose up --build
```

This starts PostgreSQL with pgvector, Redis, Django, Celery and the frontend.

## Database initialization

```powershell
cd backend
..\.venv\Scripts\python.exe manage.py migrate
..\.venv\Scripts\python.exe manage.py createsuperuser
```

## Start development processes

```powershell
cd backend
..\.venv\Scripts\python.exe manage.py runserver
```

In another terminal:

```powershell
cd backend
..\.venv\Scripts\celery.exe -A config worker -l INFO
```

Frontend:

```powershell
cd frontend
npm run dev
```
