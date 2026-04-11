// npm test -- tests/integration/showAchivements.int.test.jsx

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { within } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import ShowAchivements from '../../src/pages/admin-dashboard-components/achivements/showAchivements.jsx';
import { toast } from 'react-toastify';

vi.mock('axios', () => ({
  default: {
    get: vi.fn(),
    delete: vi.fn(),
  },
}));

vi.mock('react-toastify', () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    warning: vi.fn(),
  },
}));

vi.mock('jspdf', () => ({
  default: vi.fn().mockImplementation(() => ({
    setFontSize: vi.fn(),
    setTextColor: vi.fn(),
    text: vi.fn(),
    setDrawColor: vi.fn(),
    line: vi.fn(),
    save: vi.fn(),
    setPage: vi.fn(),
    internal: {
      getNumberOfPages: vi.fn(() => 1),
      pageSize: { height: 297 },
    },
  })),
}));

vi.mock('jspdf-autotable', () => ({
  default: vi.fn(),
}));

vi.mock('../../src/pages/admin-dashboard-components/achivements/createAchivements', () => ({
  default: () => <div>CreateAchivementsMock</div>,
}));

vi.mock('../../src/pages/admin-dashboard-components/achivements/updateAchivement', () => ({
  default: () => <div>UpdateAchivementMock</div>,
}));

vi.mock('../../src/components/confirmationDialog', () => ({
  default: ({ isOpen, onConfirm, onClose, title, message }) =>
    isOpen ? (
      <div>
        <h3>{title}</h3>
        <p>{message}</p>
        <button onClick={onConfirm}>Confirm Delete</button>
        <button onClick={onClose}>Cancel</button>
      </div>
    ) : null,
}));

describe('ShowAchivements Integration Tests (with Mocked API)', () => {
  const sampleAchivements = [
    {
      _id: '1',
      achivementId: 'ACH-001',
      code: 'TREE_MASTER',
      name: 'Tree Master',
      description: 'Plant 100 trees',
      isActive: true,
      createdAt: '2026-01-01T10:00:00.000Z',
      updatedAt: '2026-01-02T10:00:00.000Z',
    },
    {
      _id: '2',
      achivementId: 'ACH-002',
      code: 'URBAN_HERO',
      name: 'Urban Hero',
      description: 'Join 10 city missions',
      isActive: false,
      createdAt: '2026-01-03T10:00:00.000Z',
      updatedAt: '2026-01-04T10:00:00.000Z',
    },
  ];

  const renderPage = () =>
    render(
      <MemoryRouter>
        <ShowAchivements isDarkMode={false} />
      </MemoryRouter>
    );

  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    localStorage.setItem('token', 'fake-token');

    axios.get.mockResolvedValue({
      data: {
        achivements: sampleAchivements,
      },
    });

    axios.delete.mockResolvedValue({ data: { success: true } });
  });

  it('loads achievements and filters by search input', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Tree Master')).toBeInTheDocument();
      expect(screen.getByText('Urban Hero')).toBeInTheDocument();
    });

    await user.type(screen.getByPlaceholderText('Search achivements...'), 'urban');

    await waitFor(() => {
      expect(screen.getByText('Urban Hero')).toBeInTheDocument();
      expect(screen.queryByText('Tree Master')).not.toBeInTheDocument();
    });
  });

  it('opens create view when clicking New Achivement', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Achivement Center')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /New Achivement/i }));

    expect(screen.getByText('Create Achivement')).toBeInTheDocument();
    expect(screen.getByText('CreateAchivementsMock')).toBeInTheDocument();
  });

  it('deletes an achievement after confirmation', async () => {
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Tree Master')).toBeInTheDocument();
    });

    const treeMasterCell = screen.getByText('Tree Master');
    const treeMasterRow = treeMasterCell.closest('tr');
    const treeMasterDeleteButton = within(treeMasterRow).getByTitle('Delete');
    await user.click(treeMasterDeleteButton);

    expect(screen.getByText('Delete Achivement')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Confirm Delete' }));

    await waitFor(() => {
      expect(axios.delete).toHaveBeenCalledWith(
        'http://localhost:5000/api/achivements/ACH-001',
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: 'Bearer fake-token',
          }),
        })
      );
      expect(toast.success).toHaveBeenCalledWith('Achivement deleted successfully');
    });
  });
});
