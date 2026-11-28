# D Cart

A full-stack, Amazon-inspired e-commerce web application built with **React**, **Express** and **MongoDB**. Customers can browse 100+ products, search and filter, manage a persistent cart, sign in securely, check out and track their orders.



## Features

- **Storefront:** hero carousel, shop-by-category tiles, Today's Deals, Best Sellers and Recommended sections
- **Search and filters:** keyword search with category dropdown, filter by price and rating, 7 sort options, shareable URLs
- **Product details:** image gallery, specifications, ratings, stock status, quantity selector, Add to Cart and Buy Now
- **Cart:** stock-aware quantity controls, remove items, shipping and tax summary, free-shipping progress, saved across refreshes
- **Authentication:** registration and login with hashed passwords and JWT tokens, protected routes with return-to-page redirects
- **Checkout and orders:** shipping address, payment method, order confirmation and order history
- **Responsive design:** dark-navy header, mobile drawer menu, loading and error states with retry

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, React Router 7, Vite, Context API, custom CSS |
| Backend | Node.js, Express 4, Mongoose 8 |
| Database | MongoDB |
| Security | scrypt password hashing, HMAC-signed JWT (Node `crypto`) |
| Tooling | ESLint, nodemon, dotenv |

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally (or a MongoDB Atlas connection string)

### 1. Backend
```bash
cd "ECOMMERCE BACKEND"
npm install
```
Create `config/config.env` from the example file and set your values:
```
PORT=8000
NODE_ENV=development
DB_URL=mongodb://127.0.0.1:27017/mini-ecommerce
JWT_SECRET=put-a-long-random-secret-here
```
Load the sample products and start the server:
```bash
npm run seed        # add "-- --reset" to clear and reload products
npm run dev         # http://localhost:8000
```

### 2. Frontend
```bash
cd "ECOMMERCE FRONTEND"
npm install
```
Create `.env` from the example file:
```
VITE_API_URL=http://localhost:8000/api/v1
```
```bash
npm run dev         # http://localhost:5173
```

## API Overview

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/products` | No | List products (`keyword, category, minPrice, maxPrice, rating, sort, limit`) |
| GET | `/api/v1/product/:id` | No | Single product |
| GET | `/api/v1/categories` | No | Categories with counts |
| POST | `/api/v1/register` | No | Create account |
| POST | `/api/v1/login` | No | Sign in |
| GET | `/api/v1/me` | Yes | Current user |
| POST | `/api/v1/order` | Yes | Place an order |
| GET | `/api/v1/orders/me` | Yes | Order history |
| GET | `/api/v1/order/:id` | Yes | Single order |

## Project Structure

```
ECOMMERCE FRONTEND/src
  Pages/        Home, Products, Productdetail, Cart, Login, Register, Checkout, Orders ...
  Components/   Header, Search, ProductCard, Rating, Loader, Footer, ProtectedRoute
  context/      Cart and session state
  hooks/        useApi data-fetching hook
ECOMMERCE BACKEND
  models/       Product, User, Order
  controllers/  Business logic
  routes/       API routes
  middleware/   Authentication
```

## Security and Reliability Highlights

- Prices are recalculated on the server, so client-side tampering has no effect
- Stock is reduced with atomic conditional updates to prevent overselling, with rollback if an order fails
- Passwords are salted and hashed; tokens are signed and expire after 7 days
- Search input is sanitised before use in database queries

## Roadmap

- Admin dashboard for products and orders
- Pagination for large catalogs
- Customer reviews
- Online payments (Stripe or Razorpay)
- Automated tests and CI

## Author

DHANVANTH T
