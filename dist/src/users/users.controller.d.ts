import { UsersService } from './users.service';
export declare class UsersController {
    private usersService;
    constructor(usersService: UsersService);
    getProfile(req: any): Promise<{
        id: string;
        email: string;
        fullName: string;
        password: string;
        role: string;
        major: string | null;
        academicYear: string | null;
        gpa: number | null;
        phoneNumber: string | null;
        profileImage: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateProfile(req: any, data: any): Promise<{
        id: string;
        email: string;
        fullName: string;
        password: string;
        role: string;
        major: string | null;
        academicYear: string | null;
        gpa: number | null;
        phoneNumber: string | null;
        profileImage: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    deleteProfile(req: any): Promise<{
        id: string;
        email: string;
        fullName: string;
        password: string;
        role: string;
        major: string | null;
        academicYear: string | null;
        gpa: number | null;
        phoneNumber: string | null;
        profileImage: string | null;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAll(): Promise<{
        id: string;
        email: string;
        fullName: string;
        password: string;
        role: string;
        major: string | null;
        academicYear: string | null;
        gpa: number | null;
        phoneNumber: string | null;
        profileImage: string | null;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
}
