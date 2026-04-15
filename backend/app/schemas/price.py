from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class PriceCreate(BaseModel):
    item_name: str
    retail_rate: int
    semiwholesale_rate: int
    wholesale_rate: int
    unit: str = "kg"

class PriceUpdate(BaseModel):
    retail_rate: Optional[int] = None
    semiwholesale_rate: Optional[int] = None
    wholesale_rate: Optional[int] = None
    unit: Optional[str] = None

class PriceResponse(BaseModel):
    id: int
    item_name: str
    retail_rate: int
    semiwholesale_rate: int
    wholesale_rate: int
    unit: str
    updated_at: datetime

    class Config:
        from_attributes = True