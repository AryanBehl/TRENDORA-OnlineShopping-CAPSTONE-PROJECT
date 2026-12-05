# 🛍️ Trendora – MERN Stack E-Commerce & Order Management System

**Trendora** is a full-stack e-commerce web application developed using the MERN stack. It provides customers with an online shopping experience and administrators with tools to manage products and customer orders.

The project demonstrates frontend development, REST API integration, database management, authentication, authorization, and CRUD operations.

---

## ✨ Features

### 👤 Customer Features
- User Registration and Login
- JWT-based Authentication
- Browse Products
- Search and Filter Products
- Sort Products by Price and Name
- Add Products to Cart
- Update Cart Quantities
- Add and Remove Wishlist Items
- Secure User Profile Management
- Save and Manage Delivery Addresses
- Cash on Delivery Checkout
- View Order History
- Cancel Eligible Orders

### 🛠️ Admin Features
- Admin Dashboard
- View Store Statistics
- Add New Products
- Edit Existing Products
- Delete Products
- View Customer Orders
- Manage Order Status
- Monitor Store Activity

### 🔐 Security Features
- Password Hashing using bcrypt
- JWT Authentication
- Protected API Routes
- Role-Based Authorization
- Input Validation

---

## 💻 Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend Development |
| JavaScript | Application Logic |
| CSS3 | Styling and Responsive UI |
| Node.js | Backend Runtime |
| Express.js | REST API Development |
| MongoDB | Database |
| Mongoose | Database Modeling |
| JWT | Authentication |
| bcrypt | Password Hashing |
| Axios | API Communication |
| Lucide React | Icons |
| Git & GitHub | Version Control |

---

## 📁 Project Structure

```text
Trendora/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/Trendora.git
```

### 2. Navigate to the Project

```bash
cd Trendora
```

### 3. Backend Setup

```bash
cd backend
npm install
```

Configure your backend environment variables using your project's existing environment variable names.

Typical configuration includes:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Start the backend:

```bash
npm run dev
```

### 4. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL shown in the terminal, usually:

```text
http://localhost:5173
```

---

## 🔗 API Modules

The application provides REST API modules for:

- Authentication – `/api/auth`
- Products – `/api/products`
- Cart – `/api/cart`
- Wishlist – `/api/wishlist`
- Orders – `/api/orders`
- Admin – `/api/admin`

---

## 🛒 Application Workflow

1. Customer registers or logs in.
2. Customer browses and searches products.
3. Customer adds products to cart or wishlist.
4. Customer proceeds to checkout.
5. Customer enters delivery details and places a COD order.
6. Customer tracks orders through My Orders.
7. Admin manages products and updates order statuses.

---

## 🧪 Testing

The application should be tested for:

- User Registration and Login
- Product CRUD Operations
- Cart and Wishlist Functionality
- Checkout and Order Creation
- Profile and Address Management
- Admin Authorization
- Order Status Management
- Responsive UI

---

## 🚀 Deployment

Planned deployment configuration:

- Frontend: Vercel
- Backend: Render
- Database: MongoDB Atlas

Live application: **Add your deployed URL here**

---

## 📸 Screenshots

Add screenshots of the following application pages:

- Homepage
- Product Listing
- Login / Registration
- Shopping Cart
- Checkout
- My Orders
- User Profile
- Admin Dashboard
- Admin Product Management
- Admin Order Management

---

## 🎓 Project Information

**Project Name:** Trendora

**Project Type:** Full Stack E-Commerce Web Application

**Technology Stack:** MERN

**Academic Context:** Web Development III – Capstone Project

---

## 👨‍💻 Developer

**Developer:** Aryan Behl

**Course:** B.Tech – Computer Science and Engineering (Full Stack Development)

**University:** K.R. Mangalam University

---

## 📄 License

This project is developed for academic and educational purposes.