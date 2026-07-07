import { PrismaService } from '../prisma/prisma.service';
import { Report } from '@prisma/client';
export declare class ReportService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: {
        userId: string;
        title: string;
        type: string;
        content: string;
    }): Promise<Report>;
    generateCareerReport(userId: string): Promise<Report>;
    generateInternshipReport(userId: string): Promise<Report>;
    generateComprehensiveReport(userId: string): Promise<Report>;
    private addHeader;
    private addFooter;
    private generateCareerPdf;
    private generateInternshipPdf;
    private generateComprehensivePdf;
    getReportsByUserId(userId: string): Promise<Report[]>;
    getReport(id: string): Promise<Report>;
    deleteReport(id: string): Promise<Report>;
}
