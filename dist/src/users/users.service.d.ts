import { PrismaService } from '../prisma/prisma.service';
import { User } from '@prisma/client';
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: {
        email: string;
        fullName: string;
        password: string;
        role?: any;
        major?: string;
        academicYear?: string;
    }): Promise<User>;
    findByEmail(email: string): Promise<User | null>;
    findById(id: string): Promise<User>;
    update(id: string, data: Partial<User>): Promise<User>;
    findAll(): Promise<User[]>;
    getStudentCount(): Promise<number>;
    delete(id: string): Promise<User>;
}
