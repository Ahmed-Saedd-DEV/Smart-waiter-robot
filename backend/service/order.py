from fastapi import HTTPException
from sqlalchemy.orm import Session
from backend.Models.ORM import Reviews
from backend.core.redis import redis_client


async def process_order(order_name: str, table_number: int):

    key = f"order:{order_name}"

    created = await redis_client.set(key, table_number, ex=3600, nx=True)

    if not created:
        return {"status": "order already processing"}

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
