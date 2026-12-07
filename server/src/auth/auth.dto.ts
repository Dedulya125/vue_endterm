import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class LoginDto {
  @Transform(trim)
  @IsEmail({}, { message: 'Enter a valid email' })
  email: string;

  @IsString()
  @Length(6, 64, { message: 'Password must be 6-64 characters' })
  password: string;
}

export class RegisterDto extends LoginDto {
  @Transform(trim)
  @IsString()
  @Length(2, 60, { message: 'Name must be 2-60 characters' })
  name: string;

  @Matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, { message: 'Password must contain letters and numbers' })
  declare password: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(60)
  position?: string;
}

export class UpdateProfileDto {
  @Transform(trim)
  @IsString()
  @Length(2, 60, { message: 'Name must be 2-60 characters' })
  name: string;

  @Transform(trim)
  @IsEmail({}, { message: 'Enter a valid email' })
  email: string;

  @IsOptional()
  @Transform(trim)
  @IsString()
  @MaxLength(60)
  position?: string | null;
}

export class ChangePasswordDto {
  @IsString()
  currentPassword: string;

  @IsString()
  @Length(6, 64, { message: 'Password must be 6-64 characters' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d).+$/, { message: 'Password must contain letters and numbers' })
  newPassword: string;
}
