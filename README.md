# CraveHub - Online Food Ordering System

## Requirements
- Node.js (LTS)
- MySQL Server / MySQL Workbench
- Web browser

## Setup
1. Create a database by running `database.sql` in MySQL Workbench.
2. Open this project folder in VS Code.
3. Run `npm install`.
4. Copy `.env.example` to `.env` and set your MySQL username/password.
5. Run `npm start`.
6. Open http://localhost:3000
7. Open http://localhost:3000/admin.html to view and update orders (demo only).

## Main features
- Responsive food menu with categories and search
- Add to cart, quantity controls and total calculation
- Checkout and order placement
- Customer registration/login API
- Admin order listing and order status API

## API endpoints
- GET `/api/products`
- POST `/api/register`
- POST `/api/login`
- POST `/api/orders`
- GET `/api/admin/orders`
- PATCH `/api/admin/orders/:id`

## Important project notes
This is an academic starter implementation. The admin endpoints are not protected by an admin login, and the login endpoint is a demonstration rather than a complete authenticated session. Before public deployment, add authentication/authorization, input validation, rate limiting, CSRF protections where applicable, HTTPS, payment gateway integration and secure secrets management. Payment is not collected in this version; orders are stored as placed/pending.
