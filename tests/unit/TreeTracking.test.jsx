import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TreeTracking from '../../src/pages/tree-management/TreeTracking.jsx';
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
            info: vi.fn(),
        },
    };
});

// Mock hooks and libs
const mockedUsedNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockedUsedNavigate,
    };
});

describe('TreeTracking Unit Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        import.meta.env.VITE_BACKEND_URL = 'http://localhost:5000';
    });

    const renderTreeTracking = () => {
        return render(
            <BrowserRouter>
                <TreeTracking hideHeader={false} isDarkMode={false} />
            </BrowserRouter>
        );
    };

    it('should render loading state initially or no trees text', async () => {
        axios.get.mockResolvedValue({ data: { success: true, data: [] } });
        
        renderTreeTracking();
        
        expect(screen.getByText(/My Trees & Tracking/i)).toBeInTheDocument();
        
        // Either "Loading your forest..." or "No trees planted yet" will show
        await waitFor(() => {
            expect(screen.getByText(/No trees planted yet/i)).toBeInTheDocument();
        });
    });

    it('should fetch and display trees', async () => {
        const mockTrees = [
            {
                _id: '1',
                treeName: 'Test Oak',
                species: 'Quercus test',
                plantingDate: new Date().toISOString(),
                status: 'Approved',
                location: { lat: 0, lng: 0, city: 'Test City', country: 'Test Country' }
            }
        ];

        axios.get.mockImplementation((url) => {
            if (url.includes('status=')) {
                return Promise.resolve({ data: { success: true, data: [] } });
            }
            return Promise.resolve({ data: { success: true, data: mockTrees } });
        });

        renderTreeTracking();

        await waitFor(() => {
            expect(screen.getByText('Test Oak')).toBeInTheDocument();
            expect(screen.getByText('Quercus test')).toBeInTheDocument();
        });
    });
});
