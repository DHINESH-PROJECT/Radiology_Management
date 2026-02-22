# Radiology Management System - AI Server Startup
# This script starts the AI analysis server

Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "  Radiology AI Analysis Server" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Python is installed
Write-Host "Checking Python installation..." -ForegroundColor Yellow
try {
    $pythonVersion = python --version 2>&1
    Write-Host "✓ $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "✗ Python not found. Please install Python 3.9 or higher." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check if virtual environment exists
if (-not (Test-Path "venv")) {
    Write-Host "Virtual environment not found. Creating one..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "✓ Virtual environment created" -ForegroundColor Green
} else {
    Write-Host "✓ Virtual environment found" -ForegroundColor Green
}

Write-Host ""

# Activate virtual environment
Write-Host "Activating virtual environment..." -ForegroundColor Yellow
& ".\venv\Scripts\Activate.ps1"

Write-Host ""

# Install/Update requirements
Write-Host "Checking Python dependencies..." -ForegroundColor Yellow
try {
    pip install -q -r requirements.txt
    Write-Host "✓ Dependencies are up to date" -ForegroundColor Green
} catch {
    Write-Host "! Warning: Some dependencies may not have installed correctly" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host "Starting AI Server on http://localhost:8000" -ForegroundColor Green
Write-Host "API Documentation: http://localhost:8000/docs" -ForegroundColor Green
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Yellow
Write-Host ""

# Start the AI server
try {
    Set-Location scripts
    python ai_server.py
} catch {
    Write-Host ""
    Write-Host "✗ Server stopped" -ForegroundColor Red
} finally {
    Set-Location ..
}
