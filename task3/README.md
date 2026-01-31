# Task 3 - Bookstore API

## Setup

```bash
npm install
npm start
```

Server runs on `http://localhost:3000`.

## Endpoints

- `GET /api/books` - list all books
- `GET /api/books/:id` - get a book by id
- `POST /api/books` - create a book
- `PUT /api/books/:id` - update a book
- `DELETE /api/books/:id` - delete a book

## Sample Payload

```json
{
  "title": "Clean Code",
  "author": "Robert C. Martin",
  "isbn": "978-0132350884",
  "price": 29.99,
  "inStock": true,
  "quantity": 12
}
```
