import { IsString, MinLength } from 'class-validator';

export class ResourceIdDto {
  @IsString()
  @MinLength(1)
  id!: string;
}

