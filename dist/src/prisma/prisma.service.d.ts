import { OnModuleInit, OnModuleDestroy } from '@nestjs/common';
export declare class PrismaService implements OnModuleInit, OnModuleDestroy {
    private prisma;
    constructor();
    onModuleInit(): Promise<void>;
    onModuleDestroy(): Promise<void>;
    get user(): import(".prisma/client").Prisma.UserDelegate<import("@prisma/client/runtime/library").DefaultArgs>;
    get cV(): import(".prisma/client").Prisma.CVDelegate<import("@prisma/client/runtime/library").DefaultArgs>;
    get skill(): import(".prisma/client").Prisma.SkillDelegate<import("@prisma/client/runtime/library").DefaultArgs>;
    get career(): import(".prisma/client").Prisma.CareerDelegate<import("@prisma/client/runtime/library").DefaultArgs>;
    get careerRecommendation(): import(".prisma/client").Prisma.CareerRecommendationDelegate<import("@prisma/client/runtime/library").DefaultArgs>;
    get internship(): import(".prisma/client").Prisma.InternshipDelegate<import("@prisma/client/runtime/library").DefaultArgs>;
    get internshipRecommendation(): import(".prisma/client").Prisma.InternshipRecommendationDelegate<import("@prisma/client/runtime/library").DefaultArgs>;
    get analytics(): import(".prisma/client").Prisma.AnalyticsDelegate<import("@prisma/client/runtime/library").DefaultArgs>;
    get report(): import(".prisma/client").Prisma.ReportDelegate<import("@prisma/client/runtime/library").DefaultArgs>;
    get adminLog(): import(".prisma/client").Prisma.AdminLogDelegate<import("@prisma/client/runtime/library").DefaultArgs>;
    get $transaction(): any;
}
