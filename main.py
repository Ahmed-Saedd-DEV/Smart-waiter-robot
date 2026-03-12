from fastapi import FastAPI, Depends
from sqlalchemy.orm import Session
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.Models.order_Register import Order_info, ReviewCreate
from backend.service.order import process_order, save_review
from DATABASE.db import get_db
from DATABASE.db import engine, Base

# Create all tables
Base.metadata.create_all(bind=engine)


app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/order")
async def order(order: Order_info):

    return await process_order(order_name=order.Order, table_number=order.table_number)


@app.post("/reviews")
async def review(review: ReviewCreate, db: Session = Depends(get_db)):
    """Accept a review payload (Pydantic) and persist using the service layer."""
    return await save_review(
        name=review.client_name,
        email=review.client_email,
        message=review.client_message,
        db=db,
    )


# Mount static files after API routes so that POST requests to /order and /reviews
# are handled by FastAPI endpoints rather than being intercepted by StaticFiles
app.mount("/", StaticFiles(directory="static", html=True), name="static")
