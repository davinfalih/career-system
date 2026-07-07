import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private prisma: PrismaClient;  constructor() {
    this.prisma = new PrismaClient({ log: ['info'] });
  }

  async onModuleInit() {
    await this.prisma.$connect();
  }

  async onModuleDestroy() {
    await this.prisma.$disconnect();
  }

  // Proxy all Prisma methods
  get user() {
    return this.prisma.user;
  }

  get cV() {
    return this.prisma.cV;
  }

  get skill() {
    return this.prisma.skill;
  }

  get career() {
    return this.prisma.career;
  }

  get careerRecommendation() {
    return this.prisma.careerRecommendation;
  }

  get internship() {
    return this.prisma.internship;
  }

  get internshipRecommendation() {
    return this.prisma.internshipRecommendation;
  }

  get analytics() {
    return this.prisma.analytics;
  }

  get report() {
    return this.prisma.report;
  }

  get adminLog() {
    return this.prisma.adminLog;
  }

  get $transaction() {
    return this.prisma.$transaction.bind(this.prisma);
  }
}
