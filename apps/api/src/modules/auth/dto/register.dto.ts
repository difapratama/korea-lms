import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  MinLength,
  MaxLength,
} from 'class-validator';

export class RegisterDto {
  @ApiProperty({
    example: 'Siswa Contoh',
    description: 'Nama pengguna',
    minLength: 2,
    maxLength: 100,
  })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;

  @ApiProperty({
    example: 'siswa@example.com',
    format: 'email',
    description: 'Email untuk mendaftarkan akun',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'contoh-password-lokal',
    format: 'password',
    description: 'Password akun',
    minLength: 8,
    maxLength: 128,
  })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
}
