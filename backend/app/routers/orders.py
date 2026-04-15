from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.database.session import get_db
from app.models.order import Order
from app.models.customer import Customer
from app.schemas.order import OrderResponse, OrderStatusUpdate
from app.dependencies import get_current_user
from app.services.whatsapp import (
    send_order_ready,
    send_order_collected
)

router = APIRouter(prefix="/orders", tags=["Orders"])


@router.get("/", response_model=List[OrderResponse])
def get_all_orders(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return db.query(Order).order_by(Order.created_at.desc()).all()


@router.get("/status/{status}", response_model=List[OrderResponse])
def get_orders_by_status(
    status: str,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return db.query(Order).filter(
        Order.status == status
    ).order_by(Order.created_at.desc()).all()


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order


@router.put("/{order_id}/status")
def update_order_status(
    order_id: int,
    data: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    valid_statuses = ["received", "packing", "ready", "collected"]
    if data.status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")

    order.status = data.status
    db.commit()

    # Get customer phone for WhatsApp notification
    customer = db.query(Customer).filter(
        Customer.id == order.customer_id
    ).first()

    # Send WhatsApp notification based on new status
    if customer:
        if data.status == "ready":
            send_order_ready(customer.phone, order_id)
        elif data.status == "collected":
            send_order_collected(customer.phone, order_id)

    return {"message": f"Order status updated to {data.status}"}