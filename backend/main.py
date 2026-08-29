"""
Tech Crystals — Auth API

Handles user registration and login with bcrypt password hashing.
Writes to Supabase Postgres via the service role key (server-side only).
"""

import os
from typing import Literal

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr, Field
from supabase import Client, create_client

load_dotenv()

SUPABASE_URL = os.environ.get("SUPABASE_URL", "")
SUPABASE_SERVICE_ROLE_KEY = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")

if not SUPABASE_URL or not SUPABASE_SERVICE_ROLE_KEY:
    raise RuntimeError(
        "SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set. "
        "Copy backend/.env.example to backend/.env and fill in values."
    )

supabase: Client = create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto", bcrypt__rounds=12)

app = FastAPI(title="Tech Crystals Auth API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["POST"],
    allow_headers=["Content-Type"],
)


class RegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)
    full_name: str = Field(min_length=2, max_length=100)
    role: Literal["teacher", "student"]


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=72)


class UserResponse(BaseModel):
    id: str
    email: str
    full_name: str
    role: str


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/auth/register", status_code=201)
def register(body: RegisterRequest) -> UserResponse:
    email = body.email.lower().strip()
    full_name = body.full_name.strip()

    existing = (
        supabase.table("profiles")
        .select("id")
        .eq("email", email)
        .maybe_single()
        .execute()
    )

    if existing.data:
        raise HTTPException(status_code=409, detail="An account with this email already exists.")

    password_hash = pwd_context.hash(body.password)

    result = (
        supabase.table("profiles")
        .insert(
            {
                "email": email,
                "password_hash": password_hash,
                "full_name": full_name,
                "role": body.role,
            }
        )
        .execute()
    )

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create account.")

    row = result.data[0]
    return UserResponse(
        id=row["id"],
        email=row["email"],
        full_name=row["full_name"],
        role=row["role"],
    )


@app.post("/auth/login")
def login(body: LoginRequest) -> UserResponse:
    email = body.email.lower().strip()

    result = (
        supabase.table("profiles")
        .select("id, email, full_name, role, password_hash")
        .eq("email", email)
        .maybe_single()
        .execute()
    )

    row = result.data
    if not row or not pwd_context.verify(body.password, row["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password.")

    return UserResponse(
        id=row["id"],
        email=row["email"],
        full_name=row["full_name"],
        role=row["role"],
    )
