import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { InternshipService } from './internship.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('internship')
export class InternshipController {
  constructor(private internshipService: InternshipService) {}

  @Get()
  async findAll() {
    return this.internshipService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('recommendations')
  async getRecommendations(@Req() req) {
    return this.internshipService.getRecommendations(req.user.id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  async create(@Body() data: any) {
    return this.internshipService.create({
      ...data,
      stipend: data.stipend ? Number(data.stipend) : null,
      remote: data.remote === true || data.remote === 'true',
    });
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Patch(':id')
  async update(@Param('id') id: string, @Body() data: any) {
    const updateData = { ...data };
    if (updateData.stipend !== undefined) updateData.stipend = updateData.stipend ? Number(updateData.stipend) : null;
    if (updateData.remote !== undefined) updateData.remote = updateData.remote === true || updateData.remote === 'true';
    return this.internshipService.update(id, updateData);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.internshipService.delete(id);
  }
}
