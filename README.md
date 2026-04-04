# Green Cart - Point of Sale System

A full-stack MERN POS system with JWT authentication, role-based access
control, and a complete admin panel.

---

## Default Login Credentials

| Role    | Email            | Password   |
|---------|------------------|------------|
| Admin   | admin1@gmail.com | admin12345 |

> Manager, Cashier, Admin and Customer accounts are created through the
> Admin panel or the Sign Up page(customer accounts).

---

## Tech Stack

- **Frontend:** React, Tailwind CSS v3, React Router DOM, Axios, Lucide React
- **Backend:** Node.js, Express.js, MongoDB, Mongoose, JWT, bcryptjs

---

## Project Setup Guide

### Prerequisites

- Node.js v18 or higher
- MongoDB Atlas account or local MongoDB installed
- npm

---

### 1. Open the Project Root
```bash
cd point-of-sale
```

---

### 2. Backend Setup
```bash
cd backend
```

Install dependencies:
```bash
npm install bcryptjs jsonwebtoken express cors dotenv mongoose nodemon
```

Create your `.env` file inside the `backend` folder:

PORT=5000
MONGO_URI=your_mongodb_connection_string_here
JWT_SECRET=greencart_pos_secret_key_2025

> Replace `your_mongodb_connection_string_here` with your actual
> MongoDB connection string from MongoDB Atlas or local MongoDB.
> The JWT_SECRET can be any strong private string of your choice.

Start the backend server:
```bash
npm run dev
```

Backend runs on: `http://localhost:5000`

You should see this in the terminal when running successfully:

Server running on port 5000
MongoDB Connected
Default admin seeded.

---

### 3. Frontend Setup

Open a new terminal window and navigate to the frontend folder:
```bash
cd point-of-sale/frontend
```

Install core dependencies:
```bash
npm install react-router-dom axios lucide-react
```

Install Tailwind CSS v3 (must use v3, not v4, for Create React App):
```bash
npm install -D tailwindcss@3 postcss@8 autoprefixer@10
```

Initialize Tailwind config files:
```bash
npx tailwindcss init -p
```

This creates `tailwind.config.js` and `postcss.config.js` in the
frontend folder.



### 4. Start the Frontend
```bash
npm start
```

Frontend runs on: `http://localhost:3000`

---

## Running the Full Project

You need two terminal windows open at the same time:

**Terminal 1 — Backend:**
```bash
cd point-of-sale/backend
npm run dev
```

**Terminal 2 — Frontend:**
```bash
cd point-of-sale/frontend
npm start
```

Then open your browser and go to `http://localhost:3000`

---

## Roles and Access Control

| Role     | Login Via       | Redirected To           |
|----------|-----------------|-------------------------|
| Customer | Sign Up or Admin| /home                   |
| Admin    | Sign In page    | /admin/dashboard        |
| Manager  | Sign In page    | /manager/dashboard      |
| Cashier  | Sign In page    | /cashier/dashboard      |

---

## Features

- JWT authentication with bcrypt password hashing
- Role-based access control for 4 roles
- Customer self-registration via Sign Up
- Admin panel with full user management
- Customer, Admin, Manager, Cashier management with CRUD
- Store settings with discount coupons and tax rates
- Manager dashboard with inventory and sales 
- Cashier dashboard with product scan and receipt

---

## Notes

- The default admin account is automatically created the first time
  the backend server starts via the seed function in
  `backend/utils/seedAdmin.js`
- All passwords are hashed using bcryptjs before storing in MongoDB
- JWT tokens expire after 7 days
- Phone numbers must be unique 10-digit numbers across all customers
- Email addresses must be unique across all users in the system

existing user logins

manager
avi@gmail.com
avi123

customer
sandu1@gmail.com
sandu123

admin
shan@gmail.com
shan123

default admin
admin1@gmail.com
admin12345

cashier
tharu@gmail.com
tharu123