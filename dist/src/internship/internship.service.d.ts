import { PrismaService } from '../prisma/prisma.service';
import { Internship } from '@prisma/client';
export declare class InternshipService {
    private prisma;
    constructor(prisma: PrismaService);
    seed(): Promise<void>;
    create(data: {
        title: string;
        company: string;
        description?: string;
        requiredSkills: string;
        duration: string;
        stipend?: number;
        location?: string;
        remote?: boolean;
        type: string;
        season: string;
        applicationDeadline?: Date;
        startDate?: Date;
    }): Promise<Internship>;
    findAll(): Promise<Internship[]>;
    findById(id: string): Promise<Internship>;
    generateRecommendations(userId: string): Promise<void>;
    getRecommendations(userId: string): Promise<{
        id: string;
        matchPercentage: number;
        reasoning: string;
        title: string;
        company: string;
        description: string;
        location: string;
        duration: string;
        stipend: number;
        type: string;
        matchedSkills: any;
        missingSkills: any;
    }[]>;
    update(id: string, data: Partial<Internship>): Promise<Internship>;
    delete(id: string): Promise<Internship>;
}
