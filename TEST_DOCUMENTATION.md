# 🧪 EverGreen Frontend Testing Report & Guide

This document provides a comprehensive overview of the testing infrastructure implemented for the EverGreen MERN application. Our testing strategy ensures application stability, UI responsiveness, and backend-frontend integration reliability.

---

## 🛠️ I. Testing Environment Configuration

The testing environment is built using modern, fast, and reliable tools integrated with the Vite build system.

| Tool | Purpose |
| :--- | :--- |
| **Vitest** | Next-generation testing framework compatible with Vite. |
| **JSDOM** | Simulated browser environment for running tests in Node.js. |
| **React Testing Library** | Provides utilities to test React components as a user would. |
| **MSW (Mock Service Worker)** | API mocking layer that intercepts network requests. |
| **User-Event** | Simulates realistic browser interactions (typing, clicking). |

### Configuration Details:
- **Root Directory**: All testing logic is centralized in the `/tests` folder at the project root.
- **Global Setup (`tests/setup.js`)**:
  - Initializes `jest-dom` matchers.
  - Controls the **MSW Server** lifecycle (starts before tests, resets between tests).
  - Mocks browser APIs like `matchMedia` and `localStorage`.
- **Vite Integration**: `vite.config.js` is updated with a `test` block to handle global variables and environment settings.

---

## 🧩 II. Unit Testing

Unit tests focus on the isolated logic of individual components, such as form validation, state updates, and UI changes.

### 📋 Setup & Logic
- **Mocking**: We use `vi.mock()` for external dependencies like `lucide-react`, `react-router-dom`, and `axios`.
- **Validation**: Form tests leverage a `noValidate` bypass to ensure React-side validation logic is accurately verified in JSDOM.

### 🚀 Execution Commands
- **Run all tests**: `npm test`
- **Run specific unit tests**:
  ```powershell
  npx vitest tests/unit/login.test.jsx
  npx vitest tests/unit/signUp.test.jsx
  npx vitest tests/unit/notificationBell.test.jsx
  npx vitest tests/unit/ProjectManagement.test.jsx
  npx vitest tests/unit/TreeAction.test.jsx
  npx vitest tests/unit/TreeTracking.test.jsx
  ```

---

## 🔗 III. Integration Testing

Integration tests verify how components interact with "real" logic and the Backend API without needing a running database.

### 🔌 Mock Service Worker (MSW) Setup
Instead of mocking the `axios` library directly, we allow the app to make "real" network requests. MSW intercepts these calls in the background using **Handlers** located in `tests/mocks/handlers.js`.

- **SignUp Flow**: Simulates a successful `201` registration and a `400` error for existing users.
- **Login Flow**: Simulates JWT token generation and role-based redirection (Admin vs User).
- **Notifications**: Simulates live fetching of notification counts and real-time updates when marking as read.
- **Project Management**: Simulates loading project data and validating search/filter interactions in the admin project dashboard.

### 🚀 Execution Commands
- **Run Integration Suite**: 
  ```powershell
  npm run test:int
  ```

---

## ⚡ IV. Performance Testing

Performance tests monitor the rendering speed and interaction responsiveness of critical UI modules to prevent regressions.

### 📊 Performance Benchmarks
We use custom wrappers around `performance.now()` to capture execution time in milliseconds.

1. **Mount Time**: Ensures heavy pages (like SignUp) load in under **300ms**.
2. **Interaction Latency**: Measures how fast the UI reacts to state changes (e.g., toggling password visibility in **<30ms**).
3. **Validation Throughput**: Ensures complex regex validation triggers don't block the UI thread.

### 🚀 Execution Commands
- **Run Performance Suite**: 
  ```powershell
  npm run test:perf
  ```

---

## 📂 File Structure Overview

```text
frontend/
└── tests/
    ├── setup.js                # Global test initializer
    ├── unit/                   # Component-level tests
    │   ├── login.test.jsx
    │   ├── ProjectManagement.test.jsx
    │   ├── signUp.test.jsx
    │   ├── notificationBell.test.jsx
    │   ├── TreeAction.test.jsx
    │   ├── TreeTracking.test.jsx
    │   └── EditTreeModal.test.jsx
    ├── integration/            # API-coupled tests
    │   ├── login.int.test.jsx
    │   ├── ProjectManagement.int.test.jsx
    │   ├── signUp.int.test.jsx
    │   ├── notificationBell.int.test.jsx
    │   ├── TreeAction.int.test.jsx
    │   └── TreeTracking.int.test.jsx
    ├── performance/            # Speed & rendering benchmarks
    │   ├── login.perf.test.jsx
    │   ├── ProjectManagement.perf.test.jsx
    │   ├── signUp.perf.test.jsx
    │   ├── notificationBell.perf.test.jsx
    │   ├── TreeAction.perf.test.jsx
    │   └── TreeTracking.perf.test.jsx    
    └── mocks/                  # MSW API definitions
        ├── handlers.js         # Mock API endpoints
        └── server.js           # MSW Node.js server
```

---

> [!TIP]
> **Continuous Integration**: You can add `npm test -- --run` to your CI/CD pipeline to ensure that no code change breaks these 30+ core scenarios.

> [!IMPORTANT]
> **Database Safety**: Integration tests are configured to never touch your real MongoDB instance, ensuring your development data remains clean.

## ✅ Test Results
<img width="1988" height="771" alt="image" src="https://github.com/user-attachments/assets/0fba2af1-7cc7-47e0-ba68-43a1198cebfb" />

