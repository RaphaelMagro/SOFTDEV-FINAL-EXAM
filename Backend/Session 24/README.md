# Inventory API

A simple backend inventory system built with Node.js, Express, and MongoDB. It is ready to test in Postman.

## Setup

1. Install dependencies:

```bash
npm install express mongoose dotenv cors
```

2. Create a `.env` file from `.env.example` and paste the same MongoDB connection string you use in MongoDB Compass:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/inventory_db
```

MongoDB Compass is the database client, so the API still connects directly to the MongoDB server or Atlas cluster that Compass is showing.

3. Start the server:

```bash
npm start
```

## Endpoints

- `GET /health` - health check
- `GET /api/inventory` - list all items
- `GET /api/inventory/:id` - get one item
- `POST /api/inventory` - create an item
- `PUT /api/inventory/:id` - update an item
- `DELETE /api/inventory/:id` - delete an item

## Sample POST body for Postman

```json
{
  "name": "Wireless Mouse",
  "sku": "MOUSE-001",
  "description": "2.4GHz wireless mouse",
  "category": "Electronics",
  "quantity": 25,
  "price": 14.99,
  "supplier": "Tech Supply Co"
}
```
