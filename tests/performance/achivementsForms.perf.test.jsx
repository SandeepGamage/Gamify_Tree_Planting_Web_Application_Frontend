// npm test -- tests/performance/achivementsForms.perf.test.jsx

import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import CreateAchivements from '../../src/pages/admin-dashboard-components/achivements/createAchivements.jsx';
import UpdateAchivement from '../../src/pages/admin-dashboard-components/achivements/updateAchivement.jsx';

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
    post: vi.fn(),
    put: vi.fn(),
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

describe('Achivement Forms Performance Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    localStorage.setItem('token', 'fake-token');

    axios.post.mockResolvedValue({ data: { success: true } });
    axios.put.mockResolvedValue({ data: { success: true } });

    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:achievement-preview');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('measures create form mount time', () => {
    const duration = measurePerformance('CreateAchivements Mount', () => {
      render(<CreateAchivements isDarkMode={false} onBack={vi.fn()} onSuccess={vi.fn()} />);
    });

    expect(screen.getByText('Enter the Details...')).toBeInTheDocument();
    expect(duration).toBeLessThan(200);
  });

  it('measures create form input change time', () => {
    render(<CreateAchivements isDarkMode={false} onBack={vi.fn()} onSuccess={vi.fn()} />);

    const codeInput = screen.getByPlaceholderText('TREE_MASTER');

    const duration = measurePerformance('CreateAchivements Code Input', () => {
      fireEvent.change(codeInput, { target: { value: 'TREE_MASTER' } });
    });

    expect(screen.getByDisplayValue('TREE_MASTER')).toBeInTheDocument();
    expect(duration).toBeLessThan(100);
  });

  it('measures update form mount time', () => {
    const duration = measurePerformance('UpdateAchivement Mount', () => {
      render(
        <UpdateAchivement
          isDarkMode={false}
          onBack={vi.fn()}
          onSuccess={vi.fn()}
          initialData={{
            achivementId: 'ACH-001',
            code: 'TREE_MASTER',
            name: 'Tree Master',
            description: 'Plant 100 trees',
            isActive: true,
            imageUrl: 'https://example.com/badge.png',
          }}
        />
      );
    });

    expect(screen.getByText('Update Details...')).toBeInTheDocument();
    expect(duration).toBeLessThan(220);
  });
});
