import { Injectable } from '@nestjs/common';
import { readFileSync } from 'fs';
import { PrismaService } from '../prisma/prisma.service';
import { Skill } from '@prisma/client';
import * as pdfParse from 'pdf-parse';

const SKILL_DATABASE: Record<string, string[]> = {
  programming: [
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'php', 'ruby',
    'go', 'golang', 'rust', 'swift', 'kotlin', 'scala', 'perl', 'r',
  ],
  frontend: [
    'react', 'angular', 'vue', 'svelte', 'html', 'css', 'scss', 'sass',
    'tailwind', 'bootstrap', 'jquery', 'redux', 'nextjs', 'nuxt', 'webpack',
  ],
  backend: [
    'nodejs', 'node.js', 'express', 'django', 'flask', 'laravel', 'spring',
    'asp.net', 'fastapi', 'graphql', 'rest api', 'nestjs',
  ],
  database: [
    'mysql', 'postgresql', 'mongodb', 'sqlite', 'oracle', 'sql server',
    'redis', 'elasticsearch', 'firebase', 'supabase', 'prisma', 'typeorm',
  ],
  devops: [
    'docker', 'kubernetes', 'jenkins', 'ci/cd', 'github actions', 'gitlab ci',
    'aws', 'azure', 'gcp', 'terraform', 'ansible', 'nginx', 'linux',
  ],
  data_science: [
    'machine learning', 'deep learning', 'data analysis', 'statistics',
    'tensorflow', 'pytorch', 'scikit-learn', 'pandas', 'numpy', 'jupyter',
    'data visualization', 'nlp', 'computer vision', 'artificial intelligence',
  ],
  mobile: [
    'android', 'ios', 'react native', 'flutter', 'xamarin', 'kotlin',
    'swift', 'mobile development',
  ],
  soft_skills: [
    'leadership', 'communication', 'teamwork', 'problem solving',
    'critical thinking', 'time management', 'public speaking',
    'project management', 'agile', 'scrum',
  ],
  design: [
    'ui design', 'ux design', 'figma', 'sketch', 'adobe xd', 'photoshop',
    'illustrator', 'wireframing', 'prototyping', 'user research',
  ],
};

const SKILL_CATEGORY_NAMES: Record<string, string> = {
  programming: 'Pemrograman',
  frontend: 'Frontend Development',
  backend: 'Backend Development',
  database: 'Database',
  devops: 'DevOps & Cloud',
  data_science: 'Data Science & AI',
  mobile: 'Mobile Development',
  soft_skills: 'Soft Skills',
  design: 'UI/UX Design',
};

@Injectable()
export class SkillsService {
  constructor(private prisma: PrismaService) {}

  async parseCvText(filePath: string): Promise<string> {
    try {
      const buffer = readFileSync(filePath);
      // Ensure we treat the file as a PDF
      const pdfData = await pdfParse(buffer);
      return pdfData.text;
    } catch (e) {
      console.error('Failed to parse PDF', e);
      // Fallback for non-pdf (e.g., txt)
      try {
        return readFileSync(filePath, 'utf-8');
      } catch {
        return '';
      }
    }
  }

  async extractSkills(text: string, userId: string): Promise<Skill[]> {
    await this.prisma.skill.deleteMany({ where: { userId } });
    const lowerText = text.toLowerCase();
    const foundSkills: Skill[] = [];

    for (const [category, skills] of Object.entries(SKILL_DATABASE)) {
      for (const skill of skills) {
        // More robust regex to handle spaces and special chars (like C#, C++)
        const escapedSkill = skill.replace(/[.+^${}()|[\]\\]/g, '\\$&');
        // If skill contains special non-word boundary char at the end (like # or +), don't require \b
        const endBoundary = /^[a-zA-Z0-9]$/.test(skill.slice(-1)) ? '\\b' : '(?![a-zA-Z0-9])';
        const startBoundary = /^[a-zA-Z0-9]$/.test(skill.charAt(0)) ? '\\b' : '(?<![a-zA-Z0-9])';
        
        const regex = new RegExp(`${startBoundary}${escapedSkill}${endBoundary}`, 'i');
        
        if (regex.test(lowerText)) {
          const proficiency = this.calculateProficiency(lowerText, skill);
          const years = this.extractYearsOfExperience(lowerText, skill);
          
          const createdSkill = await this.prisma.skill.create({
            data: {
              userId,
              skillName: skill,
              category: category as 'TECHNICAL' | 'SOFT' | 'LANGUAGE' | 'TOOL',
              proficiencyLevel: proficiency,
              yearsExperience: years,
            },
          });
          foundSkills.push(createdSkill);
        }
      }
    }

    return foundSkills;
  }

  private calculateProficiency(text: string, skill: string): string {
    let score = 0.5;

    const proficiencyKeywords = [
      { words: ['expert', 'advanced', 'senior', 'master', 'proficient', 'mahir', 'ahli', 'excellent'], bonus: 0.4 },
      { words: ['intermediate', 'medium', 'menengah', 'competent', 'capable'], bonus: 0.2 },
      { words: ['beginner', 'basic', 'pemula', 'dasar', 'novice', 'junior'], bonus: -0.2 },
    ];

    for (const { words: keywords, bonus } of proficiencyKeywords) {
      for (const kw of keywords) {
        // Look for proximity within roughly 30 characters
        const regex = new RegExp(`(${kw}.{0,30}${skill.replace(/[.+^${}()|[\]\\]/g, '\\$&')}|${skill.replace(/[.+^${}()|[\]\\]/g, '\\$&')}.{0,30}${kw})`, 'i');
        if (regex.test(text)) {
          score += bonus;
          break; // only apply once per level
        }
      }
    }

    // Boost score based on extracted years of experience
    const years = this.extractYearsOfExperience(text, skill);
    if (years >= 5) score += 0.4;
    else if (years >= 3) score += 0.3;
    else if (years >= 2) score += 0.2;
    else if (years >= 1) score += 0.1;

    score = Math.max(0, Math.min(1, score));
    
    if (score >= 0.8) return 'EXPERT';
    if (score >= 0.6) return 'ADVANCED';
    if (score >= 0.4) return 'INTERMEDIATE';
    return 'BEGINNER';
  }

  private extractYearsOfExperience(text: string, skill: string): number {
    const patterns = [
      new RegExp(`${skill}\\s*(?:during|for|selama|:)?\\s*(\\d+)\\s*(?:years?|tahun)`, 'i'),
      new RegExp(`(\\d+)\\s*(?:years?|tahun)\\s*(?:of|pengalaman|experience\\s*with|menggunakan)\\s*${skill}`, 'i'),
    ];

    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match) return parseInt(match[1]);
    }

    return 1;
  }

  async getSkillsByUser(userId: string): Promise<Skill[]> {
    return this.prisma.skill.findMany({
      where: { userId },
    });
  }

  async getAllSkills(): Promise<Skill[]> {
    return this.prisma.skill.findMany({
      include: { user: true },
    });
  }

  getSkillCategories(): Record<string, string> {
    return SKILL_CATEGORY_NAMES;
  }

  getSkillDatabase() {
    return SKILL_DATABASE;
  }

  async createSkill(data: {
    userId: string;
    skillName: string;
    proficiencyLevel: string;
    category: string;
    yearsExperience?: number;
  }): Promise<Skill> {
    return this.prisma.skill.create({
      data,
    });
  }
}
