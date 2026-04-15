from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, cast, Date
from datetime import date, timedelta
from app.database.session import get_db
from app.models.order import Order
from app.dependencies import get_current_user

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/summary")
def get_summary(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    today = date.today()

    today_orders = db.query(Order).filter(
        cast(Order.created_at, Date) == today
    ).count()

    today_revenue = db.query(
        func.sum(Order.total)
    ).filter(
        cast(Order.created_at, Date) == today,
        Order.status == "collected"
    ).scalar() or 0

    total_orders = db.query(Order).count()

    pending = db.query(Order).filter(
        Order.status.in_(["received", "packing", "ready"])
    ).count()

    return {
        "today_orders": today_orders,
        "today_revenue": today_revenue,
        "total_orders": total_orders,
        "pending_orders": pending,
    }


@router.get("/revenue")
def get_revenue(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    today = date.today()
    result = []
    for i in range(6, -1, -1):
        day = today - timedelta(days=i)
        revenue = db.query(func.sum(Order.total)).filter(
            cast(Order.created_at, Date) == day,
            Order.status == "collected"
        ).scalar() or 0
        orders_count = db.query(Order).filter(
            cast(Order.created_at, Date) == day
        ).count()
        result.append({
            "date": str(day),
            "day": day.strftime("%a"),
            "revenue": revenue,
            "orders": orders_count,
        })
    return result


@router.get("/top-items")
def get_top_items(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    orders = db.query(Order).filter(
        Order.status == "collected"
    ).all()

    item_counts = {}
    for order in orders:
        if order.items:
            for item in order.items:
                name = item.get("name", "").capitalize()
                qty = float(item.get("quantity", 0))
                item_counts[name] = item_counts.get(name, 0) + qty

    sorted_items = sorted(
        item_counts.items(),
        key=lambda x: x[1],
        reverse=True
    )[:5]

    return [
        {"name": name, "quantity": qty}
        for name, qty in sorted_items
    ]