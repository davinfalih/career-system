import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('internships')
export class Internship {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  company: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  requiredSkills: string;

  @Column({ nullable: true })
  location: string;

  @Column({ nullable: true })
  duration: string;

  @Column({ nullable: true })
  link: string;

  @Column({ default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;
}
