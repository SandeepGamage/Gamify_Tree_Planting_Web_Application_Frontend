import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TreeAction from '../../src/pages/tree-management/TreeAction.jsx';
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

describe('TreeAction Unit Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        
        // Mock environment variable
        import.meta.env.VITE_BACKEND_URL = 'http://localhost:5000';
        
        // Mock geolocation
        global.navigator.geolocation = {
            getCurrentPosition: vi.fn()
        };
    });

    const renderTreeAction = () => {
        return render(
            <BrowserRouter>
                <TreeAction hideHeader={false} isDarkMode={false} />
            </BrowserRouter>
        );
    };

    it('should render form elements correctly', () => {
        renderTreeAction();
        
        expect(screen.getByText(/Plant a New Tree/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/e.g. My Oak Tree/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/e.g. Quercus Robur/i)).toBeInTheDocument();
        expect(screen.getByPlaceholderText(/e.g. Colombo/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Plant This Tree/i })).toBeInTheDocument();
    });

    it('should show validation errors when submitting empty form', async () => {
        const user = userEvent.setup();
        const { container } = renderTreeAction();
        
        const submitButton = screen.getByRole('button', { name: /Plant This Tree/i });
        await user.click(submitButton);

        expect(await screen.findByText(/Tree photo is required/i)).toBeInTheDocument();
        expect(await screen.findByText(/Tree name is required/i)).toBeInTheDocument();
        expect(await screen.findByText(/Species is required/i)).toBeInTheDocument();
        expect(await screen.findByText(/City is required/i)).toBeInTheDocument();
        expect(await screen.findByText(/Country is required/i)).toBeInTheDocument();
    });

});
