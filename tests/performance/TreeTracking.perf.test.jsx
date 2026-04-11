import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TreeTracking from '../../src/pages/tree-management/TreeTracking.jsx';
import { BrowserRouter } from 'react-router-dom';
import axios from 'axios';

const measurePerformance = (name, fn) => {
    const start = performance.now();
    fn();
    const end = performance.now();
    const duration = end - start;
    console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
    return duration;
};

// Mocking dependencies
vi.mock('axios');
vi.mock('react-toastify', () => ({
    toast: {
        success: vi.fn(),
        error: vi.fn(),
        info: vi.fn(),
    },
}));

vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => vi.fn(),
    };
});

describe('TreeTracking Performance Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        import.meta.env.VITE_BACKEND_URL = 'http://localhost:5000';

        const mockTrees = Array.from({ length: 50 }, (_, i) => ({
            _id: `tree-${i}`,
            treeName: `Perf Tree ${i}`,
            species: `Species ${i}`,
            plantingDate: new Date().toISOString(),
            status: i % 2 === 0 ? 'Approved' : 'Pending',
            location: { lat: 0, lng: 0, city: 'City', country: 'Country' }
        }));

        axios.get.mockImplementation((url) => {
            if (url.includes('status=')) {
                return Promise.resolve({ data: { success: true, data: [] } });
            }
            return Promise.resolve({ data: { success: true, data: mockTrees } });
        });
    });

    const renderTreeTracking = () => {
        return render(
            <BrowserRouter>
                <TreeTracking hideHeader={false} isDarkMode={false} />
            </BrowserRouter>
        );
    };

    it('should measure mount time with 50 trees', async () => {
        const duration = measurePerformance('TreeTracking Mount', () => {
            renderTreeTracking();
        });

        await waitFor(() => {
            expect(screen.getByText('Perf Tree 0')).toBeInTheDocument();
        });

        // Generally it should be quite fast in jsdom, just ensuring it completes.
        expect(duration).toBeLessThan(300);
    });

    it('should measure search input interaction time', async () => {
        renderTreeTracking();

        await waitFor(() => {
            expect(screen.getByText('Perf Tree 0')).toBeInTheDocument();
        });

        const searchInput = screen.getByPlaceholderText('Search by name or species...');

        const duration = measurePerformance('TreeTracking Search Type', () => {
            fireEvent.change(searchInput, { target: { value: 'Perf Tree 49' } });
        });

        await waitFor(() => {
            expect(screen.getByText('Perf Tree 49')).toBeInTheDocument();
        });

        expect(duration).toBeLessThan(150);
    });
});
