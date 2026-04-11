import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import NotificationBell from '../../src/components/notificationBell.jsx';

// Mock react-toastify
vi.mock('react-toastify', () => ({
    toast: { success: vi.fn(), error: vi.fn() }
}));

describe('NotificationBell Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
    });

    const renderBell = () => {
        return render(<NotificationBell />);
    };

    it('should not render anything when user is not logged in', () => {
        renderBell();
        const bellIcon = screen.queryByRole('img', { hidden: true }); // Lucide icons have hidden prop or svg role
        expect(bellIcon).not.toBeInTheDocument();
    });

    it('should render bell and fetch notification count when logged in', async () => {
        localStorage.setItem('token', 'fake-token');
        renderBell();

        // Check if the badge (unread count) appears
        // Our mock returns unreadCount: 1
        await waitFor(() => {
            const badge = screen.getByText('1');
            expect(badge).toBeInTheDocument();
        });
    });

    it('should open dropdown and show notification titles when clicked', async () => {
        const user = userEvent.setup();
        localStorage.setItem('token', 'fake-token');
        renderBell();

        // Wait for fetch to complete
        await waitFor(() => screen.getByText('1'));

        // Click the bell to open dropdown
        const bellButton = screen.getByText('1').closest('div');
        await user.click(bellButton);

        // Check for notification titles from our mock
        expect(await screen.findByText('New Mission')).toBeInTheDocument();
        expect(await screen.findByText('Level Up!')).toBeInTheDocument();
    });

    it('should mark all as read and hide the badge', async () => {
        const user = userEvent.setup();
        localStorage.setItem('token', 'fake-token');
        renderBell();

        // Wait for fetch
        await waitFor(() => screen.getByText('1'));

        // Open dropdown
        const bellButton = screen.getByText('1').closest('div');
        await user.click(bellButton);

        // Click "Mark all read"
        const markAllButton = screen.getByText(/Mark all read/i);
        await user.click(markAllButton);

        // The badge (text '1') should disappear
        await waitFor(() => {
            expect(screen.queryByText('1')).not.toBeInTheDocument();
        });
    });
});
