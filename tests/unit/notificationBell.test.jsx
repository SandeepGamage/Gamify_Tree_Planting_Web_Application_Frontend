import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import NotificationBell from '../../src/components/notificationBell.jsx';
import axios from 'axios';

vi.mock('axios');

describe('NotificationBell Unit Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
    });

    it('should show "99+" when unreadCount exceeds 99', async () => {
        localStorage.setItem('token', 'fake-token');
        
        // Mock specific response for this test
        vi.mocked(axios.get).mockImplementation((url) => {
            if (url.includes('getcount')) return Promise.resolve({ data: { unreadCount: 150 } });
            if (url.includes('usernotifications')) return Promise.resolve({ data: { notification: [] } });
            return Promise.reject(new Error('not found'));
        });

        render(<NotificationBell />);

        await waitFor(() => {
            expect(screen.getByTestId('unread-badge')).toHaveTextContent('99+');
        });
    });
});
