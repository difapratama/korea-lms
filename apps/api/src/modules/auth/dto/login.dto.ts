import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @ApiProperty({
    example: 'siswa@gmail.com',
    format: 'email',
    description: 'Email akun yang sudah terdaftar',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'PasswordTes123!',
    format: 'password',
    description: 'Password akun',
  })
  @IsString()
  password!: string;
}
