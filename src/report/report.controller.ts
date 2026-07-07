import { Controller, Get, Query, Res, UseGuards, Req } from '@nestjs/common';
import { Response } from 'express';
import { ReportService } from './report.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('report')
export class ReportController {
  constructor(private reportService: ReportService) {}

  @UseGuards(JwtAuthGuard)
  @Get('pdf')
  async downloadPdf(
    @Req() req,
    @Res() res: Response,
    @Query('type') type: string = 'comprehensive',
  ) {
    let report: any;
    if (type === 'career') {
      report = await this.reportService.generateCareerReport(req.user.id);
    } else if (type === 'internship') {
      report = await this.reportService.generateInternshipReport(req.user.id);
    } else {
      report = await this.reportService.generateComprehensiveReport(req.user.id);
    }

    const fs = require('fs');
    const path = require('path');

    if (report.pdfPath) {
      const filePath = path.join(process.cwd(), report.pdfPath);
      if (fs.existsSync(filePath)) {
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="career-report.pdf"`);
        const stream = fs.createReadStream(filePath);
        return stream.pipe(res);
      }
    }

    // Fallback: send JSON summary
    return res.json(report);
  }

  @UseGuards(JwtAuthGuard)
  @Get('summary')
  async getReportSummary(@Req() req) {
    return this.reportService.getReportsByUserId(req.user.id);
  }
}
