from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class CustomerCreate(BaseModel):
    name: str
    phone: str
    address: Optional[str] = None
    category: str = "retail"

class CustomerUpdate(BaseModel):
    name: Optional[str] = None
    address: Optional[str] = None
    category: Optional[str] = None

class CustomerResponse(BaseModel):
    id: int
    name: str
    phone: str
    address: Optional[str]
    category: str
    is_registered: bool
    created_at: datetime

    class Config:
        from_attributes = True