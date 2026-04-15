from fastapi import APIRouter, Request, Depends
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.customer import Customer
from app.models.order import Order
from app.services.ai_parser import parse_order_text, extract_customer_details
from app.services.bill_engine import calculate_bill, format_bill_text
from app.services.whatsapp import (
    send_whatsapp,
    send_order_received,
    send_bill,
    send_registration_guide
)

router = APIRouter(prefix="/webhook", tags=["Webhook"])

GREETINGS = [
    "hi", "hello", "hey", "helo", "hai", "ok", "okay",
    "thanks", "thank you", "నమస్కారం", "హలో", "హాయ్",
    "ధన్యవాదాలు", "good morning", "good evening",
    "good night", "bye", "byee", "👍", "🙏"
]


def is_greeting(text: str) -> bool:
    return text.lower().strip() in GREETINGS


@router.post("/whatsapp")
async def whatsapp_webhook(
    request: Request,
    db: Session = Depends(get_db)
):
    form_data = await request.form()

    from_number = str(
        form_data.get("From", "")
    ).replace("whatsapp:", "")
    message_body = str(form_data.get("Body", "")).strip()

    if not from_number or not message_body:
        return PlainTextResponse("OK")

    # Check if customer exists
    customer = db.query(Customer).filter(
        Customer.phone == from_number
    ).first()

    # ── STEP 1: BRAND NEW — never messaged before ──
    if not customer:
        customer = Customer(
            name="PENDING",
            phone=from_number,
            is_registered=False,
            category="retail"
        )
        db.add(customer)
        db.commit()
        db.refresh(customer)

        send_whatsapp(
            from_number,
            "మీరు ఇంకా నమోదు కాలేదు.\n"
            "దయచేసి మీ పేరు మరియు చిరునామా పంపండి.\n"
            "ఉదాహరణ: పేరు: రాజేష్, చిరునామా: తిరుపతి\n\n"
            "You are not registered yet.\n"
            "Please send your Name and Address.\n"
            "Example: Name: Rajesh, Address: Tirupati"
        )
        return PlainTextResponse("OK")

    # ── STEP 2: WAITING FOR DETAILS ──
    if not customer.is_registered and customer.name == "PENDING":

        # If they send greeting instead of details — remind them
        if is_greeting(message_body):
            send_whatsapp(
                from_number,
                "దయచేసి మీ పేరు మరియు చిరునామా పంపండి.\n"
                "ఉదాహరణ: పేరు: రాజేష్, చిరునామా: తిరుపతి\n\n"
                "Please send your Name and Address.\n"
                "Example: Name: Rajesh, Address: Tirupati"
            )
            return PlainTextResponse("OK")

        # Message too short to be a name
        if len(message_body.strip()) < 3:
            send_whatsapp(
                from_number,
                "దయచేసి మీ పేరు మరియు చిరునామా పంపండి.\n"
                "ఉదాహరణ: పేరు: రాజేష్, చిరునామా: తిరుపతి\n\n"
                "Please send your Name and Address.\n"
                "Example: Name: Rajesh, Address: Tirupati"
            )
            return PlainTextResponse("OK")

        # Use AI to extract name and address
        details = extract_customer_details(message_body)

        # Validate extracted name is meaningful
        invalid_names = [
            "", "hi", "hello", "hey", "ok", "name",
            "pending", "none", "null", "unknown"
        ]
        extracted_name = details.get("name", "").lower().strip()

        if not extracted_name or extracted_name in invalid_names or len(extracted_name) < 2:
            send_whatsapp(
                from_number,
                "మీ వివరాలు అర్థం కాలేదు. దయచేసి మళ్ళీ పంపండి.\n"
                "ఉదాహరణ: పేరు: రాజేష్, చిరునామా: తిరుపతి\n\n"
                "Could not understand your details. Please try again.\n"
                "Example: Name: Rajesh, Address: Tirupati"
            )
            return PlainTextResponse("OK")

        # Save extracted details
        customer.name = details["name"].strip().title()
        customer.address = details.get("address", "").strip()
        customer.is_registered = True
        db.commit()

        # Send registration guide
        send_registration_guide(from_number, customer.name)
        return PlainTextResponse("OK")

    # ── STEP 3: FULLY REGISTERED — process order ──

    # Handle greetings intelligently
    if is_greeting(message_body):
        send_whatsapp(
            from_number,
            f"నమస్కారం {customer.name} గారు!\n"
            f"మీ ఆర్డర్ పంపండి, మేము బిల్లు తయారు చేస్తాము.\n"
            f"ఉదాహరణ: 2kg బియ్యం, 1L నూనె, 3 సోప్\n\n"
            f"Hello {customer.name}!\n"
            f"Send your order and we will prepare your bill.\n"
            f"Example: 2kg rice, 1L oil, 3 soap"
        )
        return PlainTextResponse("OK")

    # Send immediate acknowledgement
    send_order_received(from_number)

    # Parse the order using AI
    parsed_items = parse_order_text(message_body)

    if not parsed_items:
        send_whatsapp(
            from_number,
            "మీ ఆర్డర్ అర్థం కాలేదు. దయచేసి మళ్ళీ పంపండి.\n"
            "ఉదాహరణ: 2kg బియ్యం, 1L నూనె, 3 సోప్\n\n"
            "Could not understand your order. Please try again.\n"
            "Example: 2kg rice, 1L oil, 3 soap"
        )
        return PlainTextResponse("OK")

    # Calculate bill using customer category rates
    bill = calculate_bill(parsed_items, customer.category, db)

    if not bill["items"]:
        send_whatsapp(
            from_number,
            "మీరు పంపిన వస్తువులు మా జాబితాలో లేవు.\n"
            "దయచేసి సరైన పేర్లతో మళ్ళీ పంపండి.\n\n"
            "Items not found in our price list.\n"
            "Please send again with correct item names."
        )
        return PlainTextResponse("OK")

    # Save order to database
    order = Order(
        customer_id=customer.id,
        items=bill["items"],
        total=bill["total"],
        status="received",
        source="whatsapp"
    )
    db.add(order)
    db.commit()
    db.refresh(order)

    # Send bill with order number
    full_bill_text = format_bill_text(bill, order.id)
    send_bill(from_number, full_bill_text)

    return PlainTextResponse("OK")