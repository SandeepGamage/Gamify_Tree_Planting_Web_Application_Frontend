# 🌿 EverGreen - Life on Land (SDG 15) Web Application

EverGreen is a gamified tree-planting platform designed to promote biodiversity and environmental restoration. Users can plant trees, track their impact, earn XP, and level up while contributing to a greener planet.

---

## 🚀 I. Setup Instructions

Follow these steps to get the project running locally.

### 1. Prerequisites
- **Node.js** (v18.0 or higher)
- **NPM** or **Yarn**
- **MongoDB** (Local instance or Atlas URI)

### 2. Frontend Installation
```powershell
# Install dependencies
npm install
```

### 3. Environment Configuration
Create a `.env` file in the `frontend` root:
```env
VITE_BACKEND_URL=http://localhost:5000
```
*(Ensure the backend is running on this URL)*

### 4. Running the Application
```powershell
# Start the development server
npm run dev
```
The application will be available at `http://localhost:5173/`

---

## 📡 II. API Endpoint Documentation

The frontend communicates with a RESTful API. All requests/responses use JSON format.

### 🔐 Authentication Requirements
- **Public**: Sign In, Sign Up (No token required)
- **Private**: All other endpoints require a **Bearer Token** in the `Authorization` header.

---

### 👤 User Authentication

#### 1. User Sign Up
- **Endpoint**: `POST /api/user/signup`
- **Description**: Registers a new user account with an optional profile picture.
- **Request Format**: `multipart/form-data`
- **Fields**: `firstName`, `lastName`, `Email`, `phone`, `address`, `password`, `image` (file)
- **Success Response (201)**:
  ```json
  {
    "message": "Registered successfully. OTP sent to email."
  }
  ```

#### 2. User Sign In
- **Endpoint**: `POST /api/user/signin`
- **Request Body**:
  ```json
  {
    "Email": "user@example.com",
    "password": "Password123!"
  }
  ```
- **Success Response (200)**:
  ```json
  {
    "message": "Login Successfull!",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": { "id": "1", "name": "John Doe", "role": "user" }
  }
  ```

---

### 🔔 Notifications System

#### 1. Fetch User Notifications
- **Endpoint**: `GET /api/notification/usernotifications`
- **Auth**: `Bearer <token>`
- **Response (200)**:
  ```json
  {
    "notification": [
      {
        "NID": "101",
        "title": "New Mission",
        "body": "Plant 2 trees in the Central Park.",
        "type": "info",
        "sentDate": "2026-04-11T12:00:00Z",
        "isRead": false
      }
    ]
  }
  ```

#### 2. Get Unread Count
- **Endpoint**: `GET /api/notification/getcount`
- **Auth**: `Bearer <token>`
- **Response (200)**:
  ```json
  { "unreadCount": 5 }
  ```

#### 3. Mark All as Read
- **Endpoint**: `PATCH /api/notification/markasread`
- **Auth**: `Bearer <token>`
- **Response (200)**:
  ```json
  { "message": "Updated" }
  ```

---

## 🧪 III. Testing

For detailed information on how to run **Unit**, **Integration**, and **Performance** tests, please refer to the:
👉 [TEST_DOCUMENTATION.md](./TEST_DOCUMENTATION.md)

---

## 🌐 IV. Deployment

For detailed information on how to deploy this application to **Vercel** and configure environment variables, refer to:
👉 [DEPLOYMENT_FRONTEND.md](./DEPLOYMENT_FRONTEND.md)

---

## 🛠️ Tech Stack
- **Frontend**: React.js, Vite, Tailwind CSS, Framer Motion
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **State Management**: React Hooks (useState, useEffect)
- **Testing**: Vitest, React Testing Library, MSW
