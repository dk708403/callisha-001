from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum

class UserRole(str, Enum):
    OWNER = "owner"
    ADMIN = "admin"
    MEMBER = "member"
    VIEWER = "viewer"

class UserProfile(BaseModel):
    id: str
    full_name: Optional[str]
    email: EmailStr
    business_name: Optional[str]
    role: UserRole
    plan: str
    phone_number: Optional[str]
    phone_verified: bool
    mfa_enabled: bool
    onboarding_completed: bool
    created_at: datetime

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    business_name: Optional[str] = None
    onboarding_completed: Optional[bool] = None

class EmailChangeRequest(BaseModel):
    new_email: EmailStr
    password_confirmation: str

class PhoneVerificationRequest(BaseModel):
    phone_number: str

class VerifyOTPRequest(BaseModel):
    code: str

class AuditLogEntry(BaseModel):
    id: str
    event_type: str
    description: Optional[str]
    ip_address: Optional[str]
    created_at: datetime
    metadata: dict

class UserSessionInfo(BaseModel):
    id: str
    device_name: Optional[str]
    browser: Optional[str]
    os: Optional[str]
    ip_address: Optional[str]
    last_active_at: datetime
    is_current: bool = False
