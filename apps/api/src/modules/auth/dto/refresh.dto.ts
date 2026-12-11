import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';

export class RefreshDto {
  @ApiProperty({
    example: '00000000-0000-4000-8000-000000000000.ganti-dengan-secret-refresh-token',
    description:
      'Ganti seluruh nilai dengan refreshToken terbaru dari response register, login, atau refresh',
    minLength: 20,
  })
  @IsString()
  @MinLength(20)
  refreshToken!: string;
}
