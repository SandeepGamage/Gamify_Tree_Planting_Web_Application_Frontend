//npm test -- run tests/performance/ProjectManagement.perf.test.jsx

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ProjectManagement from '../../src/pages/admin-dashboard-components/projects/ProjectManagement.jsx';

const measurePerformance = (name, fn) => {
    const start = performance.now();
    fn();
    const end = performance.now();
    const duration = end - start;
    console.log(`[PERF] ${name}: ${duration.toFixed(2)}ms`);
    return duration;
};

vi.mock('../../src/services/projectService', () => ({
    projectService: {
        getAllProjects: vi.fn().mockResolvedValue({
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
        }),
        searchProjects: vi.fn().mockResolvedValue({ projects: [] }),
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

describe('ProjectManagement Performance Tests', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('should measure mount time', async () => {
        const duration = measurePerformance('ProjectManagement Mount', () => {
            render(<ProjectManagement isDarkMode={false} />);
        });

        await waitFor(() => {
            expect(screen.getByText('Mangrove Mission')).toBeInTheDocument();
        });

        expect(duration).toBeLessThan(200);
    });

    it('should measure search click interaction time', async () => {
        render(<ProjectManagement isDarkMode={false} />);

        const searchButton = await screen.findByRole('button', { name: /Search/i });

        const duration = measurePerformance('ProjectManagement Search Click', () => {
            fireEvent.click(searchButton);
        });

        await waitFor(() => {
            expect(screen.getByRole('button', { name: /Search/i })).toBeInTheDocument();
        });

        expect(duration).toBeLessThan(100);
    });
});
