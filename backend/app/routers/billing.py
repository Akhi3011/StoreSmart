from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.order import Order
from app.models.customer import Customer
from app.services.ai_parser import parse_order_text, parse_order_image
from app.services.bill_engine import calculate_bill, format_bill_text
from app.services.whatsapp import send_bill, send_registration_guide
from app.dependencies import get_current_user
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/billing", tags=["Billing"])


class TextBillRequest(BaseModel):
    customer_id: int
    order_text: str


class ImageBillRequest(BaseModel):
    customer_id: int
    image_base64: str


class ManualBillRequest(BaseModel):
    customer_id: int
    items: list


@router.post("/scan-text")
def bill_from_text(
    data: TextBillRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """Parse order from text and calculate bill."""
    customer = db.query(Customer).filter(
        Customer.id == data.customer_id
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # AI parses the text
    parsed_items = parse_order_text(data.order_text)
    if not parsed_items:
        raise HTTPException(
            status_code=400,
            detail="Could not understand the order. Please try again."
        )

    # Calculate bill
    bill = calculate_bill(parsed_items, customer.category, db)
    bill_text = format_bill_text(bill)

    return {
        "customer": customer.name,
        "category": customer.category,
        "bill": bill,
        "bill_text": bill_text
    }


@router.post("/scan-image")
def bill_from_image(
    data: ImageBillRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """Parse order from camera image and calculate bill."""
    customer = db.query(Customer).filter(
        Customer.id == data.customer_id
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # AI reads the image
    parsed_items = parse_order_image(data.image_base64)
    if not parsed_items:
        raise HTTPException(
            status_code=400,
            detail="Could not read items from image. Please try again."
        )

    # Calculate bill
    bill = calculate_bill(parsed_items, customer.category, db)
    bill_text = format_bill_text(bill)

    return {
        "customer": customer.name,
        "category": customer.category,
        "bill": bill,
        "bill_text": bill_text
    }


@router.post("/generate")
def generate_final_bill(
    data: ManualBillRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    """Generate final bill and save order to database."""
    customer = db.query(Customer).filter(
        Customer.id == data.customer_id
    ).first()
    if not customer:
        raise HTTPException(status_code=404, detail="Customer not found")

    # Calculate bill with rates
    bill = calculate_bill(data.items, customer.category, db)

    # Save order to database
    order = Order(
        customer_id=customer.id,
        items=bill["items"],
        total=bill["total"],
        status="collected",
        source="walkin"
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    # Format bill text
    bill_text = format_bill_text(bill, order.id)

    # Send WhatsApp to customer
    send_bill(customer.phone, bill_text)

    return {
        "order_id": order.id,
        "customer": customer.name,
        "bill": bill,
        "bill_text": bill_text,
        "message": "Bill generated and sent to customer WhatsApp"
    }