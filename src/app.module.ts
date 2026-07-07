import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CvModule } from './cv/cv.module';
import { SkillsModule } from './skills/skills.module';
import { CareerModule } from './career/career.module';
import { InternshipModule } from './internship/internship.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ReportModule } from './report/report.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    CvModule,
    SkillsModule,
    CareerModule,
    InternshipModule,
    AnalyticsModule,
    ReportModule,
  ],
})
export class AppModule {}
