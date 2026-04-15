from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.models.price import Price
from app.schemas.price import PriceCreate, PriceUpdate, PriceResponse
from app.dependencies import get_current_user, require_owner

router = APIRouter(prefix="/prices", tags=["Prices"])


@router.get("/", response_model=List[PriceResponse])
def get_all_prices(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return db.query(Price).order_by(Price.item_name).all()


@router.post("/", response_model=PriceResponse)
def add_item(
    data: PriceCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_owner)
):
    existing = db.query(Price).filter(
        Price.item_name.ilike(data.item_name)
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Item already exists")

    price = Price(
        item_name=data.item_name.lower().strip(),
        retail_rate=data.retail_rate,
        semiwholesale_rate=data.semiwholesale_rate,
        wholesale_rate=data.wholesale_rate,
        unit=data.unit
    )
    db.add(price)
    db.commit()
    db.refresh(price)
    return price


@router.put("/{item_id}", response_model=PriceResponse)
def update_price(
    item_id: int,
    data: PriceUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_owner)
):
    price = db.query(Price).filter(Price.id == item_id).first()
    if not price:
        raise HTTPException(status_code=404, detail="Item not found")

    if data.retail_rate is not None:
        price.retail_rate = data.retail_rate
    if data.semiwholesale_rate is not None:
        price.semiwholesale_rate = data.semiwholesale_rate
    if data.wholesale_rate is not None:
        price.wholesale_rate = data.wholesale_rate
    if data.unit is not None:
        price.unit = data.unit

    db.commit()
    db.refresh(price)
    return price


@router.delete("/{item_id}")
def delete_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_owner)
):
    price = db.query(Price).filter(Price.id == item_id).first()
    if not price:
        raise HTTPException(status_code=404, detail="Item not found")

    db.delete(price)
    db.commit()
    return {"message": "Item deleted successfully"}