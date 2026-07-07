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
exports.InternshipService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const INTERNSHIP_SEED = [
    {
        title: 'Frontend Developer Intern',
        company: 'Tokopedia',
        description: 'Magang sebagai Frontend Developer, membangun UI responsif dengan React dan TypeScript.',
        requiredSkills: JSON.stringify(['react', 'javascript', 'typescript', 'html', 'css']),
        duration: '3 bulan',
        stipend: 3000000,
        location: 'Jakarta',
        remote: false,
        type: 'MANDATORY',
        season: 'SUMMER',
    },
    {
        title: 'Backend Engineer Intern',
        company: 'Gojek',
        description: 'Magang Backend Engineer, mengembangkan microservices dan REST API.',
        requiredSkills: JSON.stringify(['nodejs', 'python', 'postgresql', 'docker', 'rest api']),
        duration: '6 bulan',
        stipend: 4000000,
        location: 'Jakarta',
        remote: false,
        type: 'ELECTIVE',
        season: 'FALL',
    },
    {
        title: 'Data Science Intern',
        company: 'Traveloka',
        description: 'Magang Data Science, analisis data besar dan membangun model machine learning.',
        requiredSkills: JSON.stringify(['python', 'machine learning', 'pandas', 'numpy', 'sql']),
        duration: '3 bulan',
        stipend: 3500000,
        location: 'Jakarta',
        remote: true,
        type: 'ELECTIVE',
        season: 'SUMMER',
    },
    {
        title: 'Mobile Developer Intern',
        company: 'Bukalapak',
        description: 'Magang Mobile Developer untuk aplikasi Android dan iOS.',
        requiredSkills: JSON.stringify(['kotlin', 'java', 'android', 'react native', 'flutter']),
        duration: '3 bulan',
        stipend: 2500000,
        location: 'Bandung',
        remote: false,
        type: 'MANDATORY',
        season: 'SPRING',
    },
    {
        title: 'UI/UX Design Intern',
        company: 'Shopee',
        description: 'Magang UI/UX Designer, merancang antarmuka pengguna yang intuitif.',
        requiredSkills: JSON.stringify(['figma', 'ui design', 'ux design', 'wireframing', 'prototyping']),
        duration: '3 bulan',
        stipend: 2500000,
        location: 'Jakarta',
        remote: true,
        type: 'ELECTIVE',
        season: 'SUMMER',
    },
    {
        title: 'DevOps Engineer Intern',
        company: 'Blibli',
        description: 'Magang DevOps, mengelola infrastruktur cloud dan pipeline CI/CD.',
        requiredSkills: JSON.stringify(['docker', 'kubernetes', 'linux', 'aws', 'jenkins']),
        duration: '6 bulan',
        stipend: 3500000,
        location: 'Surabaya',
        remote: false,
        type: 'ELECTIVE',
        season: 'FALL',
    },
];
let InternshipService = class InternshipService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async seed() {
        const count = await this.prisma.internship.count();
        if (count === 0) {
            for (const data of INTERNSHIP_SEED) {
                await this.prisma.internship.create({ data });
            }
        }
    }
    async create(data) {
        return this.prisma.internship.create({ data });
    }
    async findAll() {
        await this.seed();
        return this.prisma.internship.findMany({ orderBy: { createdAt: 'desc' } });
    }
    async findById(id) {
        const internship = await this.prisma.internship.findUnique({ where: { id } });
        if (!internship)
            throw new common_1.NotFoundException('Internship not found');
        return internship;
    }
    async generateRecommendations(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { skills: true },
        });
        if (!user)
            throw new common_1.NotFoundException('User not found');
        await this.seed();
        const internships = await this.prisma.internship.findMany();
        await this.prisma.internshipRecommendation.deleteMany({ where: { userId } });
        for (const internship of internships) {
            const requiredSkills = JSON.parse(internship.requiredSkills);
            const userSkillNames = user.skills.map((s) => s.skillName.toLowerCase());
            const matchedSkills = requiredSkills.filter((skill) => userSkillNames.some((us) => us.includes(skill.toLowerCase()) || skill.toLowerCase().includes(us)));
            const missingSkills = requiredSkills.filter((s) => !matchedSkills.includes(s));
            const matchPercentage = requiredSkills.length > 0
                ? Math.round((matchedSkills.length / requiredSkills.length) * 100)
                : 0;
            await this.prisma.internshipRecommendation.create({
                data: {
                    userId,
                    internshipId: internship.id,
                    matchPercentage,
                    reasoning: `${matchPercentage}% skill match untuk ${internship.title} di ${internship.company}`,
                    matchedSkills: JSON.stringify(matchedSkills),
                    missingSkills: JSON.stringify(missingSkills),
                },
            });
        }
    }
    async getRecommendations(userId) {
        await this.generateRecommendations(userId);
        const recs = await this.prisma.internshipRecommendation.findMany({
            where: { userId },
            include: { internship: true },
            orderBy: { matchPercentage: 'desc' },
        });
        return recs.map((r) => ({
            id: r.id,
            matchPercentage: r.matchPercentage,
            reasoning: r.reasoning,
            title: r.internship.title,
            company: r.internship.company,
            description: r.internship.description,
            location: r.internship.remote ? 'Remote' : (r.internship.location || '-'),
            duration: r.internship.duration,
            stipend: r.internship.stipend,
            type: r.internship.type,
            matchedSkills: JSON.parse(r.matchedSkills),
            missingSkills: JSON.parse(r.missingSkills),
        }));
    }
    async update(id, data) {
        return this.prisma.internship.update({ where: { id }, data });
    }
    async delete(id) {
        return this.prisma.internship.delete({ where: { id } });
    }
};
exports.InternshipService = InternshipService;
exports.InternshipService = InternshipService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], InternshipService);
//# sourceMappingURL=internship.service.js.map