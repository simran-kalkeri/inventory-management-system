# MERN Stack Inventory Management System

A full-stack web application for managing product inventory with real-time updates.

## 🚀 Features

- **Product Management**: Add, view, and update products
- **Real-time Updates**: UI updates without page reload
- **Stock Tracking**: Visual indicators for stock levels (In Stock, Low Stock, Out of Stock)
- **Validation**: Server-side and client-side validation for data integrity
- **Responsive Design**: Modern, premium UI with dark theme

## 🛠️ Tech Stack

### Frontend
- **ReactJS** - Component-based UI
- **Vite** - Fast build tool
- **CSS3** - Modern styling with gradients and animations

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - ODM for MongoDB

## 📁 Project Structure

```
inventory-management-system/
├── backend/
│   ├── models/
│   │   └── Product.js          # Product schema
│   ├── routes/
│   │   └── products.js         # API routes
│   ├── server.js               # Express server
│   ├── .env                    # Environment variables
│   └── package.json
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── App.jsx         # Main component
    │   │   ├── ProductList.jsx # Product grid
    │   │   ├── ProductCard.jsx # Individual product
    │   │   └── ProductForm.jsx # Add product form
    │   └── main.jsx
    ├── index.html
    └── package.json
```

## 🔧 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (running locally or MongoDB Atlas)

### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables in `.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/inventory_db
```

4. Start the server:
```bash
npm start
```

Server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | Retrieve all products |
| POST | `/api/product/add` | Add a new product |
| PUT | `/api/product/update/:id` | Update product quantity |

## 🎯 Usage

1. **Add Products**: Fill in the form with product details (name, category, price, quantity)
2. **View Inventory**: Products are displayed in a grid with stock status badges
3. **Update Stock**: Use the quantity input and update button on each product card
4. **Stock Indicators**:
   - 🟢 **In Stock**: Quantity ≥ 10
   - 🟡 **Low Stock**: Quantity < 10
   - 🔴 **Out of Stock**: Quantity = 0

## ✅ Validation Rules

- All fields are required
- Price cannot be negative
- Quantity cannot be negative
- Real-time validation on both client and server

## 🎨 Design Features

- Modern dark theme with gradient accents
- Smooth animations and hover effects
- Responsive grid layout
- Premium glassmorphism effects
- Inter font for clean typography

## 📝 License

This project is created for educational purposes (A2 Batch Case Study).
