import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('careers')
export class Career {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text' })
  requiredSkills: string;

  @Column({ type: 'float', default: 0 })
  avgSalary: number;

  @Column({ nullable: true })
  industry: string;

  @Column({ nullable: true })
  growthProspect: string;

  @CreateDateColumn()
  createdAt: Date;
}
