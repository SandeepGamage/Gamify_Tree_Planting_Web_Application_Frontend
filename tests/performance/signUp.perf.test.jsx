import { render } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import SignUpPage from '../../src/pages/signIn&signUp/signUp.jsx';
import { BrowserRouter } from 'react-router-dom';

const measurePerformance = (name, fn) => {
    const start = performance.now();
    fn();
    const end = performance.now();
    const duration = end - start;
    console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
    return duration;
};

vi.mock('../../src/components/Navbar', () => ({ default: () => null }));
vi.mock('axios');
vi.mock('react-toastify');

describe('SignUpPage Performance Tests', () => {
    it('should measure initial render performance', () => {
        const duration = measurePerformance('SignUpPage Mount', () => {
            render(
                <BrowserRouter>
                    <SignUpPage />
                </BrowserRouter>
            );
        });

        expect(duration).toBeLessThan(300);
    });
});
