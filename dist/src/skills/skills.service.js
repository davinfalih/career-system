"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SkillsService = void 0;
const common_1 = require("@nestjs/common");
const fs_1 = require("fs");
const prisma_service_1 = require("../prisma/prisma.service");
const pdfParse = require("pdf-parse");
const SKILL_DATABASE = {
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
const SKILL_CATEGORY_NAMES = {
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
let SkillsService = class SkillsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async parseCvText(filePath) {
        try {
            const buffer = (0, fs_1.readFileSync)(filePath);
            const pdfData = await pdfParse(buffer);
            return pdfData.text;
        }
        catch (e) {
            console.error('Failed to parse PDF', e);
            try {
                return (0, fs_1.readFileSync)(filePath, 'utf-8');
            }
            catch {
                return '';
            }
        }
    }
    async extractSkills(text, userId) {
        await this.prisma.skill.deleteMany({ where: { userId } });
        const lowerText = text.toLowerCase();
        const foundSkills = [];
        for (const [category, skills] of Object.entries(SKILL_DATABASE)) {
            for (const skill of skills) {
                const escapedSkill = skill.replace(/[.+^${}()|[\]\\]/g, '\\$&');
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
                            category: category,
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
    calculateProficiency(text, skill) {
        let score = 0.5;
        const proficiencyKeywords = [
            { words: ['expert', 'advanced', 'senior', 'master', 'proficient', 'mahir', 'ahli', 'excellent'], bonus: 0.4 },
            { words: ['intermediate', 'medium', 'menengah', 'competent', 'capable'], bonus: 0.2 },
            { words: ['beginner', 'basic', 'pemula', 'dasar', 'novice', 'junior'], bonus: -0.2 },
        ];
        for (const { words: keywords, bonus } of proficiencyKeywords) {
            for (const kw of keywords) {
                const regex = new RegExp(`(${kw}.{0,30}${skill.replace(/[.+^${}()|[\]\\]/g, '\\$&')}|${skill.replace(/[.+^${}()|[\]\\]/g, '\\$&')}.{0,30}${kw})`, 'i');
                if (regex.test(text)) {
                    score += bonus;
                    break;
                }
            }
        }
        const years = this.extractYearsOfExperience(text, skill);
        if (years >= 5)
            score += 0.4;
        else if (years >= 3)
            score += 0.3;
        else if (years >= 2)
            score += 0.2;
        else if (years >= 1)
            score += 0.1;
        score = Math.max(0, Math.min(1, score));
        if (score >= 0.8)
            return 'EXPERT';
        if (score >= 0.6)
            return 'ADVANCED';
        if (score >= 0.4)
            return 'INTERMEDIATE';
        return 'BEGINNER';
    }
    extractYearsOfExperience(text, skill) {
        const patterns = [
            new RegExp(`${skill}\\s*(?:during|for|selama|:)?\\s*(\\d+)\\s*(?:years?|tahun)`, 'i'),
            new RegExp(`(\\d+)\\s*(?:years?|tahun)\\s*(?:of|pengalaman|experience\\s*with|menggunakan)\\s*${skill}`, 'i'),
        ];
        for (const pattern of patterns) {
            const match = text.match(pattern);
            if (match)
                return parseInt(match[1]);
        }
        return 1;
    }
    async getSkillsByUser(userId) {
        return this.prisma.skill.findMany({
            where: { userId },
        });
    }
    async getAllSkills() {
        return this.prisma.skill.findMany({
            include: { user: true },
        });
    }
    getSkillCategories() {
        return SKILL_CATEGORY_NAMES;
    }
    getSkillDatabase() {
        return SKILL_DATABASE;
    }
    async createSkill(data) {
        return this.prisma.skill.create({
            data,
        });
    }
};
exports.SkillsService = SkillsService;
exports.SkillsService = SkillsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], SkillsService);
//# sourceMappingURL=skills.service.js.map