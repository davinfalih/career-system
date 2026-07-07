import { User } from '../../users/entities/user.entity';
export declare class Skill {
    id: number;
    name: string;
    category: string;
    proficiency: number;
    yearsOfExperience: number;
    user: User;
    userId: number;
    createdAt: Date;
}
