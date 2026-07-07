import { PrismaService } from '../prisma/prisma.service';
import { Skill } from '@prisma/client';
export declare class SkillsService {
    private prisma;
    constructor(prisma: PrismaService);
    parseCvText(filePath: string): Promise<string>;
    extractSkills(text: string, userId: string): Promise<Skill[]>;
    private calculateProficiency;
    private extractYearsOfExperience;
    getSkillsByUser(userId: string): Promise<Skill[]>;
    getAllSkills(): Promise<Skill[]>;
    getSkillCategories(): Record<string, string>;
    getSkillDatabase(): Record<string, string[]>;
    createSkill(data: {
        userId: string;
        skillName: string;
        proficiencyLevel: string;
        category: string;
        yearsExperience?: number;
    }): Promise<Skill>;
}
