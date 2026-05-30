#!/usr/bin/env bash
# Setup wrapper for Talentwale.com

echo "Checking for Python..."
if command -v python3 >/dev/null 2>&1; then
    PYTHON_CMD="python3"
elif command -v python >/dev/null 2>&1; then
    PYTHON_CMD="python"
else
    echo "Python is not installed or not in your PATH."
    echo "Please install Python 3.11+."
    exit 1
fi

echo "Starting setup..."
$PYTHON_CMD setup.py
