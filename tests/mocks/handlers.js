import { http, HttpResponse } from 'msw';

// Define the mock backend URL to match your .env or vite config
const BACKEND_URL = 'http://localhost:5000';

export const handlers = [
  // Mock Login Request
  http.post(`${BACKEND_URL}/api/user/signin`, async ({ request }) => {
    const { Email, password } = await request.json();

    if (Email === 'test@example.com' && password === 'password123') {
      return HttpResponse.json({
        message: "Login Successfull!",
        token: 'mock-jwt-token',
        user: { id: '1', name: 'Test User', role: 'user' }
      }, { status: 200 });
    }

    if (Email === 'admin@example.com' && password === 'admin123') {
      return HttpResponse.json({
        message: "Login Successfull!",
        token: 'mock-admin-token',
        user: { id: '2', name: 'Admin User', role: 'admin' }
      }, { status: 200 });
    }

    return HttpResponse.json({
      message: "Invalid login credentials. Please check your email and password."
    }, { status: 401 });
  }),

  // Mock Signup Request
  http.post(`${BACKEND_URL}/api/user/signup`, async ({ request }) => {
    const formData = await request.formData();
    const Email = formData.get('Email');

    if (Email === 'existing@example.com') {
      return HttpResponse.json({
        message: "User with this Email already exists."
      }, { status: 409 });
    }

    return HttpResponse.json({
      message: "Registered successfully. OTP sent to email."
    }, { status: 201 });
  }),

  // Mock Notification Fetch
  http.get(`${BACKEND_URL}/api/notification/usernotifications`, () => {
    return HttpResponse.json({
      notification: [
        { NID: '1', title: 'New Mission', body: 'Plant 5 trees in the park', type: 'info', sentDate: new Date().toISOString(), isRead: false },
        { NID: '2', title: 'Level Up!', body: 'You reached level 5', type: 'success', sentDate: new Date().toISOString(), isRead: true }
      ]
    }, { status: 200 });
  }),

  // Mock Notification Count
  http.get(`${BACKEND_URL}/api/notification/getcount`, () => {
    return HttpResponse.json({ unreadCount: 1 }, { status: 200 });
  }),

  // Mock Mark as Read
  http.patch(`${BACKEND_URL}/api/notification/markasread`, () => {
    return HttpResponse.json({ message: "Updated" }, { status: 200 });
  }),

  // Add more handlers here for other integration tests (e.g., signup, tree management)
];
