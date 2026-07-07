import { Response } from 'express';
import { ReportService } from './report.service';
export declare class ReportController {
    private reportService;
    constructor(reportService: ReportService);
    downloadPdf(req: any, res: Response, type?: string): Promise<any>;
    getReportSummary(req: any): Promise<{
        id: string;
        createdAt: Date;
        userId: string;
        title: string;
        type: string;
        content: string;
        pdfPath: string | null;
        generatedAt: Date;
    }[]>;
}
