import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getOrCreateAnalytics(userId: string) {
    let analytics = await this.prisma.analytics.findUnique({
      where: { userId },
    });

    if (!analytics) {
      analytics = await this.prisma.analytics.create({
        data: {
          userId,
          totalSkills: 0,
          topSkills: JSON.stringify([]),
          careerMatches: 0,
          internshipMatches: 0,
          averageMatchScore: 0,
          reportsGenerated: 0,
        },
      });
    }

    return analytics;
  }

  async updateAnalytics(userId: string) {
    const skills = await this.prisma.skill.findMany({
      where: { userId },
    });

    const careerRecommendations = await this.prisma.careerRecommendation.findMany({
      where: { userId },
    });

    const internshipRecommendations = await this.prisma.internshipRecommendation.findMany({
      where: { userId },
    });

    const topSkills = skills
      .sort((a, b) => {
        const aLevel = this.proficiencyToScore(a.proficiencyLevel);
        const bLevel = this.proficiencyToScore(b.proficiencyLevel);
        return bLevel - aLevel;
      })
      .slice(0, 5)
      .map((s) => s.skillName);

    const averageMatchScore =
      careerRecommendations.length > 0
        ? careerRecommendations.reduce((sum, r) => sum + r.matchPercentage, 0) / careerRecommendations.length
        : 0;

    return this.prisma.analytics.upsert({
      where: { userId },
      create: {
        userId,
        totalSkills: skills.length,
        topSkills: JSON.stringify(topSkills),
        careerMatches: careerRecommendations.length,
        internshipMatches: internshipRecommendations.length,
        averageMatchScore,
        lastAnalysisDate: new Date(),
      },
      update: {
        totalSkills: skills.length,
        topSkills: JSON.stringify(topSkills),
        careerMatches: careerRecommendations.length,
        internshipMatches: internshipRecommendations.length,
        averageMatchScore,
        lastAnalysisDate: new Date(),
      },
    });
  }

  async getUserAnalytics(userId: string) {
    const analytics = await this.prisma.analytics.findUnique({
      where: { userId },
    });

    if (!analytics) {
      throw new NotFoundException('Analytics not found');
    }

    const skills = await this.prisma.skill.findMany({ where: { userId } });
    const careers = await this.prisma.careerRecommendation.findMany({ 
      where: { userId }, 
      include: { career: true },
      orderBy: { matchPercentage: 'desc' },
      take: 3
    });
    const cvs = await this.prisma.cV.count({ where: { userId } });

    const categoryDistribution: Record<string, number> = {};
    skills.forEach(s => {
      categoryDistribution[s.category] = (categoryDistribution[s.category] || 0) + 1;
    });

    const topSkills = skills.sort((a,b) => this.proficiencyToScore(b.proficiencyLevel) - this.proficiencyToScore(a.proficiencyLevel)).slice(0,5).map(s => ({
      name: s.skillName,
      proficiency: this.proficiencyToScore(s.proficiencyLevel) / 4
    }));

    const avgProficiency = skills.length ? skills.reduce((sum, s) => sum + this.proficiencyToScore(s.proficiencyLevel) / 4, 0) / skills.length : 0;

    const topCareerMatches = careers.map(c => ({
      title: c.career.title,
      industry: c.career.industry,
      matchPercentage: c.matchPercentage
    }));

    return {
      ...analytics,
      categoryDistribution,
      topSkills,
      totalSkills: skills.length,
      analyzedCvs: cvs,
      avgProficiency,
      topCareerMatches,
    };
  }

  async getAdminDashboard() {
    const totalUsers = await this.prisma.user.count({ where: { role: 'STUDENT' } });
    const totalSkills = await this.prisma.skill.count();
    const totalCareers = await this.prisma.career.count();
    const totalInternships = await this.prisma.internship.count();
    const totalCvs = await this.prisma.cV.count();
    const analyzedCvs = await this.prisma.cV.count({
      where: { extractedText: { not: null } },
    });

    const recentUsers = await this.prisma.user.findMany({
      where: { role: 'STUDENT' },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, fullName: true, email: true, major: true, createdAt: true },
    });

    const analytics = await this.prisma.analytics.findMany();
    const avgCareerMatches =
      analytics.length > 0
        ? analytics.reduce((sum, a) => sum + a.careerMatches, 0) / analytics.length
        : 0;

    const avgInternshipMatches =
      analytics.length > 0
        ? analytics.reduce((sum, a) => sum + a.internshipMatches, 0) / analytics.length
        : 0;

    return {
      totalUsers,
      totalSkills,
      totalCvs,
      analyzedCvs,
      totalCareers,
      totalInternships,
      averageCareerMatches: Math.round(avgCareerMatches),
      averageInternshipMatches: Math.round(avgInternshipMatches),
      recentUsers,
    };
  }

  private proficiencyToScore(level: string): number {
    const scores: Record<string, number> = {
      BEGINNER: 1,
      INTERMEDIATE: 2,
      ADVANCED: 3,
      EXPERT: 4,
    };
    return scores[level] || 1;
  }
}
