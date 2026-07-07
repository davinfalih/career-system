import { AnalyticsService } from './analytics.service';
export declare class AnalyticsController {
    private analyticsService;
    constructor(analyticsService: AnalyticsService);
    getUserAnalytics(req: any): Promise<{
        categoryDistribution: Record<string, number>;
        topSkills: {
            name: string;
            proficiency: number;
        }[];
        totalSkills: number;
        analyzedCvs: number;
        avgProficiency: number;
        topCareerMatches: {
            title: string;
            industry: string;
            matchPercentage: number;
        }[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        careerMatches: number;
        internshipMatches: number;
        averageMatchScore: number;
        lastAnalysisDate: Date | null;
        reportsGenerated: number;
    }>;
    getAdminDashboard(): Promise<{
        totalUsers: number;
        totalSkills: number;
        totalCvs: number;
        analyzedCvs: number;
        totalCareers: number;
        totalInternships: number;
        averageCareerMatches: number;
        averageInternshipMatches: number;
        recentUsers: {
            id: string;
            email: string;
            fullName: string;
            major: string;
            createdAt: Date;
        }[];
    }>;
}
