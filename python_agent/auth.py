"""
UniPilot AI - Authentication & Security Module
Validates Supabase Auth JWT access tokens, enforces user ownership, and protects automation endpoints.
"""
import os
from typing import Optional
from dataclasses import dataclass

try:
    from fastapi import HTTPException, Header, Depends, status
except ImportError:
    # Fallback for unit test execution without fastapi installed
    class HTTPException(Exception):
        def __init__(self, status_code: int, detail: str):
            self.status_code = status_code
            self.detail = detail
            super().__init__(detail)

    def Header(default=None, **kwargs):
        return default

    def Depends(fn):
        return fn

    status = type('Status', (), {'HTTP_401_UNAUTHORIZED': 401, 'HTTP_403_FORBIDDEN': 403})


@dataclass
class UserContext:
    user_id: str
    email: Optional[str] = None
    role: str = "authenticated"


def _verify_with_supabase_auth(token: str, supabase_url: str, api_key: str) -> UserContext:
    """Ask Supabase Auth who this token belongs to. Anything other than a clear 'yes' is a rejection."""
    import httpx
    try:
        res = httpx.get(
            f"{supabase_url.rstrip('/')}/auth/v1/user",
            headers={"Authorization": f"Bearer {token}", "apikey": api_key},
            timeout=10,
        )
    except Exception:
        raise HTTPException(status_code=503, detail="Could not verify your login right now. Please try again.")
    if res.status_code != 200:
        raise HTTPException(status_code=401, detail="Invalid or expired login token.")
    try:
        user = res.json()
    except Exception:
        raise HTTPException(status_code=503, detail="Invalid authentication service response.")
    if not isinstance(user, dict) or not isinstance(user.get("id"), str) or not user.get("id") or user.get("role") != "authenticated":
        raise HTTPException(status_code=401, detail="Invalid or expired login token.")
    return UserContext(user_id=user["id"], email=user.get("email"), role=user.get("role", "authenticated"))


def verify_supabase_token(token: str) -> UserContext:
    """Fail closed unless a configured Supabase Auth service verifies the identity."""
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_ANON_KEY") or os.getenv("SUPABASE_SERVICE_ROLE_KEY")
    if not url or not key:
        raise HTTPException(status_code=503, detail="Authentication is not configured.")
    if not token or len(token) > 8192:
        raise HTTPException(status_code=401, detail="Invalid login token.")
    return _verify_with_supabase_auth(token, url, key)


def get_current_user(
    authorization: Optional[str] = Header(None, alias="Authorization", include_in_schema=False),
) -> UserContext:
    if not isinstance(authorization, str):
        raise HTTPException(status_code=401, detail="Authentication required.")
    parts = authorization.split()
    if len(parts) != 2 or parts[0].lower() != "bearer":
        raise HTTPException(status_code=401, detail="Invalid authorization format.")
    return verify_supabase_token(parts[1])


def verify_automation_secret(
    x_automation_secret: Optional[str] = Header(None, alias="X-Automation-Secret"),
) -> bool:
    """System-wide jobs require a separately configured, non-empty secret."""
    import hmac
    configured = os.getenv("AUTOMATION_SECRET_TOKEN")
    if not configured or len(configured) < 32 or not isinstance(x_automation_secret, str):
        raise HTTPException(status_code=401, detail="Automation authorization required.")
    if not hmac.compare_digest(configured.encode(), x_automation_secret.encode()):
        raise HTTPException(status_code=401, detail="Automation authorization required.")
    return True
