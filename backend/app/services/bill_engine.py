from sqlalchemy.orm import Session
from app.models.price import Price

def get_rate_for_category(price: Price, category: str) -> int:
    """Returns the correct rate based on customer category."""
    if category == "wholesale":
        return price.wholesale_rate
    elif category == "semiwholesale":
        return price.semiwholesale_rate
    else:
        return price.retail_rate


def calculate_bill(items: list, category: str, db: Session) -> dict:
    """
    Takes parsed items list and customer category.
    Returns full bill with rates and total.
    """
    bill_items = []
    total = 0
    unknown_items = []

    for item in items:
        item_name = item["name"].lower().strip()

        # Search for item in price database
        price = db.query(Price).filter(
            Price.item_name.ilike(f"%{item_name}%")
        ).first()

        if price:
            rate = get_rate_for_category(price, category)
            quantity = float(item["quantity"])
            subtotal = int(rate * quantity)
            total += subtotal

            bill_items.append({
                "name": price.item_name,
                "quantity": quantity,
                "unit": item.get("unit", price.unit),
                "rate": rate,
                "subtotal": subtotal
            })
        else:
            unknown_items.append(item_name)

    return {
        "items": bill_items,
        "total": total,
        "unknown_items": unknown_items,
        "category": category
    }


def format_bill_text(bill: dict, order_id: int = None) -> str:
    """Formats the bill into a readable WhatsApp message."""
    lines = []

    if order_id:
        lines.append(f"Order #{order_id}")
        lines.append("─" * 25)

    for item in bill["items"]:
        lines.append(
            f"{item['name']} x{item['quantity']} {item['unit']}"
            f" @ ₹{item['rate']} = ₹{item['subtotal']}"
        )

    lines.append("─" * 25)
    lines.append(f"Total: ₹{bill['total']}")

    if bill["unknown_items"]:
        lines.append(f"\nItems not found: {', '.join(bill['unknown_items'])}")
        lines.append("Staff will confirm these when you collect.")

    return "\n".join(lines)