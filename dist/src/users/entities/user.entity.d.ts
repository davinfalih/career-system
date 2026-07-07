import { Cv } from '../../cv/entities/cv.entity';
import { Skill } from '../../skills/entities/skill.entity';
export declare enum UserRole {
    STUDENT = "student",
    ADMIN = "admin"
}
export declare class User {
    id: number;
    email: string;
    password: string;
    name: string;
    role: UserRole;
    nim: string;
    jurusan: string;
    universitas: string;
    semester: number;
    cvs: Cv[];
    skills: Skill[];
    createdAt: Date;
    updatedAt: Date;
}
