// npm test -- tests/unit/achivementsForms.test.jsx

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import axios from 'axios';
import { toast } from 'react-toastify';
import CreateAchivements from '../../src/pages/admin-dashboard-components/achivements/createAchivements.jsx';
import UpdateAchivement from '../../src/pages/admin-dashboard-components/achivements/updateAchivement.jsx';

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

describe('Achivement Forms Unit Tests', () => {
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

  it('shows warning when create form submits empty', async () => {
    const user = userEvent.setup();

    render(<CreateAchivements isDarkMode={false} onBack={vi.fn()} onSuccess={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /Create Achivement/i }));

    expect(toast.warning).toHaveBeenCalledWith('Achievement code is required');
    expect(axios.post).not.toHaveBeenCalled();
  });

  it('shows error when update form identifier is missing', async () => {
    const user = userEvent.setup();

    render(
      <UpdateAchivement
        isDarkMode={false}
        onBack={vi.fn()}
        onSuccess={vi.fn()}
        initialData={{}}
      />
    );

    await user.click(screen.getByRole('button', { name: /Update Achivement/i }));

    expect(toast.error).toHaveBeenCalledWith('Unable to identify achivement for update');
    expect(axios.put).not.toHaveBeenCalled();
  });
});
