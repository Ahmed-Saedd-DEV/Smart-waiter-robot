from pydantic import BaseModel, EmailStr
from enum import Enum


class dish(str, Enum):
    card_1 = "Atlantic Salmon"
    card_2 = "Black Truffle Tagliatelle"
    card_3 = "Heritage Lamb Rack"
    card_4 = "Valrhona Dark Tart"


class Order_info(BaseModel):
    Order: dish
    table_number: int


class ReviewCreate(BaseModel):
    client_name: str
    client_email: EmailStr
    client_message: str
