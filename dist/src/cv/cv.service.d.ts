import { PrismaService } from '../prisma/prisma.service';
import { CV } from '@prisma/client';
export declare class CvService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: {
        userId: string;
        fileName: string;
        filePath: string;
        extractedText?: string;
        extractedSkills?: string;
    }): Promise<CV>;
    findByUserId(userId: string): Promise<CV[]>;
    findById(id: string): Promise<CV>;
    update(id: string, data: Partial<CV>): Promise<CV>;
    delete(id: string): Promise<CV>;
    getLatestCV(userId: string): Promise<CV | null>;
    getTotalCvCount(): Promise<number>;
    updateParsedText(id: string, extractedText: string): Promise<CV>;
}
