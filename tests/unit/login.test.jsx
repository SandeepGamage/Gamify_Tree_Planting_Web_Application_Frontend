import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import LoginPage from '../../src/pages/signIn&signUp/login.jsx';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';

// Mocking dependencies
vi.mock('axios');
vi.mock('react-toastify', async () => {
    const actual = await vi.importActual('react-toastify');
    return {
        ...actual,
        toast: {
            success: vi.fn(),
            error: vi.fn(),
        },
    };
});

// Mock useNavigate
const mockedUsedNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockedUsedNavigate,
    };
});

// Mock Navbar to simplify the test and avoid nav-related errors
// Using the same path as inside login.jsx to ensure intercept works
vi.mock('../../src/components/Navbar', () => ({
    default: () => <div data-testid="mock-navbar">Mock Navbar</div>
}));

// Mock NotificationBell
vi.mock('../../src/components/notificationBell', () => ({
    default: () => <div data-testid="mock-bell">Bell</div>
}));

describe('LoginPage Unit Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        
        // Mock environment variable
        import.meta.env.VITE_BACKEND_URL = 'http://localhost:5000';
    });

    const renderLoginPage = () => {
        return render(
            <BrowserRouter>
                <LoginPage />
            </BrowserRouter>
        );
    };

    it('should render login form elements correctly', () => {
        renderLoginPage();
        
        expect(screen.getByPlaceholderText(/Enter your email/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/Enter your password/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Login/i })).toBeInTheDocument();
        expect(screen.getByText(/Remember me/i)).toBeInTheDocument();
    });

    it('should show validation errors when fields are empty', async () => {
        const user = userEvent.setup();
        const { container } = renderLoginPage();
        
        // Disable HTML5 validation to test our custom validation logic
        container.querySelector('form').noValidate = true;
        
        const loginButton = screen.getByRole('button', { name: /Login/i });
        await user.click(loginButton);

        expect(await screen.findByText(/Email is required/i)).toBeInTheDocument();
        expect(await screen.findByText(/Password is required/i)).toBeInTheDocument();
    });

    it('should show error for invalid email format', async () => {
        const user = userEvent.setup();
        const { container } = renderLoginPage();
        
        // Disable HTML5 validation to test our custom validation logic
        container.querySelector('form').noValidate = true;
        
        const emailInput = screen.getByPlaceholderText(/Enter your email/i);
        const loginButton = screen.getByRole('button', { name: /Login/i });

        await user.type(emailInput, 'invalid-email');
        await user.click(loginButton);

        expect(await screen.findByText(/Enter a valid email/i)).toBeInTheDocument();
    });

    it('should toggle password visibility when eye icon is clicked', () => {
        renderLoginPage();
        
        const passwordInput = screen.getByPlaceholderText(/Enter your password/i);
        
        // Find the button that contains the eye icon
        const buttons = screen.getAllByRole('button');
        const toggleButton = buttons.find(btn => !btn.textContent.includes('Login'));

        expect(passwordInput.type).toBe('password');
        
        fireEvent.click(toggleButton);
        expect(passwordInput.type).toBe('text');
        
        fireEvent.click(toggleButton);
        expect(passwordInput.type).toBe('password');
    });

    it('should handle successful user login', async () => {
        const user = userEvent.setup();
        const mockUser = { id: '1', role: 'user', name: 'John Doe' };
        const mockToken = 'fake-token';
        
        axios.post.mockResolvedValueOnce({
            data: {
                message: "Login Successfull!",
                token: mockToken,
                user: mockUser
            }
        });

        renderLoginPage();

        await user.type(screen.getByPlaceholderText(/Enter your email/i), 'test@example.com');
        await user.type(screen.getByPlaceholderText(/Enter your password/i), 'password123');
        
        await user.click(screen.getByRole('button', { name: /Login/i }));

        await waitFor(() => {
            expect(localStorage.getItem('token')).toBe(mockToken);
            expect(JSON.parse(localStorage.getItem('user'))).toEqual(mockUser);
            expect(toast.success).toHaveBeenCalledWith("Login Success");
            expect(mockedUsedNavigate).toHaveBeenCalledWith('/');
        });
    });

    it('should handle successful admin login', async () => {
        const mockAdmin = { id: '2', role: 'admin', name: 'Admin User' };
        
        axios.post.mockResolvedValueOnce({
            data: {
                message: "Login Successfull!",
                token: 'admin-token',
                user: mockAdmin
            }
        });

        renderLoginPage();

        fireEvent.change(screen.getByPlaceholderText(/Enter your email/i), { target: { value: 'admin@example.com', name: 'email' } });
        fireEvent.change(screen.getByPlaceholderText(/Enter your password/i), { target: { value: 'admin123', name: 'password' } });
        
        fireEvent.click(screen.getByRole('button', { name: /Login/i }));

        await waitFor(() => {
            expect(mockedUsedNavigate).toHaveBeenCalledWith('/admin');
        });
    });

    it('should show error toast on failed login', async () => {
        const errorMessage = "Invalid login credentials";
        axios.post.mockRejectedValueOnce({
            response: {
                data: { message: errorMessage }
            }
        });

        renderLoginPage();

        fireEvent.change(screen.getByPlaceholderText(/Enter your email/i), { target: { value: 'wrong@example.com', name: 'email' } });
        fireEvent.change(screen.getByPlaceholderText(/Enter your password/i), { target: { value: 'wrongpass', name: 'password' } });
        
        fireEvent.click(screen.getByRole('button', { name: /Login/i }));

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith(errorMessage);
        });
    });
});
