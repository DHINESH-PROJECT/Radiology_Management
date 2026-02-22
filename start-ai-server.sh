#!/bin/bash
# Radiology Management System - AI Server Startup (Linux/Mac)
# This script starts the AI analysis server

echo "================================================="
echo "  Radiology AI Analysis Server"
echo "================================================="
echo ""

# Check if Python is installed
echo "Checking Python installation..."
if command -v python3 &> /dev/null; then
    python_version=$(python3 --version)
    echo "✓ $python_version"
else
    echo "✗ Python not found. Please install Python 3.9 or higher."
    exit 1
fi

echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Virtual environment not found. Creating one..."
    python3 -m venv venv
    echo "✓ Virtual environment created"
else
    echo "✓ Virtual environment found"
fi

echo ""

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

echo ""

# Install/Update requirements
echo "Checking Python dependencies..."
pip install -q -r requirements.txt
echo "✓ Dependencies are up to date"

echo ""
echo "================================================="
echo "Starting AI Server on http://localhost:8000"
echo "API Documentation: http://localhost:8000/docs"
echo "================================================="
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start the AI server
cd scripts
python3 ai_server.py
