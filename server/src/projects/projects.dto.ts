import { PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { ArrayUnique, IsArray, IsInt, IsOptional, IsString, Length, ValidateIf } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateProjectDto {
  @Transform(trim)
  @IsString()
  @Length(2, 60, { message: 'Name must be 2-60 characters' })
  name: string;

  @IsOptional()
  @ValidateIf((_, value) => value !== null)
  @IsInt()
  teamId?: number | null;
}

export class UpdateProjectDto extends PartialType(CreateProjectDto) {}

export class CreateTeamDto {
  @Transform(trim)
  @IsString()
  @Length(2, 40, { message: 'Name must be 2-40 characters' })
  name: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsInt({ each: true })
  memberIds?: number[];
}

export class UpdateTeamDto extends PartialType(CreateTeamDto) {}
