#  Restaurant Ordering System

A modern restaurant web application built with **FastAPI**, **PostgreSQL**, and **Redis** that allows customers to place orders and submit reviews through a dynamic frontend interface.

---

#  Features

###  Order System

* Customers can place orders directly from the menu.
* Each order is linked to a **table number**.
* Orders are temporarily stored in **Redis** to prevent duplicate processing.

###  Review System

* Customers can submit reviews using a contact form.
* Reviews are stored in **PostgreSQL** using **SQLAlchemy ORM**.

###  Modern Frontend

* Responsive restaurant landing page.
* Dynamic ordering interface using **Vanilla JavaScript**.
* Interactive UI with animations and gallery.

---

#  Project Structure

```
restaurant
│
├── backend
│   ├── core
│   │   └── redis.py
│   │
│   ├── Models
│   │   ├── order_Register.py
│   │   └── ORM.py
│   │
│   └── service
│       └── order.py
│
├── DATABASE
│   └── db.py
│
├── static
│   ├── index.html
│   ├── styles.css
│   ├── scripts.js
│   └── api.js
│
├── main.py
└── README.md
```

---

#  Tech Stack

### Backend

* FastAPI
* SQLAlchemy
* PostgreSQL
* Redis
* Pydantic

### Frontend

* HTML
* CSS
* JavaScript

---

#  Database

The project uses **PostgreSQL** to store customer reviews.

Example table:

```
client_review
```

Fields:

| Field          | Type     |
| -------------- | -------- |
| id             | Integer  |
| client_name    | String   |
| client_email   | String   |
| client_message | Text     |
| time           | DateTime |

---

#  API Endpoints

## Create Order

```
POST /order
```

Example Request:

```json
{
  "Order": "Atlantic Salmon",
  "table_number": 5
}
```

Example Response:

```json
{
  "status": "accepted",
  "table": 5
}
```

---

## Submit Review

```
POST /reviews
```

Example Request:

```json
{
  "client_name": "John",
  "client_email": "john@example.com",
  "client_message": "Amazing food!"
}
```

---

#  Redis Usage

Redis is used to prevent duplicate order processing.

Each order is stored temporarily:

```
order:{dish_name}
```

Expiration:

```
3600 seconds
```

---

#  Running The Project

###  Install Dependencies

```
pip install fastapi uvicorn sqlalchemy psycopg2 redis pydantic email-validator
```

---

###  Run PostgreSQL

Make sure PostgreSQL is running and create the database:

```
restaurant_db
```

---

###  Run Redis

```
redis-server
```

---

###  Start the Server

```
uvicorn main:app --reload
```

---

#  Open the Website

```
http://127.0.0.1:8000
```

---

#  Future Improvements

* Authentication system
* Admin dashboard
* Order management panel
* Docker support
* Deployment to cloud

---

#  Author

Ahmed
Backend Developer (FastAPI)
