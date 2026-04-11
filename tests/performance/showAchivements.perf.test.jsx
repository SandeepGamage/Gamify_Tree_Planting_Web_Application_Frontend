// npm test -- tests/performance/showAchivements.perf.test.jsx

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import axios from 'axios';
import ShowAchivements from '../../src/pages/admin-dashboard-components/achivements/showAchivements.jsx';

const measurePerformance = (name, fn) => {
  const start = performance.now();
  fn();
  const end = performance.now();
  const duration = end - start;
  console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
  return duration;
};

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
  default: () => null,
}));

vi.mock('../../src/pages/admin-dashboard-components/achivements/updateAchivement', () => ({
  default: () => null,
}));

vi.mock('../../src/components/confirmationDialog', () => ({
  default: () => null,
}));

describe('ShowAchivements Performance Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    localStorage.setItem('token', 'fake-token');

    axios.get.mockResolvedValue({
      data: {
        achivements: [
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
        ],
      },
    });
  });

  it('should measure mount time', async () => {
    const duration = measurePerformance('ShowAchivements Mount', () => {
      render(
        <MemoryRouter>
          <ShowAchivements isDarkMode={false} />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.getByText('Tree Master')).toBeInTheDocument();
    });

    expect(duration).toBeLessThan(250);
  });

  it('should measure search input interaction time', async () => {
    render(
      <MemoryRouter>
        <ShowAchivements isDarkMode={false} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Tree Master')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText('Search achivements...');

    const duration = measurePerformance('ShowAchivements Search Input', () => {
      fireEvent.change(searchInput, { target: { value: 'tree' } });
    });

    await waitFor(() => {
      expect(screen.getByDisplayValue('tree')).toBeInTheDocument();
    });

    expect(duration).toBeLessThan(120);
  });
});
