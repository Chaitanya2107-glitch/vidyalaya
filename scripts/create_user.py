#!/usr/bin/env python3
"""
Create a user in the profiles table with a bcrypt-hashed password.

Auth is custom JWT — this script only writes to Postgres via Supabase.
It does NOT use Supabase Auth.

Usage:
  python scripts/create_user.py --email teacher@school.com --name "Jane Smith" --role teacher --password "secret123"

Requires in .env.local (or environment):
  NEXT_PUBLIC_SUPABASE_URL
  SUPABASE_SERVICE_ROLE_KEY
"""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

import bcrypt
from supabase import create_client

ROUNDS = 12
VALID_ROLES = {"teacher", "student"}


def load_env_local() -> None:
    env_path = Path(__file__).resolve().parent.parent / ".env.local"
    if not env_path.exists():
        return

    for line in env_path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, value = line.split("=", 1)
        os.environ.setdefault(key.strip(), value.strip())


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt(rounds=ROUNDS)
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Create a Tech Crystals user")
    parser.add_argument("--email", required=True)
    parser.add_argument("--name", required=True)
    parser.add_argument("--role", required=True, choices=sorted(VALID_ROLES))
    parser.add_argument("--password", required=True)
    args = parser.parse_args()

    if len(args.password) < 8:
        print("Password must be at least 8 characters.", file=sys.stderr)
        return 1

    load_env_local()

    url = os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "").strip()
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()

    if not url or not key:
        print(
            "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local",
            file=sys.stderr,
        )
        return 1

    email = args.email.lower().strip()
    full_name = args.name.strip()
    password_hash = hash_password(args.password)

    supabase = create_client(url, key)
    result = (
        supabase.table("profiles")
        .insert(
            {
                "email": email,
                "password_hash": password_hash,
                "full_name": full_name,
                "role": args.role,
            }
        )
        .execute()
    )

    if not result.data:
        print("Failed to create user. Check logs and migrations.", file=sys.stderr)
        return 1

    user = result.data[0]
    print(f"Created {args.role} user: {user['email']} (id: {user['id']})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
