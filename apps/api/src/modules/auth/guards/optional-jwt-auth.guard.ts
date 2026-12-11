import { ExecutionContext, Injectable } from '@nestjs/common';

import { JwtAuthGuard } from './jwt-auth.guard';
import type { AuthRequest } from './jwt-auth.guard';

@Injectable()
export class OptionalJwtAuthGuard extends JwtAuthGuard {
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthRequest>();

    // Tanpa token tetap boleh masuk sebagai guest.
    if (!request.headers.authorization) {
      return true;
    }

    // Jika token dikirim, wajib valid.
    return super.canActivate(context);
  }
}
