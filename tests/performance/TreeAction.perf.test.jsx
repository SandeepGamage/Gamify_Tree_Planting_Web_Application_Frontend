import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import TreeAction from '../../src/pages/tree-management/TreeAction.jsx';
import { BrowserRouter } from 'react-router-dom';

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
    toast: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return { ...actual, useNavigate: () => vi.fn() };
});

describe('TreeAction Performance Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should measure mount time of the create form', async () => {
        const duration = measurePerformance('TreeAction Mount', () => {
            render(
                <BrowserRouter>
                    <TreeAction hideHeader={false} isDarkMode={false} />
                </BrowserRouter>
            );
        });

        await waitFor(() => {
            expect(screen.getByText(/Plant a New Tree/i)).toBeInTheDocument();
        });

        expect(duration).toBeLessThan(300);
    });
});
