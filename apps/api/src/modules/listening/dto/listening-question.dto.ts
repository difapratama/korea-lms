import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const editableStatuses = ['DRAFT', 'PUBLISHED'] as const;

export class CreateListeningQuestionDto {
  @ApiProperty({ example: 'Apa yang diminta oleh pembicara?' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 1000)
  prompt!: string;

  @ApiProperty({ example: 'https://media.example.com/listening/soal-01.mp3' })
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
    require_tld: false,
  })
  @MaxLength(2048)
  audioUrl!: string;

  @ApiPropertyOptional({
    type: Number,
    nullable: true,
    minimum: 1,
    maximum: 3600,
    example: 60,
    description: 'Batas waktu menjawab dalam detik; null berarti tanpa batas.',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3600)
  durationSeconds?: number | null;

  @ApiProperty({
    type: [String],
    minItems: 4,
    maxItems: 4,
    example: [
      'Membuka pintu',
      'Menutup pintu',
      'Membuka jendela',
      'Menutup jendela',
    ],
  })
  @Transform(({ value }) =>
    Array.isArray(value)
      ? value.map((option: unknown) =>
          typeof option === 'string' ? option.trim() : option,
        )
      : value,
  )
  @IsArray()
  @ArrayMinSize(4)
  @ArrayMaxSize(4)
  @ArrayUnique()
  @IsString({ each: true })
  @Length(1, 500, { each: true })
  options!: string[];

  @ApiProperty({ example: 1, minimum: 0, maximum: 3 })
  @IsInt()
  @Min(0)
  @Max(3)
  correctIndex!: number;

  @ApiPropertyOptional({
    type: String,
    nullable: true,
    example: '문을 닫아 주세요.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(10000)
  transcript?: string | null;

  @ApiProperty({ example: '닫아 주세요 berarti “tolong tutup”.' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 5000)
  explanation!: string;
}

export class UpdateListeningQuestionDto extends CreateListeningQuestionDto {
  @ApiProperty({ enum: editableStatuses, example: 'PUBLISHED' })
  @IsIn(editableStatuses)
  status!: (typeof editableStatuses)[number];
}

export class SubmitListeningAnswerDto {
  @ApiProperty({ example: 1, minimum: 0, maximum: 3 })
  @IsInt()
  @Min(0)
  @Max(3)
  optionIndex!: number;

  @ApiProperty({ example: 1, minimum: 1 })
  @IsInt()
  @Min(1)
  revision!: number;
}

export class ListListeningQuestionsDto {
  @ApiPropertyOptional({ default: 0, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(2147483647)
  offset = 0;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 20;
}
