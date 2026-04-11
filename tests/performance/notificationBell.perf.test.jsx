import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import NotificationBell from '../../src/components/notificationBell.jsx';

const measurePerformance = (name, fn) => {
    const start = performance.now();
    fn();
    const end = performance.now();
    const duration = end - start;
    console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
    return duration;
};

vi.mock('axios');
vi.mock('react-toastify');

describe('NotificationBell Performance Tests', () => {
    it('should measure mount time', () => {
        localStorage.setItem('token', 'fake-token');
        const duration = measurePerformance('NotificationBell Mount', () => {
            render(<NotificationBell />);
        });
        expect(duration).toBeLessThan(100);
    });

    it('should measure dropdown toggle re-render time', async () => {
        localStorage.setItem('token', 'fake-token');
        render(<NotificationBell />);
        
        // Wait for bell to be ready using test ID
        const bellButton = await screen.findByTestId('notification-bell');

        const duration = measurePerformance('NotificationBell Toggle', () => {
            fireEvent.click(bellButton);
        });

        expect(duration).toBeLessThan(50);
    });
});
