//npm test -- run tests/unit/ProjectManagement.test.jsx 

import { render, screen, waitFor } from '@testing-library/react';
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

describe('ProjectManagement Unit Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should render loaded project name', async () => {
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

        render(<ProjectManagement isDarkMode={false} />);

        await waitFor(() => {
            expect(screen.getByText('Mangrove Mission')).toBeInTheDocument();
        });
    });
});
