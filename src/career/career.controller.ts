import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { CareerService } from './career.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('career')
export class CareerController {
  constructor(private careerService: CareerService) {}

  @Get()
  async findAll() {
    return this.careerService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('recommendations')
  async getRecommendations(@Req() req) {
    return this.careerService.getRecommendations(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('recommendations/top')
  async getTopRecommendations(@Req() req) {
    return this.careerService.getTopRecommendations(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async findById(@Param('id') id: string) {
    return this.careerService.findById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  async create(@Body() data: any) {
    return this.careerService.create({
      ...data,
      averageSalary: data.averageSalary ? Number(data.averageSalary) : undefined,
      growthRate: data.growthRate ? Number(data.growthRate) : undefined,
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: any) {
    // Get existing record first to check if title changed
    const existing = await this.careerService.findById(id);
    const updateData: any = {
      description: data.description,
      industry: data.industry,
      demandLevel: data.demandLevel,
      experienceLevel: data.experienceLevel,
      requiredSkills: data.requiredSkills,
    };
    // Only update title if it actually changed (avoid unique constraint error)
    if (data.title && data.title !== existing.title) {
      updateData.title = data.title;
    }
    if (data.averageSalary !== undefined && data.averageSalary !== '') {
      updateData.averageSalary = Number(data.averageSalary);
    }
    if (data.growthRate !== undefined && data.growthRate !== '') {
      updateData.growthRate = Number(data.growthRate);
    }
    return this.careerService.update(id, updateData);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.careerService.delete(id);
  }
}
