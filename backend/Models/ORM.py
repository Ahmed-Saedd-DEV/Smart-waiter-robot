from sqlalchemy import Column, Integer, String, DateTime, Text
from datetime import datetime
from DATABASE.db import Base


class Reviews(Base):
    __tablename__ = "client_review"

    id = Column(Integer, primary_key=True, index=True)

    client_name = Column(String(50), index=True)

    client_email = Column(String(50), index=True)

    client_message = Column(Text, nullable=False)

    time = Column(DateTime, default=datetime.now)