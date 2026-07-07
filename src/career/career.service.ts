import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Career, CareerRecommendation } from '@prisma/client';

const CAREER_SEED_DATA: any[] = [
  {
    title: 'Software Engineer',
    description: 'Merancang, mengembangkan, dan memelihara aplikasi perangkat lunak.',
    requiredSkills: JSON.stringify(['javascript', 'typescript', 'python', 'java', 'react', 'nodejs', 'docker', 'sql']),
    averageSalary: 12000000,
    industry: 'Teknologi',
    growthRate: 15,
    demandLevel: 'HIGH',
    experienceLevel: 'MID',
  },
  {
    title: 'Frontend Developer',
    description: 'Membangun antarmuka pengguna yang responsif dan interaktif.',
    requiredSkills: JSON.stringify(['html', 'css', 'javascript', 'react', 'typescript', 'tailwind']),
    averageSalary: 10000000,
    industry: 'Teknologi',
    growthRate: 12,
    demandLevel: 'HIGH',
    experienceLevel: 'ENTRY',
  },
  {
    title: 'Backend Developer',
    description: 'Mengembangkan logika server, API, dan integrasi database.',
    requiredSkills: JSON.stringify(['nodejs', 'express', 'python', 'django', 'java', 'sql', 'postgresql', 'mongodb']),
    averageSalary: 11000000,
    industry: 'Teknologi',
    growthRate: 14,
    demandLevel: 'HIGH',
    experienceLevel: 'MID',
  },
  {
    title: 'Data Scientist',
    description: 'Menganalisis data besar untuk menghasilkan insight bisnis.',
    requiredSkills: JSON.stringify(['python', 'r', 'machine learning', 'statistics', 'pandas', 'numpy', 'sql']),
    averageSalary: 15000000,
    industry: 'Data & AI',
    growthRate: 20,
    demandLevel: 'HIGH',
    experienceLevel: 'MID',
  },
  {
    title: 'UI/UX Designer',
    description: 'Merancang antarmuka pengguna yang intuitif dan menarik.',
    requiredSkills: JSON.stringify(['figma', 'ui design', 'ux design', 'wireframing', 'html', 'css']),
    averageSalary: 10000000,
    industry: 'Desain',
    growthRate: 10,
    demandLevel: 'MEDIUM',
    experienceLevel: 'ENTRY',
  },
  {
    title: 'DevOps Engineer',
    description: 'Mengelola infrastruktur dan pipeline CI/CD.',
    requiredSkills: JSON.stringify(['docker', 'kubernetes', 'jenkins', 'aws', 'azure', 'linux', 'git']),
    averageSalary: 13000000,
    industry: 'Infrastruktur',
    growthRate: 18,
    demandLevel: 'HIGH',
    experienceLevel: 'MID',
  },
  {
    title: 'Mobile Developer',
    description: 'Mengembangkan aplikasi mobile untuk platform Android dan iOS.',
    requiredSkills: JSON.stringify(['kotlin', 'swift', 'java', 'react native', 'flutter', 'android', 'ios']),
    averageSalary: 12000000,
    industry: 'Mobile',
    growthRate: 13,
    demandLevel: 'MEDIUM',
    experienceLevel: 'MID',
  },
];

@Injectable()
export class CareerService {
  constructor(private prisma: PrismaService) {}

  async seed(): Promise<void> {
    const count = await this.prisma.career.count();
    if (count === 0) {
      for (const career of CAREER_SEED_DATA) {
        await this.prisma.career.create({
          data: career,
        });
      }
    }
  }

  async findAll(): Promise<Career[]> {
    await this.seed();
    return this.prisma.career.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string): Promise<Career> {
    const career = await this.prisma.career.findUnique({
      where: { id },
    });
    if (!career) {
      throw new NotFoundException('Career not found');
    }
    return career;
  }

  async getRecommendations(userId: string) {
    await this.generateRecommendations(userId);
    const recs = await this.getRecommendationsByUserId(userId);
    return recs.map(r => ({
      ...r,
      title: r.career.title,
      description: r.career.description,
      industry: r.career.industry,
      avgSalary: r.career.averageSalary,
      growthProspect: r.career.growthRate >= 15 ? 'Sangat Tinggi' : (r.career.growthRate >= 10 ? 'Tinggi' : 'Sedang'),
      skillCount: JSON.parse(r.matchedSkills).length,
      totalRequiredSkills: JSON.parse(r.career.requiredSkills).length,
      matchedSkills: JSON.parse(r.matchedSkills),
      missingSkills: JSON.parse(r.missingSkills)
    }));
  }

  async generateRecommendations(userId: string): Promise<CareerRecommendation[]> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { skills: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.seed();
    const careers = await this.findAll();
    const recommendations: CareerRecommendation[] = [];

    await this.prisma.careerRecommendation.deleteMany({
      where: { userId },
    });

    for (const career of careers) {
      const { matchPercentage, matchedSkills, missingSkills, reasoning } =
        this.calculateMatch(user.skills, career);

      if (matchPercentage >= 20) {
        const recommendation = await this.prisma.careerRecommendation.create({
          data: {
            userId,
            careerId: career.id,
            matchPercentage,
            reasoning,
            matchedSkills: JSON.stringify(matchedSkills),
            missingSkills: JSON.stringify(missingSkills),
            learningPath: this.generateLearningPath(missingSkills),
          },
        });
        recommendations.push(recommendation);
      }
    }

    await this.prisma.analytics.upsert({
      where: { userId },
      create: {
        userId,
        totalSkills: 0,
        topSkills: JSON.stringify([]),
        careerMatches: recommendations.length,
        internshipMatches: 0,
        averageMatchScore: 0,
        reportsGenerated: 0,
        lastAnalysisDate: new Date(),
      },
      update: {
        careerMatches: recommendations.length,
        lastAnalysisDate: new Date(),
      },
    });

    return recommendations;
  }

  private calculateMatch(
    userSkills: any[],
    career: Career,
  ): {
    matchPercentage: number;
    matchedSkills: string[];
    missingSkills: string[];
    reasoning: string;
  } {
    const requiredSkills = JSON.parse(career.requiredSkills);
    const userSkillNames = userSkills.map((s) => s.skillName.toLowerCase());
    const requiredSkillNames = requiredSkills.map((s: string) => s.toLowerCase());

    const matchedSkills = requiredSkillNames.filter((skill: string) =>
      userSkillNames.some(
        (userSkill) =>
          userSkill.includes(skill) ||
          skill.includes(userSkill) ||
          userSkill === skill,
      ),
    );

    const missingSkills = requiredSkillNames.filter(
      (skill: string) => !matchedSkills.includes(skill),
    );

    const matchPercentage =
      requiredSkillNames.length > 0
        ? Math.round((matchedSkills.length / requiredSkillNames.length) * 100)
        : 0;

    let reasoning = `You match ${matchPercentage}% of the required skills for ${career.title}. `;
    if (career.demandLevel === 'HIGH') {
      reasoning += `This is a high-demand career. `;
    }

    return {
      matchPercentage,
      matchedSkills,
      missingSkills,
      reasoning,
    };
  }

  private generateLearningPath(missingSkills: string[]): string {
    const learningPath = missingSkills.slice(0, 5).map((skill, index) => ({
      step: index + 1,
      skill,
      resources: [
        `Online course: ${skill}`,
        `Tutorial: Learn ${skill} basics`,
        `Practice: Build projects`,
      ],
      estimatedTime: '4-8 weeks',
    }));

    return JSON.stringify(learningPath);
  }

  async getRecommendationsByUserId(userId: string): Promise<
    (CareerRecommendation & { career: Career })[]
  > {
    return this.prisma.careerRecommendation.findMany({
      where: { userId },
      include: { career: true },
      orderBy: { matchPercentage: 'desc' },
    });
  }

  async getTopRecommendations(userId: string, limit = 3): Promise<
    (CareerRecommendation & { career: Career })[]
  > {
    const recommendations = await this.getRecommendationsByUserId(userId);
    return recommendations.filter((r) => r.matchPercentage >= 20).slice(0, limit);
  }

  async create(data: {
    title: string;
    description?: string;
    requiredSkills: string;
    averageSalary?: number;
    growthRate?: number;
    demandLevel: string;
    industry: string;
    requiredEducation?: string;
    experienceLevel: string;
  }): Promise<Career> {
    return this.prisma.career.create({
      data,
    });
  }

  async update(id: string, data: Partial<Career>): Promise<Career> {
    return this.prisma.career.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<Career> {
    return this.prisma.career.delete({
      where: { id },
    });
  }
}


