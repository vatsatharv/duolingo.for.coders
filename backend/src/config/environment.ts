import { plainToInstance } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Min,
  validateSync,
} from 'class-validator';

class EnvironmentVariables {
  @Matches(/^(postgres|postgresql):\/\/.+$/)
  DATABASE_URL!: string;

  @Matches(/^https:\/\/.+$/)
  SUPABASE_URL!: string;

  @IsOptional()
  @Matches(/^https:\/\/.+$/)
  SUPABASE_JWT_JWKS_URL?: string;

  @IsOptional()
  @IsString()
  SUPABASE_JWT_SECRET?: string;

  @IsOptional()
  @IsString()
  SUPABASE_JWT_ISSUER?: string;

  @IsOptional()
  @IsString()
  CORS_ORIGIN?: string;

  @IsOptional()
  @IsIn(['development', 'test', 'production'])
  NODE_ENV: string = 'development';

  @IsOptional()
  @IsInt()
  @Min(1)
  PORT: number = 3000;

  @IsOptional()
  @IsInt()
  @Min(0)
  XP_PER_LESSON: number = 10;
}

export function validateEnvironment(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(
      `Invalid environment configuration: ${errors
        .flatMap((error) => Object.values(error.constraints ?? {}))
        .join(', ')}`,
    );
  }

  if (!validated.SUPABASE_JWT_JWKS_URL && !validated.SUPABASE_JWT_SECRET) {
    throw new Error(
      'Invalid environment configuration: set SUPABASE_JWT_JWKS_URL or SUPABASE_JWT_SECRET',
    );
  }

  return {
    ...config,
    NODE_ENV: validated.NODE_ENV,
    PORT: validated.PORT,
    XP_PER_LESSON: validated.XP_PER_LESSON,
  };
}

