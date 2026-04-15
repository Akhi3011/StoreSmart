from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class OrderItem(BaseModel):
    name: str
    quantity: float
    unit: str
    rate: int
    subtotal: int

class OrderCreate(BaseModel):
    customer_id: int
    items: List[OrderItem]
    total: int
    source: str = "whatsapp"

class OrderStatusUpdate(BaseModel):
    status: str

class OrderResponse(BaseModel):
    id: int
    customer_id: int
    items: list
    total: int
    status: str
    source: str
    created_at: datetime

    class Config:
        from_attributes = True