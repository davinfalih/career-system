import {
  Controller,
  Post,
  Get,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { CvService } from './cv.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SkillsService } from '../skills/skills.service';

@Controller('cv')
export class CvController {
  constructor(
    private cvService: CvService,
    private skillsService: SkillsService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/cv',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, uniqueSuffix + extname(file.originalname));
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
    }),
  )
  async upload(@UploadedFile() file: Express.Multer.File, @Req() req) {
    const cv = await this.cvService.create({
      fileName: file.filename,
      filePath: file.path,
      userId: req.user.id,
    });

    const parsedText = await this.skillsService.parseCvText(file.path);
    await this.cvService.updateParsedText(cv.id, parsedText);

    const skills = await this.skillsService.extractSkills(parsedText, req.user.id);

    return {
      message: 'CV uploaded and analyzed successfully',
      cv,
      skills,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  getUserCvs(@Req() req) {
    return this.cvService.findByUserId(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  getCv(@Param('id') id: string, @Req() req) {
    return this.cvService.findById(id);
  }
}
