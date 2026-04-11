import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
        },
    };
});

const mockedUsedNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockedUsedNavigate,
    };
});

describe('TreeTracking Integration Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        import.meta.env.VITE_BACKEND_URL = 'http://localhost:5000';

        const mockTrees = [
            {
                _id: '1',
                treeName: 'Integration Oak',
                species: 'Quercus alba',
                plantingDate: new Date().toISOString(),
                status: 'Approved',
                location: { lat: 0, lng: 0, city: 'Int City', country: 'Int Country' }
            }
        ];

        axios.get.mockImplementation((url) => {
            if (url.includes('status=')) {
                return Promise.resolve({ data: { success: true, data: [] } });
            }
            return Promise.resolve({ data: { success: true, data: mockTrees } });
        });
        
        axios.delete.mockResolvedValue({ data: { success: true } });
        axios.put.mockResolvedValue({ data: { success: true } });
    });

    const renderTreeTracking = () => {
        return render(
            <BrowserRouter>
                <TreeTracking hideHeader={false} isDarkMode={false} />
            </BrowserRouter>
        );
    };

    it('should fetch trees and allow deleting one', async () => {
        const user = userEvent.setup();
        renderTreeTracking();

        // Wait to load
        await waitFor(() => {
            expect(screen.getByText('Integration Oak')).toBeInTheDocument();
        });

        // Click delete button
        const deleteBtn = screen.getByTitle('Delete Tree');
        await user.click(deleteBtn);

        // Confirm dialog should appear
        expect(screen.getByText(/Delete Tree Record\?/i)).toBeInTheDocument();
        
        // Click confirm
        const confirmBtn = screen.getByRole('button', { name: /Delete Forever/i });
        await user.click(confirmBtn);

        await waitFor(() => {
            expect(axios.delete).toHaveBeenCalledWith(expect.stringContaining('/api/tree/1'), expect.any(Object));
            expect(toast.success).toHaveBeenCalledWith('Tree deleted');
        });
    });

    it('should open edit modal on clicking edit icon', async () => {
        const user = userEvent.setup();
        renderTreeTracking();

        await waitFor(() => {
            expect(screen.getByText('Integration Oak')).toBeInTheDocument();
        });

        const editBtn = screen.getByTitle('Edit Tree');
        await user.click(editBtn);

        // Modal content
        expect(screen.getByDisplayValue('Integration Oak')).toBeInTheDocument();
    });
});
