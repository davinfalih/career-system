import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CV } from '@prisma/client';

@Injectable()
export class CvService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    userId: string;
    fileName: string;
    filePath: string;
    extractedText?: string;
    extractedSkills?: string;
  }): Promise<CV> {
    return this.prisma.cV.create({
      data: {
        userId: data.userId,
        fileName: data.fileName,
        filePath: data.filePath,
        extractedText: data.extractedText,
        extractedSkills: data.extractedSkills,
      },
    });
  }

  async findByUserId(userId: string): Promise<CV[]> {
    return this.prisma.cV.findMany({
      where: { userId },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  async findById(id: string): Promise<CV> {
    const cv = await this.prisma.cV.findUnique({
      where: { id },
    });
    if (!cv) {
      throw new NotFoundException('CV not found');
    }
    return cv;
  }

  async update(id: string, data: Partial<CV>): Promise<CV> {
    return this.prisma.cV.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<CV> {
    return this.prisma.cV.delete({
      where: { id },
    });
  }

  async getLatestCV(userId: string): Promise<CV | null> {
    return this.prisma.cV.findFirst({
      where: { userId },
      orderBy: { uploadedAt: 'desc' },
    });
  }

  async getTotalCvCount(): Promise<number> {
    return this.prisma.cV.count();
  }

  async updateParsedText(id: string, extractedText: string): Promise<CV> {
    return this.prisma.cV.update({
      where: { id },
      data: { extractedText },
    });
  }
}
