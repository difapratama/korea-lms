import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { LearningModule } from '../learning/learning.module';

import { ProgressController } from './progress.controller';
import { ProgressService } from './progress.service';

@Module({
  imports: [AuthModule, LearningModule],
  controllers: [ProgressController],
  providers: [ProgressService],
  exports: [ProgressService],
})
export class ProgressModule {}
