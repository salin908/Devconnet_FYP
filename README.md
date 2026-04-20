# DevConnect — Freelance Developer Hiring Platform

A full-stack web application that connects **Clients** with **Developers** for freelance work. Built as a Final Year Project (FYP).

---

## 🚀 Features

- 🔐 **Secure Authentication** — JWT + Two-Factor OTP via email
- 👤 **Role-Based Access** — Client, Developer, and Admin roles
- ✅ **KYC Verification** — Developers verified before going live
- 🧠 **Skill Assessment** — Developers take skill tests before listing
- 💼 **Job Posting & Hiring** — Clients post jobs, developers apply
- 💬 **Real-Time Messaging** — In-app negotiation chat
- 💳 **Escrow Payments** — Secure payment held until job completion
- ⭐ **Ratings & Reviews** — Post-job feedback system
- 🛡️ **Admin Dashboard** — User moderation and job oversight

---

## 🛠️ Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React, Vite, Tailwind CSS         |
| Backend   | Node.js, Express.js               |
| Database  | MySQL (via Sequelize ORM)         |
| Auth      | JWT, bcrypt, OTP via Nodemailer   |
| Payments  | Khalti Payment Gateway            |

---

## 📁 Project Structure

```
FYP Project/
├── backend/         # Express.js REST API
│   ├── controllers/ # Route handlers
│   ├── models/      # Sequelize models
│   ├── routes/      # API routes
│   ├── middleware/  # Auth, rate limiting, error handling
│   ├── services/    # Email service
│   ├── utils/       # OTP, validation helpers
│   ├── config/      # App constants
│   ├── lib/         # Database connection
│   └── index.js     # Server entry point
│
└── frontend/        # React + Vite SPA
    ├── src/
    │   ├── pages/       # All page components
    │   ├── components/  # Reusable UI components
    │   └── api/         # API call wrappers
    └── index.html
```

---

## ⚙️ Getting Started

### Prerequisites
- Node.js v14+
- MySQL (XAMPP recommended)

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env   # Fill in your credentials
npm start
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### Admin Account
After setting up the database, run:
```bash
cd backend
node createAdmin.js
```

---

## 🔒 Environment Variables

See `backend/.env.example` for required variables:
- Database connection (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`)
- JWT secret (`JWT_SECRET`)
- Email credentials (`EMAIL_USER`, `EMAIL_PASS`)
- Payment gateway (`KHALTI_SECRET_KEY`)

> ⚠️ **Never commit `.env` files** — they are excluded via `.gitignore`

---

## 📄 License

This project is part of a Final Year Project (FYP).
