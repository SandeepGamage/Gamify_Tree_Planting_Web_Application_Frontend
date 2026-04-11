import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import LoginPage from '../../src/pages/signIn&signUp/login.jsx';
import { BrowserRouter } from 'react-router-dom';
import { toast } from 'react-toastify';

// Notice: WE ARE NOT MOCKING AXIOS HERE. 
// MSW will intercept the actual axios calls in the background.

// Mock useNavigate and Navbar
const mockedUsedNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockedUsedNavigate,
    };
});

vi.mock('../../src/components/Navbar', () => ({
    default: () => <div data-testid="mock-navbar">Mock Navbar</div>
}));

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

describe('Login Integration Tests (with Mocked API)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
    });

    const renderLoginPage = () => {
        return render(
            <BrowserRouter>
                <LoginPage />
            </BrowserRouter>
        );
    };

    it('should login successfully as a regular user using the mock API', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        await user.type(screen.getByPlaceholderText(/Enter your email/i), 'test@example.com');
        await user.type(screen.getByPlaceholderText(/Enter your password/i), 'password123');
        
        await user.click(screen.getByRole('button', { name: /Login/i }));

        // Wait for the mock API response and subsequent UI changes
        await waitFor(() => {
            expect(toast.success).toHaveBeenCalledWith("Login Success");
            expect(localStorage.getItem('token')).toBe('mock-jwt-token');
            expect(JSON.parse(localStorage.getItem('user')).name).toBe('Test User');
            expect(mockedUsedNavigate).toHaveBeenCalledWith('/');
        });
    });

    it('should login successfully as an admin using the mock API', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        await user.type(screen.getByPlaceholderText(/Enter your email/i), 'admin@example.com');
        await user.type(screen.getByPlaceholderText(/Enter your password/i), 'admin123');
        
        await user.click(screen.getByRole('button', { name: /Login/i }));

        await waitFor(() => {
            expect(localStorage.getItem('token')).toBe('mock-admin-token');
            expect(mockedUsedNavigate).toHaveBeenCalledWith('/admin');
        });
    });

    it('should show error when using invalid credentials from the mock API', async () => {
        const user = userEvent.setup();
        renderLoginPage();

        await user.type(screen.getByPlaceholderText(/Enter your email/i), 'wrong@example.com');
        await user.type(screen.getByPlaceholderText(/Enter your password/i), 'wrongpass');
        
        await user.click(screen.getByRole('button', { name: /Login/i }));

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith(expect.stringContaining("Invalid login credentials"));
            expect(localStorage.getItem('token')).toBeNull();
        });
    });
});
