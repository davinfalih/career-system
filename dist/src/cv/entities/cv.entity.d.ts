import { User } from '../../users/entities/user.entity';
export declare class Cv {
    id: number;
    filename: string;
    originalName: string;
    parsedText: string;
    isAnalyzed: boolean;
    user: User;
    userId: number;
    createdAt: Date;
}
