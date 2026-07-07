import { CvService } from './cv.service';
import { SkillsService } from '../skills/skills.service';
export declare class CvController {
    private cvService;
    private skillsService;
    constructor(cvService: CvService, skillsService: SkillsService);
    upload(file: Express.Multer.File, req: any): Promise<{
        message: string;
        cv: {
            id: string;
            updatedAt: Date;
            userId: string;
            filePath: string;
            fileName: string;
            uploadedAt: Date;
            extractedText: string | null;
            extractedSkills: string | null;
        };
        skills: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            userId: string;
            skillName: string;
            proficiencyLevel: string;
            category: string;
            yearsExperience: number | null;
        }[];
    }>;
    getUserCvs(req: any): Promise<{
        id: string;
        updatedAt: Date;
        userId: string;
        filePath: string;
        fileName: string;
        uploadedAt: Date;
        extractedText: string | null;
        extractedSkills: string | null;
    }[]>;
    getCv(id: string, req: any): Promise<{
        id: string;
        updatedAt: Date;
        userId: string;
        filePath: string;
        fileName: string;
        uploadedAt: Date;
        extractedText: string | null;
        extractedSkills: string | null;
    }>;
}
