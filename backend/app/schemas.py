from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, ConfigDict, EmailStr, Field


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    email: EmailStr
    role: str


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


class ScanResponse(BaseModel):
    id: UUID
    plant_type: str
    disease_name: str | None
    confidence: float
    healthy: bool
    symptoms: list[str]
    causes: list[str]
    prevention: list[str]
    treatments: list[str]
    created_at: datetime


class VoiceQueryRequest(BaseModel):
    question: str = Field(min_length=2, max_length=500)
    scan_id: UUID | None = None
    language: str = "en"


class VoiceQueryResponse(BaseModel):
    answer: str
