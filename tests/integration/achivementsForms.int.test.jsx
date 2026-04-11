// npm test -- tests/integration/achivementsForms.int.test.jsx

import { render, screen, waitFor } from '@testing-library/react';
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

describe('Achivement Forms Integration Tests (with Mocked API)', () => {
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

  it('create form shows required validation when submitting empty', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    render(<CreateAchivements isDarkMode={false} onBack={vi.fn()} onSuccess={onSuccess} />);

    await user.click(screen.getByRole('button', { name: /Create Achivement/i }));

    expect(toast.warning).toHaveBeenCalledWith('Achievement code is required');
    expect(axios.post).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('create form requires image before submit', async () => {
    const user = userEvent.setup();

    render(<CreateAchivements isDarkMode={false} onBack={vi.fn()} onSuccess={vi.fn()} />);

    await user.type(screen.getByPlaceholderText('TREE_MASTER'), 'TREE_MASTER');
    await user.type(screen.getByPlaceholderText('Tree Master'), 'Tree Master');
    await user.click(screen.getByRole('button', { name: /Create Achivement/i }));

    expect(toast.warning).toHaveBeenCalledWith('Achievement image is required');
    expect(axios.post).not.toHaveBeenCalled();
  });

  it('create form submits successfully with valid input and image', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    render(<CreateAchivements isDarkMode={false} onBack={vi.fn()} onSuccess={onSuccess} />);

    await user.type(screen.getByPlaceholderText('TREE_MASTER'), 'TREE_MASTER');
    await user.type(screen.getByPlaceholderText('Tree Master'), 'Tree Master');
    await user.type(screen.getByPlaceholderText('Describe this achivement...'), 'Plant 100 trees.');

    const fileInput = document.getElementById('create-achivement-image');
    const imageFile = new File(['fake-image'], 'badge.png', { type: 'image/png' });
    await user.upload(fileInput, imageFile);

    await user.click(screen.getByRole('button', { name: /Create Achivement/i }));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        'http://localhost:5000/api/achivements',
        expect.any(FormData),
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: 'Bearer fake-token' }),
        })
      );
      expect(toast.success).toHaveBeenCalledWith('Achivement created successfully');
      expect(onSuccess).toHaveBeenCalled();
    });
  });

  it('update form shows error when identifier is missing', async () => {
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

  it('update form submits successfully with valid existing achievement', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();

    render(
      <UpdateAchivement
        isDarkMode={false}
        onBack={vi.fn()}
        onSuccess={onSuccess}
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

    const nameInput = screen.getByDisplayValue('Tree Master');
    await user.clear(nameInput);
    await user.type(nameInput, 'Tree Master Updated');

    await user.click(screen.getByRole('button', { name: /Update Achivement/i }));

    await waitFor(() => {
      expect(axios.put).toHaveBeenCalledWith(
        'http://localhost:5000/api/achivements/ACH-001',
        expect.any(FormData),
        expect.objectContaining({
          headers: expect.objectContaining({ Authorization: 'Bearer fake-token' }),
        })
      );
      expect(toast.success).toHaveBeenCalledWith('Achivement updated successfully');
      expect(onSuccess).toHaveBeenCalled();
    });
  });
});
