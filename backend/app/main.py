from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database.session import engine
from app.models import User, Customer, Order, Price
from app.database.session import Base
from app.routers import auth, customers, orders, prices, billing, webhook, analytics
# Create all tables automatically
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="KiranaFlow API",
    description="WhatsApp based kirana shop management system",
    version="1.0.0"
)

# Allow React dashboard to talk to this server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register all routers
app.include_router(auth.router)
app.include_router(customers.router)
app.include_router(orders.router)
app.include_router(prices.router)
app.include_router(billing.router)
app.include_router(webhook.router)
app.include_router(analytics.router)


@app.get("/")
def home():
    return {
        "message": "KiranaFlow server is running",
        "status": "ok"
    }


@app.get("/health")
def health():
    return {"status": "healthy"}