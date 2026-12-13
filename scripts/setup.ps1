$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not (Test-Path '.env')) {
    Copy-Item '.env.example' '.env'
    Write-Host 'Created .env. Fill in secrets before starting services.'
}

if (-not (Test-Path '.venv')) {
    py -3.12 -m venv .venv
}

& '.\.venv\Scripts\python.exe' -m pip install --upgrade pip
& '.\.venv\Scripts\python.exe' -m pip install -r backend\requirements\development.txt

Set-Location frontend
npm install
Set-Location $root

Write-Host 'SmartDesk setup dependencies are installed.'
Write-Host 'Next: configure .env, start Docker Desktop, and run docker compose up --build.'
