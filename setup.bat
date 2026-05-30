@echo off
REM Setup wrapper for Talentwale.com
title Talentwale.com Setup

echo Checking for Python...
python --version >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo Python is not installed or not in your PATH.
    echo Please install Python 3.11+ from https://www.python.org/downloads/
    echo and ensure "Add Python to PATH" is checked during installation.
    pause
    exit /b 1
)

echo Starting setup...
python setup.py

echo.
echo Setup script finished.
pause
