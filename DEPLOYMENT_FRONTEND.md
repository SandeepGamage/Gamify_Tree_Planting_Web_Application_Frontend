# Frontend Deployment Documentation

This document outlines the deployment process, configuration, and live access details for the **EverGreen** frontend application.

## 🚀 Deployment Platform
The frontend is deployed using **Vercel**, a platform optimized for Vite and React applications.

## 🛠️ Setup & Configuration Steps

### 1. Project Initialization
- Select the standalone **Frontend Repository** from GitHub in the Vercel Dashboard.
- **Root Directory**: Keep as `./` (Since this is a dedicated repository for the frontend).

### 2. Framework Preset
- **Framework**: `Vite` (Automatically detected).

### 3. Build & Output Settings
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Install Command**: `npm install`

### 4. Environment Variables
To ensure the frontend can communicate with the backend, the following variable must be configured in the **Vercel Project Settings > Environment Variables** section:

| Variable Name | Description | Example/Value |
| :--- | :--- | :--- |
| `VITE_BACKEND_URL` | The base URL of the deployed backend API. | `https://your-backend-api.onrender.com` |

> [!NOTE]
> Ensure that the URL does **not** end with a trailing slash to avoid routing issues.

### 5. Deployment
- Push changes to the `main` or `master` branch to trigger an automatic deployment.
- Alternatively, use the **Deploy** button in the Vercel UI for manual triggers.

## 🔗 Live URLs

- **Primary URL**: [https://ever-greenv01.vercel.app/](https://ever-greenv01.vercel.app/)
- **Status**: Live and Operational

### ✅ Deployment Success
![Deployment Success Screenshot](./deployment-success.png)
*(Replace the image above with a screenshot of your successful Vercel deployment)*

## 📦 Tech Stack Used
- **Core**: React 19 (Vite)
- **Styling**: Tailwind CSS 4.0
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Routing**: React Router 7
