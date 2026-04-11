import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import SignUpPage from '../../src/pages/signIn&signUp/signUp.jsx';
import { BrowserRouter } from 'react-router-dom';

// Mock dependencies
vi.mock('../../src/components/Navbar', () => ({
    default: () => <div data-testid="mock-navbar">Mock Navbar</div>
}));

vi.mock('axios');
vi.mock('react-toastify', async () => ({
    toast: { success: vi.fn(), error: vi.fn() },
    ToastContainer: () => null
}));

describe('SignUpPage Unit Tests', () => {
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

    it('should render all signup fields', () => {
        renderSignUpPage();
        expect(screen.getByPlaceholderText('Dineth')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Akash')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('dineth@example.com')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('1234567890')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('123 Green Valley')).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Strong password')).toBeInTheDocument();
    });

    it('should show validation errors for invalid input', async () => {
        const user = userEvent.setup();
        const { container } = renderSignUpPage();
        
        // Disable HTML5 validation
        container.querySelector('form').noValidate = true;

        const signUpButton = screen.getByRole('button', { name: /Sign Up/i });
        await user.click(signUpButton);

        expect(await screen.findByText(/A valid Email address is required/i)).toBeInTheDocument();
        expect(await screen.findByText(/First name must be at least 2 characters/i)).toBeInTheDocument();
        expect(await screen.findByText(/Password must be at least 8 characters long/i)).toBeInTheDocument();
    });

    it('should validate password strength correctly', async () => {
        const user = userEvent.setup();
        const { container } = renderSignUpPage();
        container.querySelector('form').noValidate = true;

        const passwordInput = screen.getByPlaceholderText('Strong password');
        await user.type(passwordInput, 'weak');
        
        await user.click(screen.getByRole('button', { name: /Sign Up/i }));

        expect(await screen.findByText(/Password must be at least 8 characters long/i)).toBeInTheDocument();
    });

    it('should toggle password visibility', async () => {
        const user = userEvent.setup();
        renderSignUpPage();
        
        const passwordInput = screen.getByPlaceholderText('Strong password');
        // Find the button that contains the eye/eye-off icon specifically
        const toggleButton = screen.getAllByRole('button').find(btn => 
            btn.querySelector('.lucide-eye') || btn.querySelector('.lucide-eye-off')
        );

        expect(passwordInput.type).toBe('password');
        await user.click(toggleButton);
        expect(passwordInput.type).toBe('text');
    });
});
