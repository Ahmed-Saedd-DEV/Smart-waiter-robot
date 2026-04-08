from fastapi import HTTPException
from sqlalchemy.orm import Session
from backend.Models.ORM import Reviews
from backend.core.redis import redis_client


async def process_order(order_name: str, table_number: int):

    data = f"{order_name}:{table_number}"

    await redis_client.lpush("orders_queue", data)

    return {"status": "accepted", "table": table_number}


async def save_review(name: str, email: str, message: str, db: Session):

    existing = db.query(Reviews).filter(Reviews.client_name == name).first()
    if existing:
        raise HTTPException(status_code=400, detail="User already submitted a review")

    review = Reviews(
        client_name=name,
        client_email=email,
        client_message=message,
    )

    db.add(review)
    db.commit()
    db.refresh(review)

    return {"message": "Thanks for review"}
