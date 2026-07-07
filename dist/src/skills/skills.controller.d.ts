import { SkillsService } from './skills.service';
export declare class SkillsController {
    private skillsService;
    constructor(skillsService: SkillsService);
    getUserSkills(req: any): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
        skillName: string;
        proficiencyLevel: string;
        category: string;
        yearsExperience: number | null;
    }[]>;
    getCategories(): Record<string, string>;
}
