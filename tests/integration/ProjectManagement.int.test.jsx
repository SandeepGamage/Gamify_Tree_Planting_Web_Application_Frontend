//npm test -- run tests/integration/ProjectManagement.int.test.jsx 

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ProjectManagement from '../../src/pages/admin-dashboard-components/projects/ProjectManagement.jsx';
import { projectService } from '../../src/services/projectService';

vi.mock('../../src/services/projectService', () => ({
    projectService: {
        getAllProjects: vi.fn(),
        searchProjects: vi.fn(),
        getProjectById: vi.fn(),
        getProjectWeather: vi.fn(),
        createProject: vi.fn(),
        updateProject: vi.fn(),
        archiveProject: vi.fn(),
        completeProject: vi.fn(),
    }
}));

vi.mock('../../src/pages/admin-dashboard-components/projects/projectReportGenerator', () => ({
    generateProjectsListReport: vi.fn(),
    generateSelectedProjectDetailsReportFile: vi.fn(),
}));

vi.mock('../../src/pages/admin-dashboard-components/projects/CreateProjectModal', () => ({
    default: () => null,
}));

vi.mock('../../src/pages/admin-dashboard-components/projects/UpdateProjectModal', () => ({
    default: () => null,
}));

vi.mock('../../src/components/confirmationDialog', () => ({
    default: () => null,
}));

vi.mock('react-toastify', () => ({
    toast: {
        success: vi.fn(),
        error: vi.fn(),
        info: vi.fn(),
        warning: vi.fn(),
    }
}));

describe('ProjectManagement Integration Tests (with Mocked API)', () => {
    beforeEach(() => {
        vi.clearAllMocks();

        projectService.getAllProjects.mockResolvedValue({
            projects: [
                {
                    projectId: 'PRJ-2026-001',
                    projectName: 'Mangrove Mission',
                    location: 'Galle',
                    type: 'Mangrove Restoration',
                    status: 'active',
                    treesPlanted: 100,
                    goalTrees: 500,
                    fundingGoal: 10000,
                    currentFunding: 2500,
                    participants: 8,
                }
            ]
        });

        projectService.searchProjects.mockResolvedValue({
            projects: [
                {
                    projectId: 'PRJ-2026-002',
                    projectName: 'Urban Green Belt',
                    location: 'Colombo',
                    type: 'Urban Trees',
                    status: 'active',
                    treesPlanted: 220,
                    goalTrees: 600,
                    fundingGoal: 12000,
                    currentFunding: 4800,
                    participants: 20,
                }
            ]
        });
    });

    it('should load projects, perform search, and render filtered result', async () => {
        const user = userEvent.setup();

        render(<ProjectManagement isDarkMode={false} />);

        await waitFor(() => {
            expect(screen.getByText('Mangrove Mission')).toBeInTheDocument();
        });

        await user.type(screen.getByPlaceholderText('Search by location'), 'Colombo');
        await user.click(screen.getByRole('button', { name: /Search/i }));

        await waitFor(() => {
            expect(projectService.searchProjects).toHaveBeenCalled();
            expect(screen.getByText('Urban Green Belt')).toBeInTheDocument();
        });
    });
});
