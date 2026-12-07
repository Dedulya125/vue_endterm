import { PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Length, Max, MaxLength, Min, ValidateIf } from 'class-validator';
import { GoalPeriod } from '../generated/prisma/enums.js';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateGoalDto {
  @Transform(trim)
  @IsString()
  @Length(3, 100, { message: 'Title must be 3-100 characters' })
  title: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(500)
  description?: string | null;

  @IsEnum(GoalPeriod)
  period: GoalPeriod;

  @IsInt()
  @Min(2000)
  @Max(2100)
  year: number;

  @ValidateIf((dto) => dto.period === 'MONTH')
  @IsInt({ message: 'Choose a month' })
  @Min(1)
  @Max(12)
  month?: number | null;

  @IsOptional()
  @IsBoolean()
  done?: boolean;
}

export class UpdateGoalDto extends PartialType(CreateGoalDto) {}

export class GoalQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year?: number;
}
