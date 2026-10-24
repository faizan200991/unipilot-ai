"""Sign in to YOUR Supabase project and print an access token for testing the API in /docs.
Run from the project root:  python python_agent/get_test_token.py
Reads VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY from .env. The token expires after about an hour.
Treat it like a password: don't share or commit it."""
import getpass
import os

import httpx
from dotenv import load_dotenv

load_dotenv()
url = os.getenv("VITE_SUPABASE_URL") or os.getenv("SUPABASE_URL")
key = os.getenv("VITE_SUPABASE_PUBLISHABLE_KEY") or os.getenv("SUPABASE_ANON_KEY")
if not url or not key:
    raise SystemExit("Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY to your .env first.")

email = input("Email of a user you created in Supabase > Authentication > Users: ").strip()
password = getpass.getpass("Password (hidden): ")
res = httpx.post(
    f"{url.rstrip('/')}/auth/v1/token?grant_type=password",
    headers={"apikey": key, "Content-Type": "application/json"},
    json={"email": email, "password": password},
    timeout=15,
)
if res.status_code != 200:
    raise SystemExit(f"Sign-in failed ({res.status_code}): {res.json().get('msg') or res.text}")
print("\nPaste this into the 'authorization' field in /docs (including the word Bearer):\n")
print("Bearer " + res.json()["access_token"])
