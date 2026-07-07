import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Report } from '@prisma/client';
import * as PDFDocument from 'pdfkit';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class ReportService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    userId: string;
    title: string;
    type: string;
    content: string;
  }): Promise<Report> {
    return this.prisma.report.create({
      data: {
        userId: data.userId,
        title: data.title,
        type: data.type,
        content: data.content,
      },
    });
  }

  async generateCareerReport(userId: string): Promise<Report> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        skills: true,
        careerRecommendations: {
          include: { career: true },
          orderBy: { matchPercentage: 'desc' },
          take: 5,
        },
      },
    });

    if (!user) throw new NotFoundException('User not found');

    const report = await this.create({
      userId,
      title: `Career Recommendation Report - ${new Date().toLocaleDateString()}`,
      type: 'CAREER',
      content: 'Career Recommendation Report',
    });

    const pdfPath = await this.generateCareerPdf(report.id, user);

    return this.prisma.report.update({
      where: { id: report.id },
      data: { pdfPath },
    });
  }

  async generateInternshipReport(userId: string): Promise<Report> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        skills: true,
        internshipRecommendations: {
          include: { internship: true },
          orderBy: { matchPercentage: 'desc' },
          take: 5,
        },
      },
    });

    if (!user) throw new NotFoundException('User not found');

    const report = await this.create({
      userId,
      title: `Internship Recommendation Report - ${new Date().toLocaleDateString()}`,
      type: 'INTERNSHIP',
      content: 'Internship Recommendation Report',
    });

    const pdfPath = await this.generateInternshipPdf(report.id, user);

    return this.prisma.report.update({
      where: { id: report.id },
      data: { pdfPath },
    });
  }

  async generateComprehensiveReport(userId: string): Promise<Report> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        skills: true,
        analytics: true,
        careerRecommendations: {
          include: { career: true },
          orderBy: { matchPercentage: 'desc' },
          take: 3,
        },
        internshipRecommendations: {
          include: { internship: true },
          orderBy: { matchPercentage: 'desc' },
          take: 3,
        },
      },
    });

    if (!user) throw new NotFoundException('User not found');

    const report = await this.create({
      userId,
      title: `Comprehensive Career Analysis Report - ${new Date().toLocaleDateString()}`,
      type: 'COMPREHENSIVE',
      content: 'Comprehensive Career Analysis Report',
    });

    const pdfPath = await this.generateComprehensivePdf(report.id, user);

    return this.prisma.report.update({
      where: { id: report.id },
      data: { pdfPath },
    });
  }

  private addHeader(doc: any) {
    doc.rect(0, 0, doc.page.width, 60).fill('#1e3a8a');
    doc.fill('#ffffff').fontSize(18).font('Helvetica-Bold').text('CareerSystem', 50, 18);
    doc.fill('#93c5fd').fontSize(9).font('Helvetica').text('AI Career Recommendation System', 50, 40);
  }

  private addFooter(doc: any, pageNum: number) {
    doc.rect(0, doc.page.height - 30, doc.page.width, 30).fill('#f1f5f9');
    doc.fill('#64748b').fontSize(8).font('Helvetica').text(
      `Page ${pageNum} | CareerSystem - AI Career Recommendation Report`,
      50, doc.page.height - 22, { align: 'center' }
    );
  }

  private async generateCareerPdf(reportId: string, user: any): Promise<string> {
    const uploadsDir = path.join(process.cwd(), 'uploads', 'reports');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const fileName = `report_${reportId}_${Date.now()}.pdf`;
    const filePath = path.join(uploadsDir, fileName);
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    this.addHeader(doc);
    let pageNum = 1;

    let y = 90;
    doc.fill('#1e3a8a').fontSize(22).font('Helvetica-Bold').text('CAREER RECOMMENDATION REPORT', 50, y, { align: 'center' });
    y += 40;

    doc.moveTo(50, y).lineTo(545, y).stroke('#e2e8f0');
    y += 20;

    doc.fill('#475569').fontSize(10).font('Helvetica');
    doc.text(`Student: ${user.fullName || 'N/A'}`, 50, y);
    y += 16;
    doc.text(`Email: ${user.email || 'N/A'}`, 50, y);
    y += 16;
    doc.text(`Generated: ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}`, 50, y);
    y += 30;

    doc.moveTo(50, y).lineTo(545, y).stroke('#e2e8f0');
    y += 20;

    const skills = user.skills || [];
    if (skills.length > 0) {
      doc.fill('#1e3a8a').fontSize(14).font('Helvetica-Bold').text('Skills Overview', 50, y);
      y += 22;
      skills.slice(0, 8).forEach((s: any) => {
        doc.fill('#334155').fontSize(10).font('Helvetica').text(`\u2022  ${s.skillName}`, 60, y);
        doc.fill('#64748b').fontSize(9).font('Helvetica').text(`${s.proficiencyLevel}`, 400, y);
        y += 16;
      });
      y += 10;
    }

    doc.moveTo(50, y).lineTo(545, y).stroke('#e2e8f0');
    y += 20;

    doc.fill('#1e3a8a').fontSize(14).font('Helvetica-Bold').text('Top Career Recommendations', 50, y);
    y += 28;

    (user.careerRecommendations || []).forEach((rec: any, i: number) => {
      const colors = ['#2563eb', '#059669', '#d97706', '#7c3aed', '#dc2626'];
      const bgColors = ['#eff6ff', '#f0fdf4', '#fffbeb', '#f5f3ff', '#fef2f2'];
      const numColors = ['#2563eb', '#059669', '#d97706', '#7c3aed', '#dc2626'];

      doc.rect(50, y, 495, 68).fill(bgColors[i % 5]);
      doc.rect(50, y, 4, 68).fill(colors[i % 5]);

      const matchW = 50;
      const matchH = 50;
      const matchX = 480;
      const matchY = y + 9;

      doc.circle(matchX + matchW / 2, matchY + matchH / 2, matchH / 2).fill('#ffffff');
      doc.circle(matchX + matchW / 2, matchY + matchH / 2, matchH / 2 - 2).fill('#ffffff');
      doc.lineWidth(4);
      doc.circle(matchX + matchW / 2, matchY + matchH / 2, matchH / 2 - 2)
        .stroke(rec.matchPercentage >= 70 ? '#22c55e' : rec.matchPercentage >= 40 ? colors[i % 5] : '#f59e0b');

      doc.fill(numColors[i % 5]).fontSize(7).font('Helvetica-Bold').text(`${rec.matchPercentage}%`, matchX + 10, matchY + 18, { width: 30, align: 'center' });
      doc.fill('#94a3b8').fontSize(6).font('Helvetica').text('match', matchX + 10, matchY + 32, { width: 30, align: 'center' });

      doc.fill('#1e293b').fontSize(11).font('Helvetica-Bold').text(`${i + 1}. ${rec.career.title}`, 70, y + 10);
      doc.fill('#475569').fontSize(9).font('Helvetica').text(rec.career.industry || '', 70, y + 26);
      doc.fill('#64748b').fontSize(8).font('Helvetica').text(
        (rec.reasoning || '').substring(0, 150) + ((rec.reasoning || '').length > 150 ? '...' : ''),
        70, y + 42, { width: 390 }
      );

      y += 76;
    });

    y += 10;
    this.addFooter(doc, pageNum);

    doc.end();

    return new Promise((resolve, reject) => {
      stream.on('finish', () => resolve(`/uploads/reports/${fileName}`));
      stream.on('error', reject);
    });
  }

  private async generateInternshipPdf(reportId: string, user: any): Promise<string> {
    const uploadsDir = path.join(process.cwd(), 'uploads', 'reports');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const fileName = `report_${reportId}_${Date.now()}.pdf`;
    const filePath = path.join(uploadsDir, fileName);
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    this.addHeader(doc);
    let pageNum = 1;

    let y = 90;
    doc.fill('#1e3a8a').fontSize(22).font('Helvetica-Bold').text('INTERNSHIP RECOMMENDATION REPORT', 50, y, { align: 'center' });
    y += 40;

    doc.moveTo(50, y).lineTo(545, y).stroke('#e2e8f0');
    y += 20;

    doc.fill('#475569').fontSize(10).font('Helvetica');
    doc.text(`Student: ${user.fullName || 'N/A'}`, 50, y);
    y += 16;
    doc.text(`Generated: ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}`, 50, y);
    y += 30;

    doc.moveTo(50, y).lineTo(545, y).stroke('#e2e8f0');
    y += 20;

    const skills = user.skills || [];
    if (skills.length > 0) {
      doc.fill('#1e3a8a').fontSize(14).font('Helvetica-Bold').text('Your Skills', 50, y);
      y += 22;
      const skillNames = skills.slice(0, 10).map((s: any) => s.skillName).join(', ');
      doc.fill('#475569').fontSize(10).font('Helvetica').text(skillNames, 60, y, { width: 480 });
      y += 20;
    }

    y += 10;
    doc.fill('#1e3a8a').fontSize(14).font('Helvetica-Bold').text('Top Internship Recommendations', 50, y);
    y += 28;

    (user.internshipRecommendations || []).forEach((rec: any, i: number) => {
      const colors = ['#2563eb', '#059669', '#7c3aed', '#d97706', '#dc2626'];
      const bgColors = ['#eff6ff', '#f0fdf4', '#f5f3ff', '#fffbeb', '#fef2f2'];

      doc.rect(50, y, 495, 68).fill(bgColors[i % 5]);
      doc.rect(50, y, 4, 68).fill(colors[i % 5]);

      const matchX = 480;
      const matchY = y + 9;

      doc.circle(matchX + 25, matchY + 25, 25).fill('#ffffff');
      doc.circle(matchX + 25, matchY + 25, 23).fill('#ffffff');
      doc.lineWidth(4);
      doc.circle(matchX + 25, matchY + 25, 23)
        .stroke(rec.matchPercentage >= 60 ? '#22c55e' : rec.matchPercentage >= 30 ? colors[i % 5] : '#f59e0b');

      doc.fill('#475569').fontSize(7).font('Helvetica-Bold').text(`${rec.matchPercentage}%`, matchX + 10, matchY + 18, { width: 30, align: 'center' });
      doc.fill('#94a3b8').fontSize(6).font('Helvetica').text('match', matchX + 10, matchY + 32, { width: 30, align: 'center' });

      doc.fill('#1e293b').fontSize(11).font('Helvetica-Bold').text(`${i + 1}. ${rec.internship.title}`, 70, y + 10);
      doc.fill('#2563eb').fontSize(9).font('Helvetica').text(rec.internship.company || '', 70, y + 26);
      doc.fill('#64748b').fontSize(8).font('Helvetica').text(
        (rec.reasoning || '').substring(0, 150) + ((rec.reasoning || '').length > 150 ? '...' : ''),
        70, y + 42, { width: 390 }
      );

      y += 76;
    });

    y += 10;
    this.addFooter(doc, pageNum);

    doc.end();

    return new Promise((resolve, reject) => {
      stream.on('finish', () => resolve(`/uploads/reports/${fileName}`));
      stream.on('error', reject);
    });
  }

  private async generateComprehensivePdf(reportId: string, user: any): Promise<string> {
    const uploadsDir = path.join(process.cwd(), 'uploads', 'reports');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const fileName = `report_${reportId}_${Date.now()}.pdf`;
    const filePath = path.join(uploadsDir, fileName);
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(filePath);
    doc.pipe(stream);

    let pageNum = 1;
    this.addHeader(doc);

    let y = 90;
    doc.fill('#1e3a8a').fontSize(22).font('Helvetica-Bold').text('COMPREHENSIVE CAREER ANALYSIS REPORT', 50, y, { align: 'center' });
    y += 40;

    doc.moveTo(50, y).lineTo(545, y).stroke('#e2e8f0');
    y += 20;

    doc.fill('#475569').fontSize(10).font('Helvetica');
    doc.text(`Student: ${user.fullName || 'N/A'}`, 50, y);
    y += 16;
    doc.text(`Email: ${user.email || 'N/A'}`, 50, y);
    y += 16;
    doc.text(`Generated: ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}`, 50, y);
    y += 30;

    // Skills Section
    doc.moveTo(50, y).lineTo(545, y).stroke('#e2e8f0');
    y += 20;

    doc.fill('#1e3a8a').fontSize(14).font('Helvetica-Bold').text('Skills Profile', 50, y);
    y += 22;

    const skills = user.skills || [];
    doc.fill('#475569').fontSize(10).font('Helvetica').text(`Total Skills Detected: ${skills.length}`, 60, y);
    y += 18;

    if (skills.length > 0) {
      const categories: Record<string, any[]> = {};
      skills.forEach((s: any) => {
        const cat = s.category || 'Other';
        if (!categories[cat]) categories[cat] = [];
        categories[cat].push(s);
      });

      Object.entries(categories).forEach(([cat, catSkills]) => {
        doc.fill('#334155').fontSize(10).font('Helvetica-Bold').text(`\u2022 ${cat} (${catSkills.length})`, 70, y);
        y += 14;
        catSkills.slice(0, 4).forEach((s: any) => {
          doc.fill('#64748b').fontSize(8).font('Helvetica').text(`   - ${s.skillName} (${s.proficiencyLevel})`, 85, y);
          y += 12;
        });
        y += 4;
      });
    }

    y += 10;

    // Career Recommendations
    if ((user.careerRecommendations || []).length > 0) {
      doc.moveTo(50, y).lineTo(545, y).stroke('#e2e8f0');
      y += 20;

      doc.fill('#1e3a8a').fontSize(14).font('Helvetica-Bold').text('Career Recommendations', 50, y);
      y += 24;

      (user.careerRecommendations || []).forEach((rec: any, i: number) => {
        const bgColors = ['#eff6ff', '#f0fdf4', '#fffbeb'];
        doc.rect(50, y, 495, 38).fill(bgColors[i % 3]);
        doc.rect(50, y, 4, 38).fill('#2563eb');

        doc.fill('#1e293b').fontSize(10).font('Helvetica-Bold').text(`${i + 1}. ${rec.career.title}`, 70, y + 6);
        doc.fill('#475569').fontSize(8).font('Helvetica').text(rec.career.industry || '', 70, y + 22);
        doc.fill('#2563eb').fontSize(10).font('Helvetica-Bold').text(`${rec.matchPercentage}% match`, 480, y + 10);
        y += 46;
      });
    }

    y += 10;

    // Internship Recommendations
    if ((user.internshipRecommendations || []).length > 0) {
      doc.moveTo(50, y).lineTo(545, y).stroke('#e2e8f0');
      y += 20;

      doc.fill('#1e3a8a').fontSize(14).font('Helvetica-Bold').text('Internship Recommendations', 50, y);
      y += 24;

      (user.internshipRecommendations || []).forEach((rec: any, i: number) => {
        const bgColors = ['#f5f3ff', '#ecfeff', '#fff7ed'];
        doc.rect(50, y, 495, 38).fill(bgColors[i % 3]);
        doc.rect(50, y, 4, 38).fill('#7c3aed');

        doc.fill('#1e293b').fontSize(10).font('Helvetica-Bold').text(`${i + 1}. ${rec.internship.title}`, 70, y + 6);
        doc.fill('#475569').fontSize(8).font('Helvetica').text(`${rec.internship.company} - ${rec.internship.location || ''}`, 70, y + 22);
        doc.fill('#7c3aed').fontSize(10).font('Helvetica-Bold').text(`${rec.matchPercentage}% match`, 480, y + 10);
        y += 46;
      });
    }

    this.addFooter(doc, pageNum);

    doc.end();

    return new Promise((resolve, reject) => {
      stream.on('finish', () => resolve(`/uploads/reports/${fileName}`));
      stream.on('error', reject);
    });
  }

  async getReportsByUserId(userId: string): Promise<Report[]> {
    return this.prisma.report.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getReport(id: string): Promise<Report> {
    const report = await this.prisma.report.findUnique({ where: { id } });
    if (!report) throw new NotFoundException('Report not found');
    return report;
  }

  async deleteReport(id: string): Promise<Report> {
    return this.prisma.report.delete({ where: { id } });
  }
}
