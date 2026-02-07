🛒 E-Commerce Backend API (Mini Project)

Overview
This is a simple e-commerce backend API built with Node.js, Express, and MongoDB Atlas. It provides product management, cart operations, and order processing using RESTful endpoints. The project follows an MVC structure and includes basic validation and centralized error handling.

Learning Objectives
- Apply REST API design and CRUD operations
- Connect Express to MongoDB Atlas with Mongoose
- Validate input and handle errors properly
- Organize code using a clean MVC structure
- Test and document endpoints using Postman

Tech Stack
- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Postman
- dotenv
- nodemon

Project Structure (MVC)
e-commerce-backend/
├── src/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── productController.js
│   │   ├── cartController.js
│   │   └── orderController.js
│   ├── middleware/
│   │   └── errorHandler.js
│   ├── models/
│   │   ├── Product.js
│   │   ├── Cart.js
│   │   └── Order.js
│   ├── routes/
│   │   ├── productRoutes.js
│   │   ├── cartRoutes.js
│   │   └── orderRoutes.js
│   └── app.js
├── server.js
├── .env
├── package.json
└── README.md

Setup
1) Install dependencies
npm install

2) Configure environment variables
Create a .env file in the project root:
PORT=5000
MONGODB_URL=your_mongodb_atlas_connection_string

Run the Application
Development:
npm run dev

Production:
npm start

The server runs at:
http://localhost:5000

API Endpoints
Products
GET    /products                 List all products (supports filters)
GET    /products/:id             Get a product by ID
POST   /products                 Create a product
PUT    /products/:id             Update a product
DELETE /products/:id             Delete a product

Filters example:
/products?category=electronics&minPrice=100&maxPrice=2000

Cart
GET    /cart                      View current cart
POST   /cart                      Add item to cart
PUT    /cart                      Update cart item
DELETE /cart/:productId           Remove item from cart

Orders
POST   /orders                    Create an order from the cart
GET    /orders                    List all orders
GET    /orders/:id                Get order details

Validation Rules
- Product name is required
- Price must be positive
- Stock must be non-negative
- Cart actions validate product existence and stock

Error Handling
- Centralized error handler
- Handles validation errors and invalid MongoDB IDs
- Returns proper HTTP status codes (400, 404, 201, 500)

Postman Collection
Use the included Postman collection for testing:
postman_collection.json

Notes
- Authentication is intentionally out of scope
- MongoDB Atlas is required (no in-memory storage)