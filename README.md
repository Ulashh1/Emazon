# 🛒 Emozon – Modern E-Commerce Platform

<div align="center">

![React](https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![MUI](https://img.shields.io/badge/MUI-5.16-007FFF?style=for-the-badge&logo=mui&logoColor=white)
![Python](https://img.shields.io/badge/Python-3.x-3776AB?style=for-the-badge&logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-2.3-000000?style=for-the-badge&logo=flask&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-11.4-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)

**Full-stack, production-ready e-commerce web application with multi-language support and real-time currency conversion.**

[Features](#-features) · [Tech Stack](#-tech-stack) · [Getting Started](#-getting-started) · [Project Structure](#-project-structure) · [API Endpoints](#-api-endpoints) · [License](#-license)

</div>

---

## ✨ Features

### 🛍️ Shopping Experience
- **Product Catalog** – Browse products with advanced filtering, sorting, and category-based navigation
- **Product Details** – Detailed product pages with image galleries, descriptions, and related products
- **Shopping Cart** – Full-featured cart with quantity management and order summary
- **Order Management** – Complete checkout flow and order history tracking

### 👤 User Management
- **Authentication** – Secure user registration & login with Firebase Auth
- **User Profiles** – Manage personal information, address book, and preferences
- **Seller Application** – Apply to become a seller on the platform

### 🔐 Admin Panel
- **Product Management** – CRUD operations for managing the product catalog
- **Seller Application Review** – Review and approve/reject seller applications

### 🌍 Internationalization & Currency
- **Multi-Language Support** – Full Turkish 🇹🇷 and English 🇬🇧 localization with `i18next`
- **Real-Time Currency Conversion** – Live exchange rates with automatic refresh (TRY, USD, EUR, etc.)

### 🎨 Modern UI/UX
- **Material Design** – Premium look & feel with Material-UI components
- **Smooth Animations** – Powered by Framer Motion for seamless transitions
- **Responsive Design** – Fully optimized for desktop, tablet, and mobile
- **Image Carousels** – Beautiful product showcases with React Slick

---

## 🧰 Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 18** | UI library with functional components & hooks |
| **TypeScript** | Type-safe JavaScript development |
| **Vite** | Lightning-fast build tool & dev server |
| **Material-UI (MUI)** | Component library with theming support |
| **React Router v6** | Client-side routing & navigation |
| **Framer Motion** | Declarative animations & transitions |
| **i18next** | Internationalization framework |
| **Axios** | HTTP client for API communication |

### Backend
| Technology | Purpose |
|---|---|
| **Python / Flask** | Lightweight & extensible REST API server |
| **Firebase Admin SDK** | Server-side authentication & Firestore access |
| **Flask-CORS** | Cross-origin resource sharing support |

### Infrastructure
| Technology | Purpose |
|---|---|
| **Firebase Auth** | User authentication & session management |
| **Cloud Firestore** | NoSQL database for products, orders & users |
| **Firebase Storage** | File/image storage for product images |
| **Firebase Hosting** | Static site deployment |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.x
- **Python** ≥ 3.9
- **npm** or **yarn**
- A **Firebase** project with Auth, Firestore, and Storage enabled

### 1. Clone the Repository

```bash
git clone https://github.com/Ulashh1/Emazon.git
cd Emazon
```

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env.development` file in the `frontend/` directory:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Backend API
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at `http://localhost:5174`.

### 3. Backend Setup

```bash
cd backend
python -m venv venv

# Windows
venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

Create a `.env` file in the `backend/` directory:

```env
FLASK_APP=app.py
FLASK_ENV=development
FLASK_DEBUG=True
JWT_SECRET_KEY=your-secret-key
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_CREDENTIALS_PATH=./firebase-credentials.json
PORT=5000
```

> ⚠️ **Important:** Place your Firebase Admin SDK credentials JSON file as `firebase-credentials.json` in the `backend/` directory. You can download it from **Firebase Console → Project Settings → Service Accounts → Generate New Private Key**.

Start the backend server:

```bash
python app.py
```

The API will be running at `http://localhost:5000`.

---

## 📁 Project Structure

```
Emozon/
├── frontend/                    # React + TypeScript + Vite
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── layout/          #   Navbar, Footer
│   │   │   ├── common/          #   Shared components
│   │   │   ├── features/        #   Feature-specific components
│   │   │   └── routing/         #   Protected routes
│   │   ├── pages/               # Page components
│   │   │   ├── home/            #   Homepage (Hero, Featured, Features)
│   │   │   ├── products/        #   Product listing
│   │   │   ├── cart/            #   Shopping cart
│   │   │   ├── admin/           #   Admin panel
│   │   │   └── ...              #   Login, Register, Profile, Orders
│   │   ├── contexts/            # React Context providers
│   │   │   ├── AuthContext      #   Authentication state
│   │   │   ├── CartContext       #   Shopping cart state
│   │   │   └── CurrencyContext  #   Currency & exchange rates
│   │   ├── services/            # API service layer
│   │   │   ├── authService      #   Auth API calls
│   │   │   ├── productService   #   Product API calls
│   │   │   ├── cartService      #   Cart operations
│   │   │   └── currencyService  #   Exchange rate fetching
│   │   ├── locales/             # i18n translations (TR / EN)
│   │   ├── styles/              # Global styles & MUI theme
│   │   ├── types/               # TypeScript type definitions
│   │   └── hooks/               # Custom React hooks
│   └── ...
├── backend/                     # Python / Flask API
│   ├── app.py                   # Application entry point
│   ├── app/
│   │   ├── routes/              # API route blueprints
│   │   ├── services/            # Business logic layer
│   │   ├── models/              # Data models
│   │   ├── middleware/          # Auth middleware (Firebase token verification)
│   │   └── utils/               # Utility functions
│   └── requirements.txt         # Python dependencies
├── firebase.json                # Firebase configuration
├── firestore.rules              # Firestore security rules
├── storage.rules                # Firebase Storage security rules
└── start.bat                    # Quick-start script (Windows)
```

---

## 🔌 API Endpoints

### Authentication (`/api/auth`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Log in and receive a token |
| `GET`  | `/api/auth/profile` | Get current user profile |

### Products (`/api`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/products` | List all products |
| `GET` | `/api/products/:id` | Get product details |
| `POST` | `/api/products` | Create a new product (Admin) |
| `PUT` | `/api/products/:id` | Update a product (Admin) |
| `DELETE` | `/api/products/:id` | Delete a product (Admin) |

### Orders (`/api`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/orders` | List user orders |
| `POST` | `/api/orders` | Create a new order |
| `PUT` | `/api/orders/:id` | Update order status (Admin) |

---

## 🛡️ Security

- Firebase Authentication for secure user sessions
- Server-side token verification via Firebase Admin SDK
- Firestore Security Rules for database-level access control
- Storage Rules for protected file uploads
- CORS configured for trusted origins only
- Environment variables for all sensitive credentials

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<div align="center">

**Built with ❤️ by [Ulashh1](https://github.com/Ulashh1)**

</div>
