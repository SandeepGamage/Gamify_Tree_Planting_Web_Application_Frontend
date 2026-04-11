import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import LoginPage from '../../src/pages/signIn&signUp/login.jsx';
import { BrowserRouter } from 'react-router-dom';

// Simple performance measuring wrapper
const measurePerformance = (name, fn) => {
    const start = performance.now();
    fn();
    const end = performance.now();
    const duration = end - start;
    console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
    return duration;
};

// Mock dependencies to focus purely on UI rendering performance
vi.mock('../../src/components/Navbar', () => ({
    default: () => <div data-testid="mock-navbar">Mock Navbar</div>
}));

vi.mock('../../src/components/notificationBell', () => ({
    default: () => <div data-testid="mock-bell">Bell</div>
}));

vi.mock('axios');
vi.mock('react-toastify');

describe('LoginPage Performance Tests', () => {
    it('should measure initial mount time', () => {
        const duration = measurePerformance('LoginPage Initial Mount', () => {
            render(
                <BrowserRouter>
                    <LoginPage />
                </BrowserRouter>
            );
        });

        // Arbitrary threshold for a simple login page (adjust based on environment)
        expect(duration).toBeLessThan(200); 
    });

    it('should measure password toggle interaction time', async () => {
        const { rerender } = render(
            <BrowserRouter>
                <LoginPage />
            </BrowserRouter>
        );

        const buttons = screen.getAllByRole('button');
        const toggleButton = buttons.find(btn => !btn.textContent.includes('Login'));

        const duration = measurePerformance('Password Visibility Toggle', () => {
            fireEvent.click(toggleButton);
        });

        expect(duration).toBeLessThan(50); // Toggling should be very fast (<50ms)
    });

    it('should measure validation logic execution time under load', () => {
        render(
            <BrowserRouter>
                <LoginPage />
            </BrowserRouter>
        );

        const emailInput = screen.getByPlaceholderText(/Enter your email/i);
        const loginButton = screen.getByRole('button', { name: /Login/i });

        // Simulate typing (triggering state updates)
        fireEvent.change(emailInput, { target: { value: 'test@example.com', name: 'email' } });

        const duration = measurePerformance('Validation Trigger (Submit)', () => {
            fireEvent.click(loginButton);
        });

        expect(duration).toBeLessThan(100);
    });
});
