import { Controller, Get, UseGuards, Req } from '@nestjs/common';
import { SkillsService } from './skills.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('skills')
export class SkillsController {
  constructor(private skillsService: SkillsService) {}

  @UseGuards(JwtAuthGuard)
  @Get()
  getUserSkills(@Req() req) {
    return this.skillsService.getSkillsByUser(req.user.id);
  }

  @Get('categories')
  getCategories() {
    return this.skillsService.getSkillCategories();
  }
}
