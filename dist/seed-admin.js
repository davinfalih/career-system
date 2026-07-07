"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcrypt");
const prisma = new client_1.PrismaClient();
async function main() {
    const hashedPassword = await bcrypt.hash('admin123', 12);
    await prisma.user.upsert({
        where: { email: 'admin@test.com' },
        update: {
            password: hashedPassword,
            role: 'ADMIN',
        },
        create: {
            email: 'admin@test.com',
            fullName: 'Admin User',
            password: hashedPassword,
            role: 'ADMIN',
        },
    });
    console.log('Admin user seeded successfully: admin@test.com / admin123');
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=seed-admin.js.map