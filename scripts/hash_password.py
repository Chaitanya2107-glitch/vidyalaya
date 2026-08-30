#!/usr/bin/env python3
"""
Hash a password with bcrypt (compatible with the Next.js auth system).

Usage:
  python scripts/hash_password.py "your-password"

Output is a bcrypt hash safe to store in profiles.password_hash.
Never store or log the plaintext password.
"""

from __future__ import annotations

import sys

import bcrypt

ROUNDS = 12


def hash_password(password: str) -> str:
    salt = bcrypt.gensalt(rounds=ROUNDS)
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: python scripts/hash_password.py \"your-password\"", file=sys.stderr)
        return 1

    password = sys.argv[1]
    if len(password) < 8:
        print("Password must be at least 8 characters.", file=sys.stderr)
        return 1

    print(hash_password(password))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
