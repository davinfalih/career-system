import { PrismaService } from '../prisma/prisma.service';
import { Career, CareerRecommendation } from '@prisma/client';
export declare class CareerService {
    private prisma;
    constructor(prisma: PrismaService);
    seed(): Promise<void>;
    findAll(): Promise<Career[]>;
    findById(id: string): Promise<Career>;
    getRecommendations(userId: string): Promise<{
        title: string;
        description: string;
        industry: string;
        avgSalary: number;
        growthProspect: string;
        skillCount: any;
        totalRequiredSkills: any;
        matchedSkills: any;
        missingSkills: any;
        id: string;
        createdAt: Date;
        userId: string;
        careerId: string;
        matchPercentage: number;
        reasoning: string;
        learningPath: string | null;
        career: Career;
    }[]>;
    generateRecommendations(userId: string): Promise<CareerRecommendation[]>;
    private calculateMatch;
    private generateLearningPath;
    getRecommendationsByUserId(userId: string): Promise<(CareerRecommendation & {
        career: Career;
    })[]>;
    getTopRecommendations(userId: string, limit?: number): Promise<(CareerRecommendation & {
        career: Career;
    })[]>;
    create(data: {
        title: string;
        description?: string;
        requiredSkills: string;
        averageSalary?: number;
        growthRate?: number;
        demandLevel: string;
        industry: string;
        requiredEducation?: string;
        experienceLevel: string;
    }): Promise<Career>;
    update(id: string, data: Partial<Career>): Promise<Career>;
    delete(id: string): Promise<Career>;
}
