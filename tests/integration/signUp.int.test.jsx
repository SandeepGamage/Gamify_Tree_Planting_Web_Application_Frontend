import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import SignUpPage from '../../src/pages/signIn&signUp/signUp.jsx';
import { BrowserRouter } from 'react-router-dom';
import { toast } from 'react-toastify';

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

vi.mock('react-toastify', async () => ({
    toast: { success: vi.fn(), error: vi.fn() },
    ToastContainer: () => null
}));

describe('SignUp Integration Tests (with Mocked API)', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    const renderSignUpPage = () => {
        return render(
            <BrowserRouter>
                <SignUpPage />
            </BrowserRouter>
        );
    };

    it('should register successfully and redirect to verify-email', async () => {
        const user = userEvent.setup();
        const { container } = renderSignUpPage();
        container.querySelector('form').noValidate = true;

        await user.type(screen.getByPlaceholderText('Dineth'), 'John');
        await user.type(screen.getByPlaceholderText('Akash'), 'Doe');
        await user.type(screen.getByPlaceholderText('dineth@example.com'), 'newuser@example.com');
        await user.type(screen.getByPlaceholderText('1234567890'), '0771234567');
        await user.type(screen.getByPlaceholderText('123 Green Valley'), 'No 123, Green Road');
        await user.type(screen.getByPlaceholderText('Strong password'), 'Password123!');
        
        await user.click(screen.getByRole('button', { name: /Sign Up/i }));

        await waitFor(() => {
            expect(toast.success).toHaveBeenCalledWith(expect.stringContaining("Registered successfully"));
            expect(mockedUsedNavigate).toHaveBeenCalledWith('/verify-email', expect.any(Object));
        });
    });

    it('should show error if email is already existing', async () => {
        const user = userEvent.setup();
        const { container } = renderSignUpPage();
        container.querySelector('form').noValidate = true;

        await user.type(screen.getByPlaceholderText('Dineth'), 'John');
        await user.type(screen.getByPlaceholderText('Akash'), 'Doe');
        await user.type(screen.getByPlaceholderText('dineth@example.com'), 'existing@example.com');
        await user.type(screen.getByPlaceholderText('1234567890'), '0771234567');
        await user.type(screen.getByPlaceholderText('123 Green Valley'), 'No 123, Green Road');
        await user.type(screen.getByPlaceholderText('Strong password'), 'Password123!');
        
        await user.click(screen.getByRole('button', { name: /Sign Up/i }));

        await waitFor(() => {
            expect(toast.error).toHaveBeenCalledWith("User already exists with this email.");
        });
    });
});
