import { Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import { AdminGuard } from '../auth/guards/admin.guard';
import { AdminListeningController } from './admin-listening.controller';
import { ListeningController } from './listening.controller';
import { ListeningService } from './listening.service';

@Module({
  imports: [AuthModule],
  controllers: [ListeningController, AdminListeningController],
  providers: [ListeningService, AdminGuard],
})
export class ListeningModule {}
