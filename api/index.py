"""
UniPilot AI - Vercel Serverless Function Entrypoint
Exposes the FastAPI application to Vercel's Python Serverless Runtime.
"""
import sys
import os

# Ensure project root is available on sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from python_agent.main import app

# Vercel looks for 'app' by default
__all__ = ["app"]
