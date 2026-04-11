import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import EditTreeModal from '../../src/pages/tree-management/EditTreeModal.jsx';

describe('EditTreeModal Unit Tests', () => {
    const mockTree = {
        _id: '123',
        treeName: 'Old Tree Name',
        species: 'Old Species',
        plantingDate: '2023-01-01',
        description: 'Old Description'
    };

    it('should not render when isOpen is false', () => {
        const { container } = render(
            <EditTreeModal isOpen={false} onClose={vi.fn()} onUpdate={vi.fn()} tree={mockTree} />
        );
        expect(container.firstChild).toBeNull();
    });

    it('should render correct initial values', () => {
        render(
            <EditTreeModal isOpen={true} onClose={vi.fn()} onUpdate={vi.fn()} tree={mockTree} />
        );
        
        expect(screen.getByDisplayValue('Old Tree Name')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Old Species')).toBeInTheDocument();
        expect(screen.getByDisplayValue('Old Description')).toBeInTheDocument();
    });

    it('should call onUpdate with new values on submit', async () => {
        const user = userEvent.setup();
        const mockOnUpdate = vi.fn();
        
        render(
            <EditTreeModal isOpen={true} onClose={vi.fn()} onUpdate={mockOnUpdate} tree={mockTree} />
        );

        const treeNameInput = screen.getByDisplayValue('Old Tree Name');
        await user.clear(treeNameInput);
        await user.type(treeNameInput, 'New Tree Name');

        const submitBtn = screen.getByRole('button', { name: /Save Changes/i });
        await user.click(submitBtn);

        expect(mockOnUpdate).toHaveBeenCalledWith(expect.objectContaining({
            _id: '123',
            treeName: 'New Tree Name'
        }));
    });
});
