# Gild + Grove E-Commerce Platform

## Overview

Gild + Grove is a full-featured e-commerce platform developed for a beauty and personal care brand specializing in perfumes, body mists, body scrubs, and soaps. The platform provides a seamless shopping experience for customers while equipping business owners with powerful tools to manage products, orders, discounts, and business performance.

The system is built using **React.js** for the frontend, **CSS** for styling, **Node.js** with **Express.js** for backend services, and **MySQL** for data storage. Additionally, **Socket.IO** is integrated to support real-time functionality such as notifications and order updates.

---

## 🚀 Tech Stack

### Frontend
- React.js
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js

### Database
- MySQL

### Real-Time Communication
- Socket.IO

---

## 👥 User Roles

The platform supports two user roles: **Client** and **Business Owner (Administrator)**.

### 🛍️ Client

Clients can:

- Browse and search products without logging in
- View product details, ratings, and customer reviews
- Register and log in to their accounts
- Add products to their shopping cart
- Place orders after logging in
- Track order status and view order history
- Redeem available and applicable discount vouchers
- Request refunds for eligible orders
- Manage their profile information
- Submit product reviews and ratings for purchased products

#### Restrictions

- Guests can browse products and view reviews but cannot place orders.
- Users must be logged in to purchase products.
- Reviews can only be submitted by users who have purchased the product and are logged in.

---

### 🏪 Business Owner (Administrator)

Business owners have full administrative control over the platform.

#### Product Management
- Add products
- Edit product information
- Delete products
- Manage product inventory and pricing

#### Category Management
- Add categories
- Edit categories
- Delete categories

#### Discount Management
- Create discount vouchers
- Update discount vouchers
- Delete discount vouchers
- Configure discount eligibility and validity periods

#### Order Management
- View all customer orders
- Update order statuses:
  - Pending
  - Shipped
  - Cancelled
  - Completed
- Manage refund requests

#### Customer & Review Management
- View customer accounts
- Monitor customer reviews and ratings
- Reply to the customer reviews

#### Dashboard & Analytics
- View sales statistics and reports
- Monitor total revenue
- Track order performance
- Analyze customer purchasing behavior
- Identify best-selling products
- Access business insights through an analytics dashboard

---

## ✨ Features

### Customer Features

- User registration and authentication
- Product browsing and searching
- Shopping cart management
- Secure checkout process
- Order tracking and history
- Voucher and discount redemption
- Product reviews and ratings
- Refund request submission
- Real-time notifications

### Admin Features

- Dashboard analytics and statistics
- Product management (Create, Read, Update, Delete)
- Category management
- Discount voucher management
- Order management and status updates
- Customer account monitoring
- Review monitoring
- Sales and revenue tracking
- Business analytics and reporting

---

## 📂 Project Structure

```text
gild-grove/
│
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── models/
│   ├── config/
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
└── README.md
```

---

## ⚙️ Prerequisites

Before running the project, ensure that the following are installed:

- Node.js
- npm or Yarn
- MySQL

---

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd gild-grove
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the backend directory and configure the database connection:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=gild_grove
PORT=3001
```

### 5. Set Up the Database

Create the MySQL database and import the required schema.

### 6. Start the Backend Server

```bash
cd backend
npm start
```

### 7. Start the Frontend Application

```bash
cd frontend
npm start
```

---

## ▶️ Available Scripts

### Backend

```bash
npm start
```

Runs the Node.js and Express.js backend server.

### Frontend

```bash
npm start
```

Runs the React development server.

```bash
npm run build
```

Builds the application for production deployment.

---

## 📊 System Highlights

- Role-based access control for Clients and Business Owners
- Secure authentication and authorization
- Dynamic product and category management
- Discount voucher system
- Order lifecycle management
- Customer review and rating system
- Refund request processing
- Sales and business analytics dashboard
- Real-time updates using Socket.IO
- Responsive user interface built with React.js and CSS

---

## 🎯 Future Enhancements

- Online payment gateway integration
- Wishlist functionality
- Personalized product recommendations
- Mobile application support
- Advanced reporting and analytics

---

## 📄 License

This project was developed for educational and academic purposes.
