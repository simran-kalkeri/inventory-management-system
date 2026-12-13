# MERN Inventory Management System

A full-stack inventory app with two roles. **Admins** manage the product catalogue and stock levels. **Users** browse a shop, buy products and see their purchase invoices. Small shops often track stock in spreadsheets, where it is easy to oversell or miss low stock. This app keeps stock in one place, updates it on every purchase and shows clear stock-status badges.

> This is the first version of the project. The extended storefront (cart, orders, categories with variants, analytics and Socket.IO live updates) lives in [e-commerce-website](https://github.com/simran-kalkeri/e-commerce-website).

![Version](https://img.shields.io/badge/version-1.0.0-blue)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_4-339933?logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)

## Table of Contents

- [Features](#features)
- [Demo / Screenshots](#demo--screenshots)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Installation & Setup](#installation--setup)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [Roadmap / Future Improvements](#roadmap--future-improvements)
- [License](#license)
- [Contact / Author](#contact--author)

## Features

- **JWT authentication in HttpOnly cookies**: register, log in, log out, and a `GET /api/auth/me` session check. Passwords are hashed with bcrypt and tokens last 30 days.
- **Role-based access (admin / user)**: checked by the `authenticate`, `authorizeAdmin` and `authorizeUser` middleware on the server, and by protected routes in React that send each role to its own pages.
- **Admin inventory**: add, edit, delete and restock products (name, category, price, quantity). The footer shows a live product count.
- **User shop**: browse products and buy a quantity. Stock is checked and reduced on the server, and each purchase is saved as a `Purchase` record.
- **Invoices**: users see their purchase history with a grand total.
- **Stock-status badges**: **In Stock** (10 or more), **Low Stock** (fewer than 10), **Out of Stock** (0). Regular users see only the status, never the exact quantity.
- **Validation on both client and server**: all fields are required, and price and quantity cannot be negative (also enforced in the Mongoose schema).
- **UI**: dark theme with gradient accents, hover animations and a responsive grid.

## Demo / Screenshots

No live demo or screenshots yet.

<!-- Add screenshots here, e.g. ![Inventory page](docs/screenshots/inventory.png) -->

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 19, React Router 7, Vite 7, plain CSS |
| **Backend** | Node.js, Express 4, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `cors`, `dotenv` |
| **Database** | MongoDB with Mongoose 8 |
| **Tools & DevOps** | ESLint 9, nodemon. No CI or container setup yet |

## Project Structure

```
inventory-management-system/
├── backend/
│   ├── middleware/
│   │   └── auth.js            # authenticate, authorizeAdmin, authorizeUser, generateToken
│   ├── models/
│   │   ├── Product.js         # name, category, price, quantity + stockStatus virtual
│   │   ├── Purchase.js        # user, line items, totalAmount, purchaseDate
│   │   └── User.js            # name, email, hashed password, role (admin | user)
│   ├── routes/
│   │   └── products.js        # product CRUD, purchase and purchase-history routes
│   ├── server.js              # Express app, auth routes, MongoDB connection
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── App.jsx        # router, protected routes, product state (app entry)
    │   │   ├── Navigation.jsx # role-aware navbar
    │   │   ├── ProductCard.jsx / ProductForm.jsx / ProductList.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx  # auth state and login/register/logout calls
    │   ├── pages/
    │   │   ├── InventoryPage.jsx  AddProductPage.jsx   # admin
    │   │   ├── ShopPage.jsx       InvoicePage.jsx      # user
    │   │   └── LoginPage.jsx      RegisterPage.jsx
    │   └── main.jsx           # mounts components/App.jsx
    ├── index.html
    ├── vite.config.js
    └── package.json
```

`frontend/src/App.jsx` and `frontend/README.md` are leftovers from the Vite template and are not used.

## Installation & Setup

### Prerequisites

- Node.js 18 or newer (Vite 7 needs a recent Node.js release)
- MongoDB, running locally or on MongoDB Atlas

### 1. Clone

```bash
git clone https://github.com/simran-kalkeri/inventory-management-system.git
cd inventory-management-system
```

### 2. Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

| Variable | Purpose | Default in code |
|----------|---------|-----------------|
| `PORT` | API port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/inventory_db` |
| `JWT_SECRET` | Secret used to sign JWTs. **Set your own value** | an insecure placeholder |
| `NODE_ENV` | Set to `production` to send cookies only over HTTPS | unset |

```bash
npm run dev     # with nodemon
# or
npm start
```

The API runs at `http://localhost:5000`.

### 3. Frontend

```bash
cd ../frontend
npm install
npm run dev
```

The app runs at `http://localhost:5173`. The API URL (`http://localhost:5000/api`) and the backend's CORS origin (`http://localhost:5173`) are hardcoded, so keep these ports or change them in the source.

## Usage

1. Open `http://localhost:5173` and **register**. Under *Account Type* choose **Admin (Inventory Management)** or a regular user.
2. **As admin**: open **Inventory** to view, edit, restock or delete products, and **Add Product** to create new ones.
3. **As user**: open **Shop** to browse products by stock status and buy a quantity, and **Invoices** to see past purchases and the grand total.

Example with `curl` (cookies are saved in `cookies.txt`):

```bash
# Register an admin and keep the auth cookie
curl -c cookies.txt -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@example.com","password":"secret123","role":"admin"}' \
  http://localhost:5000/api/auth/register

# Add a product as that admin
curl -b cookies.txt -H "Content-Type: application/json" \
  -d '{"name":"USB Cable","category":"Electronics","price":199,"quantity":25}' \
  http://localhost:5000/api/product/add
```

## API Documentation

Base URL: `http://localhost:5000/api`. Protected routes read the JWT from the `token` cookie.

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/auth/register` | Public | Create an account (`role` is `admin` or `user`, default `user`) |
| POST | `/auth/login` | Public | Log in and set the `token` cookie |
| POST | `/auth/logout` | Public | Clear the cookie |
| GET | `/auth/me` | Logged in | Current user |
| GET | `/products` | Public | All products. Logged-in *users* get `stockStatus` instead of `quantity` |
| POST | `/product/add` | Admin | Create a product |
| PUT | `/product/:id` | Admin | Update any of name, category, price, quantity |
| DELETE | `/product/:id` | Admin | Delete a product |
| POST | `/product/purchase` | User | Buy a product and reduce its stock |
| GET | `/purchases` | User | Purchase history and grand total |

**`POST /api/product/add`**

```json
// Request
{ "name": "USB Cable", "category": "Electronics", "price": 199, "quantity": 25 }

// 201 Created
{
  "success": true,
  "message": "Product added successfully",
  "data": { "_id": "…", "name": "USB Cable", "category": "Electronics", "price": 199, "quantity": 25, "stockStatus": "In Stock", "createdAt": "…", "updatedAt": "…" }
}
```

**`POST /api/product/purchase`**

```json
// Request
{ "productId": "665f…", "quantity": 2 }

// 200 OK
{
  "success": true,
  "message": "Successfully purchased 2 x USB Cable",
  "data": { "productName": "USB Cable", "quantityPurchased": 2, "totalPrice": 398, "stockStatus": "In Stock", "purchaseId": "…" }
}

// 400 when stock is short
{ "success": false, "message": "Insufficient stock. Only 1 items available.", "availableStock": 1 }
```

**`GET /api/purchases`**

```json
{ "success": true, "count": 1, "data": [ { "items": [ { "productName": "USB Cable", "price": 199, "quantity": 2, "subtotal": 398 } ], "totalAmount": 398, "purchaseDate": "…" } ], "grandTotal": 398 }
```

All errors use the shape `{ "success": false, "message": "…" }`, with status 400, 401, 403, 404 or 500 as appropriate.

## Testing

There are no automated tests yet. Available checks:

```bash
cd frontend
npm run lint     # ESLint
npm run build    # confirms the frontend compiles
```

To test by hand: register one admin and one user. As admin, add a product with quantity 12, then set it to 5 and check that the badge changes to *Low Stock*. As user, buy more than the available stock (you should get a 400 error), then a valid quantity, and check that it shows on the Invoices page.

## Deployment

There is no deployment config in the repo. General guidance for this stack:

- **Database**: create a MongoDB Atlas cluster and set `MONGODB_URI`.
- **Backend**: deploy `backend/` to any Node.js host (for example Render or Railway) with `npm start`. Set `JWT_SECRET` and `NODE_ENV=production`.
- **Frontend**: run `npm run build` and serve `frontend/dist` from a static host (for example Vercel or Netlify).
- Before deploying, change the hardcoded `http://localhost:5000/api` in the frontend and the CORS `origin` in `backend/server.js` to your real URLs. Cross-site cookies also need HTTPS and suitable `sameSite` settings.

## Contributing

1. Fork the repository and create a branch: `git checkout -b feature/your-feature`.
2. Keep changes focused, and run `npm run lint` in `frontend/` before committing.
3. Write clear commit messages, push your branch, and open a pull request explaining what changed and how you tested it.
4. For larger changes, please open an issue first to discuss the idea.

## Roadmap / Future Improvements

- Move the API base URL into a Vite env variable (`VITE_API_URL`) and the CORS origin into `.env`.
- Stop the public register form from creating admin accounts (today anyone can choose the admin role).
- Add backend tests (Jest + Supertest) for auth, product and purchase routes.
- Remove the unused Vite template files (`frontend/src/App.jsx`, `App.css`, `assets/react.svg`).
- Multi-item cart checkout. This was built in the follow-up project, [e-commerce-website](https://github.com/simran-kalkeri/e-commerce-website).

## License

No license has been chosen for this project yet, so all rights are reserved by the author. Open an issue if you'd like to use it.

The original README described this as a project created for educational purposes (A2 Batch Case Study).

## Contact / Author

**Simran Kalkeri**: GitHub [@simran-kalkeri](https://github.com/simran-kalkeri) · [LinkedIn](https://www.linkedin.com/in/simran-kalkeri/)
