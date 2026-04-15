from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from app.database.session import Base

class Price(Base):
    __tablename__ = "prices"

    id = Column(Integer, primary_key=True, index=True)
    item_name = Column(String, unique=True, index=True, nullable=False)
    retail_rate = Column(Integer, nullable=False)
    semiwholesale_rate = Column(Integer, nullable=False)
    wholesale_rate = Column(Integer, nullable=False)
    unit = Column(String, default="kg")
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())